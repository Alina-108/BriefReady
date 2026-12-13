/**
 * Visual Style Presets for the Live Style Picker.
 * Lets non-technical clients visually pick concrete layout & palette directions
 * instead of guessing what vague words ("Modern", "Simple", "Attractive") mean.
 */
export const VISUAL_STYLES = [
  {
    id: 'clean-minimalist',
    name: 'Clean Minimalist',
    vibe: 'Airy white space, crisp type, calm focus',
    matchesWords: ['Modern', 'Simple', 'Professional', 'User-friendly'],
    palette: ['#FFFFFF', '#F8FAFC', '#0F172A', '#4F46E5'],
    preview: {
      bg: '#FFFFFF',
      nav: '#F8FAFC',
      heroBg: '#F8FAFC',
      accent: '#4F46E5',
      text: '#0F172A',
      cardBg: '#FFFFFF',
      cardBorder: '#E2E8F0',
      radius: 'rounded-md',
    },
    developerSummary:
      'Clean Minimalist style: generous white space, neutral white/slate surfaces, crisp sans-serif typography, indigo primary buttons, and uncluttered cards.',
  },
  {
    id: 'warm-friendly',
    name: 'Warm & Welcoming',
    vibe: 'Soft cream tones, rounded shapes, human feel',
    matchesWords: ['Attractive', 'Simple', 'User-friendly', 'Modern'],
    palette: ['#FFFBF5', '#FEF3C7', '#451A03', '#D97706'],
    preview: {
      bg: '#FFFBF5',
      nav: '#FEF3C7',
      heroBg: '#FEF7E7',
      accent: '#D97706',
      text: '#451A03',
      cardBg: '#FFFFFF',
      cardBorder: '#FDE68A',
      radius: 'rounded-xl',
    },
    developerSummary:
      'Warm & Welcoming style: soft cream background, warm amber accents, friendly rounded corners, approachable typography, and lifestyle imagery.',
  },
  {
    id: 'bold-editorial',
    name: 'Bold Editorial',
    vibe: 'High contrast, big headlines, gallery showcase',
    matchesWords: ['Modern', 'Attractive', 'Professional'],
    palette: ['#FAFAFA', '#18181B', '#E11D48', '#A1A1AA'],
    preview: {
      bg: '#FAFAFA',
      nav: '#18181B',
      heroBg: '#18181B',
      accent: '#E11D48',
      text: '#FAFAFA',
      cardBg: '#FFFFFF',
      cardBorder: '#E4E4E7',
      radius: 'rounded-none',
    },
    developerSummary:
      'Bold Editorial style: high-contrast monochrome base with sharp geometric framing, oversized display headlines, rich photography blocks, and a striking rose accent.',
  },
  {
    id: 'corporate-trust',
    name: 'Corporate & Trustworthy',
    vibe: 'Structured navy & sky blues, clear hierarchy',
    matchesWords: ['Professional', 'User-friendly', 'Simple'],
    palette: ['#FFFFFF', '#EFF6FF', '#1E3A8A', '#0284C7'],
    preview: {
      bg: '#FFFFFF',
      nav: '#1E3A8A',
      heroBg: '#EFF6FF',
      accent: '#0284C7',
      text: '#1E3A8A',
      cardBg: '#FFFFFF',
      cardBorder: '#BFDBFE',
      radius: 'rounded-md',
    },
    developerSummary:
      'Corporate & Trustworthy style: structured multi-column layout, deep navy headers, calm sky-blue actions, clear trust signals, and high-legibility content sections.',
  },
  {
    id: 'vibrant-playful',
    name: 'Vibrant & Playful',
    vibe: 'Energetic colours, pill buttons, youthful look',
    matchesWords: ['Attractive', 'Modern', 'User-friendly'],
    palette: ['#FDF4FF', '#7C3AED', '#EC4899', '#10B981'],
    preview: {
      bg: '#FDF4FF',
      nav: '#FFFFFF',
      heroBg: '#F3E8FF',
      accent: '#7C3AED',
      text: '#3B0764',
      cardBg: '#FFFFFF',
      cardBorder: '#E9D5FF',
      radius: 'rounded-2xl',
    },
    developerSummary:
      'Vibrant & Playful style: lively purple/pink/emerald accents, soft tinted surfaces, pill-shaped CTAs, and energetic visual badges aimed at younger or creative audiences.',
  },
  {
    id: 'sleek-dark',
    name: 'Sleek Dark Tech',
    vibe: 'Dark surfaces, crisp contrast, modern SaaS feel',
    matchesWords: ['Modern', 'Professional', 'Attractive'],
    palette: ['#09090B', '#18181B', '#38BDF8', '#A855F7'],
    preview: {
      bg: '#09090B',
      nav: '#18181B',
      heroBg: '#18181B',
      accent: '#38BDF8',
      text: '#F8FAFC',
      cardBg: '#18181B',
      cardBorder: '#27272A',
      radius: 'rounded-lg',
    },
    developerSummary:
      'Sleek Dark Tech style: dark obsidian/zinc surfaces, subtle hairline borders, bright sky-blue/violet highlights, and contemporary product-first SaaS layout.',
  },
];

const DESIGN_KEYWORD_REGEX =
  /\b(modern|simple|attractive|professional|aesthetic|clean|minimal|design|style|look|visual|ui|ux|brand|colour|color|theme|cute|sleek|user[- ]friendly)\b/i;

export function isDesignRelatedUnclear(item) {
  const haystack = `${item?.originalWording || ''} ${item?.title || ''} ${item?.whatNeedsClarification || ''}`;
  return DESIGN_KEYWORD_REGEX.test(haystack);
}
