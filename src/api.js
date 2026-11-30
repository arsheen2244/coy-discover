async function req(path, opts) {
  const res = await fetch(path, opts);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body;
}
export const getFeed = () => req('/feed').then((r) => r.profiles);
export const getMatches = () => req('/matches').then((r) => r.matches);
export const postSwipe = (targetId, direction) =>
  req('/swipe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ targetId, direction }) });
export const resetDemo = () => req('/reset', { method: 'POST' });
