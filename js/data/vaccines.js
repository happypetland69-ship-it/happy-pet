// รายการวัคซีนจำเป็นและการคำนวณวันนัด

const RABIES = ['พิษสุนัขบ้า', 'โตแล้วฉีดทุกปี', /พิษสุนัขบ้า/];
export const NEEDED = {
  สุนัข: [
    ['วัคซีนรวมสุนัข', 'ไข้หัด ตับอักเสบ พาร์โว', /วัคซีนรวม/],
    ['เลปโตสไปโรซิส (ฉี่หนู)', 'โตแล้วฉีดทุกปี', /เลปโต|ฉี่หนู/],
    RABIES,
  ],
  แมว: [
    ['วัคซีนรวมแมว', 'ไข้หัดแมว หวัดแมว', /วัคซีนรวม/],
    RABIES,
    ['วัคซีนลิวคีเมีย', 'จำเป็นเมื่ออายุต่ำกว่า 1 ปี โตแล้วตามความเสี่ยง', /ลิวคีเมีย|ลูคีเมีย/],
  ],
};
export const OTHER = '__other';
export const cardKey = (p, name) =>
  (NEEDED[p.profile.type] || []).some((x) => vacKey(x[0]) === vacKey(name)) ? vacKey(name) : OTHER;
export const vacKey = (n) =>
  /พิษสุนัขบ้า/.test(n)
    ? 'rabies'
    : /วัคซีนรวม/.test(n)
      ? 'combo'
      : /ลิวคีเมีย|ลูคีเมีย/.test(n)
        ? 'felv'
        : /เลปโต|ฉี่หนู/.test(n)
          ? 'lepto'
          : n.trim();
// นัดที่ยังค้างของสัตว์หนึ่งตัว นับเฉพาะเข็มล่าสุดของวัคซีนแต่ละชนิด
export function dueOf(p, today) {
  const last = new Map();
  [...p.vacs]
    .sort((a, b) => b.date.localeCompare(a.date))
    .forEach((v) => {
      if (!last.has(vacKey(v.name))) last.set(vacKey(v.name), v);
    });
  return [...last].flatMap(([k, v]) => {
    if (!v.next) return [];
    const days = Math.round((Date.parse(v.next) - Date.parse(today)) / 864e5);
    if (!(days <= 7)) return [];
    const stage = days < 0 ? 'late' : days === 0 ? 'day' : days <= 3 ? 'd3' : 'd7';
    return [{ p, v, days, stage, key: [p.born, k, v.next, stage].join('|') }];
  });
}
