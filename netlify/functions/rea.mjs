// Fetches a group's week from rasp.rea.ru so the planner page can read it (browsers block direct cross-site reads).
export default async (req) => {
  const u = new URL(req.url);
  const group = (u.searchParams.get('group') || '').trim().toLowerCase();
  const week = u.searchParams.get('week');
  const cors = { 'access-control-allow-origin': '*' };
  if (!/^[0-9a-zа-яё.\-\/ ]{3,40}$/i.test(group) || (week && !/^-?\d{1,3}$/.test(week)))
    return new Response('bad request', { status: 400, headers: cors });
  const target = 'https://rasp.rea.ru/Schedule/ScheduleCard?selection=' + encodeURIComponent(group) +
    (week ? '&weekNum=' + week : '') + '&catfilter=0';
  try {
    const r = await fetch(target, { headers: {
      'X-Requested-With': 'XMLHttpRequest',
      'Accept': 'text/html, */*; q=0.01',
      'User-Agent': 'Mozilla/5.0 (planner schedule import)',
      'Referer': 'https://rasp.rea.ru/'
    } });
    const text = await r.text();
    return new Response(text, { status: r.ok ? 200 : 502, headers: {
      ...cors, 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=900'
    } });
  } catch (e) {
    return new Response('upstream error', { status: 502, headers: cors });
  }
};
export const config = { path: '/api/rea' };
