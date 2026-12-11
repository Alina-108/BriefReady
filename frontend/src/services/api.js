const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

async function apiPost(path, body) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(
      'We could not connect to the BriefReady server. Please check your internet connection or try again in a moment.'
    );
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error(
      'The server returned an unexpected response. Please try again in a moment.'
    );
  }

  if (!response.ok || !payload?.success) {
    throw new Error(
      payload?.error || 'Something went wrong while processing your request. Please try again.'
    );
  }

  return payload.data;
}

export function analyseProject(projectRequest, source = 'manual') {
  return apiPost('/api/analyse', { projectRequest, source });
}

export function fetchDiscoverySuggestions(discoveryState) {
  return apiPost('/api/discovery/suggestions', discoveryState);
}

export function generateDiscoveryDescription(discoveryState) {
  return apiPost('/api/discovery/generate', discoveryState);
}
