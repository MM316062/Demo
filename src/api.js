// Komunikacja z serwerem.
async function request(url, options) {
  const response = await fetch(url, options);
  const body = await response.json().catch(() => null);
  if (!response.ok || body === null) throw new Error(body?.error ?? 'Serwer jest niedostępny.');
  return body;
}

export const fetchRanking = (mode) => request(`/api/ranking?mode=${encodeURIComponent(mode)}`);

export const sendResult = (result) => request('/api/results', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(result),
});
