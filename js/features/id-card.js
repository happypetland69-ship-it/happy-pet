// บัตรประจำตัวสัตว์เลี้ยงและคิวอาร์โค้ด
import { $, el } from '../core/dom.js';
import { authed } from '../core/session.js';
import { state } from '../core/state.js';
import { showVerify, vstate, vtag } from './verify.js';
import { ageAt, todayIso } from '../utils/format.js';

export const closePet = () => {
  if ($('petBox').open) $('petBox').close();
};
// รูปบนบัตร: ใช้รูปถ่ายถ้ามี ไม่มีก็วาดหน้าสุนัข/แมวตามสีของตัวนั้น
function cardFace() {
  if (state.pet.photo) {
    const i = el('img');
    i.src = state.pet.photo;
    i.alt = 'รูปของ ' + state.pet.name;
    return i;
  }
  const cat = state.pet.profile.type === 'แมว',
    t = document.createElement('template');
  t.innerHTML =
    '<svg viewBox="0 0 100 100" role="img"><g class="fur" stroke="#23304A" stroke-width="2.5" stroke-linejoin="round">' +
    (cat ? '<path d="M20 45 22 12 45 29ZM80 45 78 12 55 29Z"/>' : '') +
    '<ellipse cx="50" cy="56" rx="34" ry="31"/>' +
    (cat
      ? ''
      : '<ellipse cx="18" cy="47" rx="10" ry="23" transform="rotate(18 18 47)" style="filter:brightness(.82)"/><ellipse cx="82" cy="47" rx="10" ry="23" transform="rotate(-18 82 47)" style="filter:brightness(.82)"/>') +
    '</g><g fill="#23304A"><circle cx="39" cy="50" r="4"/><circle cx="61" cy="50" r="4"/><ellipse cx="50" cy="60" rx="5" ry="3.5"/><path d="M43 68h14a7 7 0 0 1-14 0z"/></g>' +
    (cat
      ? '<path d="M20 60h11M20 66h11M69 60h11M69 66h11" stroke="#23304A" stroke-width="2" stroke-linecap="round"/>'
      : '') +
    '</svg>';
  const svg = t.content.firstChild;
  svg.querySelector('.fur').setAttribute('fill', state.pet.fur);
  svg.setAttribute('aria-label', 'รูปวาดของ ' + state.pet.name);
  return svg;
}
function qrImage(text) {
  if (typeof qrcode !== 'function')
    return el('span', 'โหลดตัวสร้างคิวอาร์โค้ดไม่ได้ ตรวจสอบอินเทอร์เน็ตแล้วเปิดแอปใหม่');
  qrcode.stringToBytes = (t) => Array.from(new TextEncoder().encode(t));
  const q = qrcode(0, 'L');
  q.addData(text, 'Byte');
  q.make();
  const n = q.getModuleCount(),
    edge = 4;
  let d = '';
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      if (q.isDark(y, x)) d += 'M' + (x + edge) + ' ' + (y + edge) + 'h1v1h-1z';
  const t = document.createElement('template'),
    size = n + edge * 2;
  t.innerHTML =
    '<svg viewBox="0 0 ' +
    size +
    ' ' +
    size +
    '" shape-rendering="crispEdges" role="img" aria-label="คิวอาร์โค้ดข้อมูลสัตว์เลี้ยง"><rect width="' +
    size +
    '" height="' +
    size +
    '" fill="#fff"/><path fill="#000" d="' +
    d +
    '"/></svg>';
  const svg = t.content.firstChild;
  svg.dataset.text = text;
  return svg;
}
function flipCard() {
  const [front, back] = $('idc').children;
  if (!back) return;
  const toBack = back.hidden;
  back.hidden = !toBack;
  front.hidden = toBack;
  $('petFlip').textContent = toBack ? 'ดูด้านหน้า' : 'ดูคิวอาร์โค้ด';
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    (toBack ? back : front).animate(
      [{ transform: 'rotateY(90deg)' }, { transform: 'rotateY(0deg)' }],
      { duration: 240, easing: 'ease-out' },
    );
}
// บัตรประจำตัวสัตว์เลี้ยง (จัดวางแบบบัตรประชาชน แต่ไม่ใช้ตราราชการ)
function showIdCard() {
  const owner = authed() ? state.user : {},
    pr = state.pet.profile,
    born = pr.birth ? new Date(pr.birth + 'T00:00') : null;
  const [th, en] =
    pr.type === 'แมว'
      ? ['บัตรประจำตัวแมว', 'Cat']
      : pr.type === 'สุนัข'
        ? ['บัตรประจำตัวสุนัข', 'Dog']
        : ['บัตรประจำตัวสัตว์เลี้ยง', 'Pet'];
  const enDate = (d) =>
    d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const thShort = (d) => d.toLocaleDateString('th-TH', { dateStyle: 'medium' });
  const box = (cls, ...kids) => {
    const d = el('div', '', cls);
    d.append(...kids);
    return d;
  };
  const pair = (label, value, cls) =>
    box(cls || '', el('small', label), el('b', String(value || '—')));
  const n = String(Math.trunc(state.pet.born)).padStart(13, '0').slice(-13),
    no = [n[0], n.slice(1, 5), n.slice(5, 10), n.slice(10, 12), n[12]].join(' ');
  const logo = document.createElement('template');
  logo.innerHTML =
    '<svg class="idlogo" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16" rx="6" ry="5"/><circle cx="4.5" cy="10.5" r="2.4"/><circle cx="9" cy="5.5" r="2.4"/><circle cx="15" cy="5.5" r="2.4"/><circle cx="19.5" cy="10.5" r="2.4"/></svg>';
  const face = box('idface', cardFace());
  const issued = new Date(state.pet.born);
  const card = box(
    'idc',
    box(
      'idhead',
      logo.content.firstChild.cloneNode(true),
      box('', el('b', th), el('small', en + ' Identification Card · Happy Pet')),
      vtag(state.pet),
    ),
    box('idnum', el('small', 'เลขประจำตัว / Identification No.'), el('b', no)),
    pair('ชื่อ / Name', state.pet.name, 'idname'),
    box(
      'idinfo',
      el('span', '', 'chip'),
      box(
        '',
        pair('เกิดวันที่ / Date of Birth', born && thShort(born) + ' (' + enDate(born) + ')'),
        pair(
          'เพศ · อายุ · น้ำหนัก',
          [
            pr.sex || '—',
            ageAt(pr.birth, todayIso()) || '—',
            pr.weight ? pr.weight + ' กก.' : '—',
          ].join(' · '),
        ),
        box(
          '',
          el('small', 'เจ้าของ / Owner'),
          box(
            'owner',
            ...[owner.name || '—', owner.phone].filter(Boolean).map((t) => el('span', t)),
          ),
        ),
      ),
    ),
    box(
      'idfoot',
      pair('วันออกบัตร / Issued', thShort(issued)),
      pair('วันหมดอายุ / Expiry', 'ตลอดชีพ'),
      el('span', 'ใช้ในแอปเท่านั้น ไม่ใช่เอกสารราชการ', 'idnote'),
    ),
    box('idphoto', face, el('small', 'HAPPY PET')),
  );
  // ด้านหลัง: คิวอาร์โค้ดเก็บข้อความธรรมดา สแกนอ่านได้โดยไม่ต้องมีเซิร์ฟเวอร์
  const text = [
    ['แฮปปี้เพ็ท', 'บัตร' + th.replace('บัตรประจำตัว', '')],
    ['เลขประจำตัว', no],
    ['ชื่อ', state.pet.name],
    ['ชนิด', pr.type],
    ['เพศ', pr.sex],
    ['วันเกิด', born && thShort(born)],
    ['น้ำหนัก', pr.weight && pr.weight + ' กก.'],
    ['เจ้าของ', owner.name],
    ['โทร', owner.phone],
    ['สถานะ', vstate(state.pet) === 'pending' ? 'รอตรวจสอบ' : 'ยังไม่ผ่าน verify'],
  ]
    .filter((x) => x[1])
    .map((x) => x.join(': '))
    .join('\n');
  const back = box(
    'idc idback',
    box(
      'idhead',
      logo.content.firstChild.cloneNode(true),
      box('', el('b', 'ข้อมูลสัตว์เลี้ยง'), el('small', 'Scan QR Code · Happy Pet')),
      vtag(state.pet),
    ),
    box('qrbox', qrImage(text)),
    box(
      'qrtext',
      el('span', 'สแกนเพื่ออ่านข้อมูลของน้อง', 'lead'),
      el(
        'span',
        authed() ? 'หากพบน้องพลัดหลง กรุณาติดต่อเจ้าของ' : 'เข้าสู่ระบบเพื่อแสดงข้อมูลติดต่อเจ้าของ',
        'sub',
      ),
      pair('โทร / Phone', owner.phone),
      pair('เลขประจำตัว / ID No.', no),
    ),
  );
  back.hidden = true;
  $('idc').replaceChildren(card, back);
  $('petFlip').textContent = 'ดูคิวอาร์โค้ด';
  showVerify();
}

export function initIdCard() {
  $('pet').onclick = () => {
    showIdCard();
    $('petBox').showModal();
  };
  $('petEdit').onclick = () => {
    closePet();
    location.hash = 'info';
  };
  $('petClose').onclick = closePet;
  $('petFlip').onclick = $('idc').onclick = flipCard;
}
