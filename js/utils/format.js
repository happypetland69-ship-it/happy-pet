// จัดรูปแบบตัวเลขและวันที่

export const clamp = (v) => Math.max(0, Math.min(100, v));
export const shotDate = (t) =>
  t ? new Date(t).toLocaleDateString('th-TH', { dateStyle: 'medium' }) : 'ไม่ทราบวันที่';
export const thDate = (d) =>
  new Date(d + 'T00:00').toLocaleDateString('th-TH', { dateStyle: 'medium' });
export const todayIso = () => new Date().toLocaleDateString('en-CA');
export function ageAt(birth, date) {
  if (!birth || !date) return '';
  const a = new Date(birth + 'T00:00'),
    b = new Date(date + 'T00:00'),
    days = Math.round((b - a) / 864e5);
  if (days < 0) return '';
  if (days < 120) return Math.floor(days / 7) + ' สัปดาห์';
  let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
  if (b.getDate() < a.getDate()) m--;
  return (m >= 12 ? Math.floor(m / 12) + ' ปี ' : '') + (m % 12 ? (m % 12) + ' เดือน' : '').trim();
}
export const shortDate = (t) => new Date(t).toLocaleDateString('th-TH', { dateStyle: 'medium' });
