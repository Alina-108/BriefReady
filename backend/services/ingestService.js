import dns from 'node:dns/promises';
import net from 'node:net';
import path from 'node:path';
import mammoth from 'mammoth';
import { PDFParse } from 'pdf-parse';

const MAX_EXTRACTED_CHARS = 7500;
const URL_FETCH_TIMEOUT_MS = 9000;
const MAX_HTML_BYTES = 1_200_000; // 1.2 MB

function makeHttpError(statusCode, userMessage) {
  const err = new Error(userMessage);
  err.statusCode = statusCode;
  err.userMessage = userMessage;
  return err;
}

function cleanExtractedText(raw) {
  return String(raw || '')
    .replace(/\r\n/g, '\n')
    .replace(/\u0000/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec) || 32));
}

/**
 * Extract clean requirement text from uploaded PDF, DOCX, TXT, or MD documents.
 */
export async function extractTextFromDocument(file) {
  if (!file || !file.buffer || file.buffer.length === 0) {
    throw makeHttpError(400, 'Please choose a non-empty PDF, Word (.docx), or text file to upload.');
  }

  const originalName = file.originalname || 'document';
  const ext = path.extname(originalName).toLowerCase();
  const mime = (file.mimetype || '').toLowerCase();

  let rawText = '';
  let pageCount = null;
  let fileType = 'text';

  try {
    if (ext === '.pdf' || mime === 'application/pdf') {
      fileType = 'pdf';
      const parser = new PDFParse({ data: file.buffer });
      try {
        const result = await parser.getText();
        rawText = result?.text || '';
        pageCount = result?.total || null;
      } finally {
        await parser.destroy().catch(() => {});
      }
    } else if (
      ext === '.docx' ||
      mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      fileType = 'docx';
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      rawText = result?.value || '';
    } else if (ext === '.txt' || ext === '.md' || mime.startsWith('text/')) {
      fileType = ext === '.md' ? 'markdown' : 'text';
      rawText = file.buffer.toString('utf8');
    } else {
      throw makeHttpError(
        400,
        'Unsupported file type. Please upload a .pdf, .docx, .txt, or .md file.'
      );
    }
  } catch (err) {
    if (err?.statusCode) throw err;
    throw makeHttpError(
      400,
      'We could not read that file. Make sure it is a valid, unencrypted PDF, DOCX, or text document.'
    );
  }

  const cleaned = cleanExtractedText(rawText);
  if (cleaned.length < 10) {
    throw makeHttpError(
      400,
      'This file did not contain enough readable text (if it is a scanned image PDF, please copy-paste the text instead).'
    );
  }

  const truncated = cleaned.length > MAX_EXTRACTED_CHARS;
  const extractedText = truncated ? cleaned.slice(0, MAX_EXTRACTED_CHARS).trim() : cleaned;
  const wordCount = extractedText.split(/\s+/).filter(Boolean).length;

  return {
    fileName: path.basename(originalName).slice(0, 140),
    fileType,
    pageCount,
    charCount: extractedText.length,
    wordCount,
    truncated,
    extractedText,
  };
}

/* ==================== SSRF-SAFE URL VALIDATION & HTML EXTRACTION ==================== */

export function isPrivateOrReservedIp(ip) {
  if (!ip) return true;
  const normalized = ip.replace(/^::ffff:/i, '');

  if (net.isIPv4(normalized)) {
    const parts = normalized.split('.').map(Number);
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true; // link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a >= 224) return true; // multicast / reserved
    return false;
  }

  if (net.isIPv6(normalized)) {
    const lower = normalized.toLowerCase();
    if (lower === '::1' || lower === '::') return true;
    if (lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80')) return true;
    return false;
  }

  return true;
}

export async function validatePublicHttpUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  let parsed;
  try {
    parsed = new URL(trimmed.startsWith('http://') || trimmed.startsWith('https://') ? trimmed : `https://${trimmed}`);
  } catch {
    throw makeHttpError(400, 'Please enter a valid website URL (for example, https://example.com).');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw makeHttpError(400, 'Only public http:// and https:// website links are supported.');
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname === 'metadata.google.internal'
  ) {
    throw makeHttpError(400, 'Local or private network URLs cannot be fetched for security reasons.');
  }

  if (net.isIP(hostname) && isPrivateOrReservedIp(hostname)) {
    throw makeHttpError(400, 'Private or internal IP addresses cannot be fetched.');
  }

  // Verify DNS resolution does not point to a private/loopback IP
  try {
    const records = await dns.lookup(hostname, { all: true });
    if (!records.length || records.some((r) => isPrivateOrReservedIp(r.address))) {
      throw makeHttpError(400, 'This URL resolves to a private network address and cannot be fetched.');
    }
  } catch (err) {
    if (err?.statusCode) throw err;
    throw makeHttpError(400, 'We could not reach that website domain. Please check the URL spelling.');
  }

  return parsed.toString();
}

export function extractSummaryFromHtml(html, url) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = cleanExtractedText(decodeHtmlEntities(titleMatch?.[1] || ''));

  const descMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([\s\S]*?)["'][^>]*>/i) ||
    html.match(/<meta[^>]+content=["']([\s\S]*?)["'][^>]+name=["']description["'][^>]*>/i) ||
    html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([\s\S]*?)["'][^>]*>/i);
  const description = cleanExtractedText(decodeHtmlEntities(descMatch?.[1] || ''));

  // Strip scripts, styles, SVGs, noscript
  const stripped = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ');

  const headings = [];
  const headingRegex = /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi;
  let match;
  while ((match = headingRegex.exec(stripped)) !== null && headings.length < 10) {
    const text = cleanExtractedText(decodeHtmlEntities(match[1].replace(/<[^>]+>/g, ' ')));
    if (text.length >= 2 && text.length <= 140 && !headings.includes(text)) {
      headings.push(text);
    }
  }

  const bodyText = cleanExtractedText(
    decodeHtmlEntities(
      stripped
        .replace(/<\/(p|div|li|section|article|h[1-6]|tr)>/gi, '\n')
        .replace(/<[^>]+>/g, ' ')
    )
  ).slice(0, 1800);

  const lines = [`Reference Website: ${url}`];
  if (title) lines.push(`Page Title: ${title}`);
  if (description) lines.push(`Site Description: ${description}`);
  if (headings.length > 0) lines.push(`Key Sections / Headings: ${headings.join(' | ')}`);
  if (bodyText) lines.push(`Visible Content Highlights:\n${bodyText}`);

  const extractedText = lines.join('\n').slice(0, MAX_EXTRACTED_CHARS);
  return {
    url,
    title: title || url,
    description,
    headings,
    charCount: extractedText.length,
    extractedText,
  };
}

/**
 * Fetch a public reference website URL safely and summarize its structure & copy.
 */
export async function extractReferenceFromUrl(rawUrl) {
  const safeUrl = await validatePublicHttpUrl(rawUrl);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), URL_FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(safeUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'BriefReady-ReferenceBot/1.0 (+https://briefready-kf2d.onrender.com)',
        Accept: 'text/html, text/plain;q=0.9, */*;q=0.5',
      },
    });

    if (!res.ok) {
      throw makeHttpError(
        400,
        `That website responded with HTTP ${res.status}. Please try another public URL or paste the key details directly.`
      );
    }

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('text/html') && !contentType.includes('text/plain')) {
      throw makeHttpError(
        400,
        'That URL does not point to a readable web page. For PDFs or Word docs, use the Document Upload tab.'
      );
    }

    const buffer = Buffer.from(await res.arrayBuffer());
    const sliced = buffer.subarray(0, MAX_HTML_BYTES).toString('utf8');

    if (contentType.includes('text/plain')) {
      const cleaned = cleanExtractedText(sliced).slice(0, MAX_EXTRACTED_CHARS);
      return {
        url: safeUrl,
        title: safeUrl,
        description: '',
        headings: [],
        charCount: cleaned.length,
        extractedText: `Reference URL: ${safeUrl}\n\n${cleaned}`,
      };
    }

    const summary = extractSummaryFromHtml(sliced, safeUrl);
    if (summary.extractedText.length < 25) {
      throw makeHttpError(
        400,
        'We could not extract readable text from that page (it may require login or heavy JavaScript).'
      );
    }
    return summary;
  } catch (err) {
    if (err?.statusCode) throw err;
    if (err?.name === 'AbortError') {
      throw makeHttpError(408, 'That website took too long to respond. Please try another link or paste the details.');
    }
    throw makeHttpError(
      400,
      'Could not fetch that website right now. Please check that the URL is public and reachable.'
    );
  } finally {
    clearTimeout(timer);
  }
}
