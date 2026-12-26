// ประวัติวัคซีน
import { $, el } from '../core/dom.js';
import { savePets, state } from '../core/state.js';
import { STORAGE_ERROR } from '../data/constants.js';
import { NEEDED, OTHER, cardKey, vacKey } from '../data/vaccines.js';
import { chip } from './alerts.js';
import { thDate, todayIso } from '../utils/format.js';

// การ์ดที่กางอยู่ (จำแยกตามสัตว์เลี้ยง ระหว่างเปิดแอป)
const openCards = new WeakMap();
export const openSet = (p) => openCards.get(p) || openCards.set(p, new Set()).get(p);
function recordRow(v, named) {
  const row = el('div', '', 'vrow'),
    text = el('div');
  if (named) text.append(el('strong', v.name));
  text.append(el('span', 'ฉีดเมื่อ ' + thDate(v.date)));
  if (v.next) text.append(el('span', 'นัดครั้งถัดไป ' + thDate(v.next)));
  if (v.clinic) text.append(el('span', 'สัตวแพทย์/ใบอนุญาต: ' + v.clinic));
  const del = el('button', '', 'vdel');
  del.type = 'button';
  del.title = 'ลบประวัติ';
  del.setAttribute('aria-label', 'ลบประวัติวันที่ ' + thDate(v.date));
  del.setAttribute('aria-haspopup', 'dialog');
  del.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>';
  del.onclick = () => {
    pendingDel = { pet: state.pet, v };
    $('vdelAsk').textContent =
      'ต้องการลบ “' + v.name + '” ที่ฉีดเมื่อ ' + thDate(v.date) + ' ใช่ไหม ลบแล้วกู้คืนไม่ได้';
    $('vdelBox').showModal();
  };
  row.append(text, del);
  return row;
}
// ลบประวัติวัคซีน: ต้องยืนยันในโมดัลก่อน
let pendingDel = null;
export const closeVdel = () => {
  pendingDel = null;
  if ($('vdelBox').open) $('vdelBox').close();
};
// การ์ดหนึ่งใบต่อวัคซีนจำเป็น ส่วนวัคซีนอื่นรวมอยู่ในการ์ด "วัคซีนอื่นๆ" ท้ายรายการ
export function showList() {
  const today = todayIso(),
    list = NEEDED[state.pet.profile.type] || [],
    groups = new Map();
  state.pet.vacs.sort((a, b) => b.date.localeCompare(a.date));
  list.forEach(([name, note]) => groups.set(vacKey(name), { name, note, need: true, recs: [] }));
  const others = new Map();
  state.pet.vacs.forEach((v) => {
    const k = vacKey(v.name),
      g = groups.get(k);
    if (g) g.recs.push(v);
    else others.has(k) ? others.get(k).push(v) : others.set(k, [v]);
  });
  const badgeFor = (last) => {
    if (!last.next) return el('span', 'ฉีดแล้ว', 'badge ok');
    const days = Math.round((Date.parse(last.next) - Date.parse(today)) / 864e5);
    return days <= 7 ? chip(days) : el('span', 'มีนัด', 'badge ok');
  };
  let bodyId = 0;
  const makeCard = (key, title, note, badge, lockName, records, older, named) => {
    const card = el('article', '', 'rec'),
      head = el('div', '', 'vhead');
    card.dataset.tone = key === OTHER ? 'other' : key;
    const h2 = el('h2'),
      tog = el('button', '', 'vtoggle'),
      add = el('button', '', 'vadd');
    add.type = 'button';
    tog.type = 'button';
    const set = openSet(state.pet),
      body = el('div', '', 'vbody'),
      name = el('span', '', 'vtitle'),
      text = el('span'),
      cut = title.indexOf(' (');
    // วงเล็บท้ายชื่อขึ้นบรรทัดใหม่ทั้งก้อน ไม่ตัดกลางคำ
    text.append(cut < 0 ? title : title.slice(0, cut + 1));
    if (cut >= 0) text.append(el('span', title.slice(cut + 1), 'nw'));
    name.append(text);
    body.id = 'vbody-' + ++bodyId;
    body.hidden = !set.has(key);
    tog.setAttribute('aria-expanded', set.has(key));
    tog.setAttribute('aria-controls', body.id);
    name.insertAdjacentHTML(
      'afterbegin',
      '<svg class="vico" viewBox="0 0 24 24" aria-hidden="true"><path d="m18 2 4 4M17 7l3-3M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5M9 11l4 4M5 19l-3 3M14 4l6 6"/></svg>',
    );
    name.insertAdjacentHTML(
      'beforeend',
      '<svg class="vchev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    );
    tog.append(name);
    if (note) tog.append(el('small', note));
    if (badge) tog.append(badge);
    tog.onclick = () => {
      const show = body.hidden;
      body.hidden = !show;
      tog.setAttribute('aria-expanded', show);
      show ? set.add(key) : set.delete(key);
    };
    h2.append(tog);
    add.setAttribute('aria-label', 'บันทึกการฉีด ' + title);
    add.title = 'บันทึกการฉีด';
    add.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
    add.onclick = () => openVac(lockName);
    head.append(h2, add);
    card.append(head, body);
    body.append(...records.map((v) => recordRow(v, named)));
    if (!records.length) body.append(el('p', 'ยังไม่มีประวัติการฉีด กด + เพื่อบันทึก', 'vnote'));
    if (older.length) {
      const more = el('details');
      more.dataset.key = key;
      more.append(
        el('summary', 'ประวัติก่อนหน้า (' + older.length + ')'),
        ...older.map((v) => recordRow(v, named)),
      );
      body.append(more);
    }
    return card;
  };
  const cards = [...groups].map(([key, g]) => {
    const last = g.recs[0];
    return makeCard(
      key,
      g.name,
      g.note,
      last ? badgeFor(last) : el('span', 'ยังไม่มีประวัติ', 'badge due'),
      g.name,
      g.recs.slice(0, 1),
      g.recs.slice(1),
      false,
    );
  });
  // วัคซีนอื่นๆ: แสดงครั้งล่าสุดของแต่ละชื่อ ป้ายสถานะใช้นัดที่ใกล้ที่สุด
  const latest = [...others.values()].map((r) => r[0]),
    soonest = latest.filter((v) => v.next).sort((a, b) => a.next.localeCompare(b.next))[0];
  cards.push(
    makeCard(
      OTHER,
      'วัคซีนอื่นๆ',
      'วัคซีนนอกเหนือจากรายการจำเป็น',
      latest.length ? badgeFor(soonest || latest[0]) : null,
      OTHER,
      latest,
      [...others.values()].flatMap((r) => r.slice(1)),
      true,
    ),
  );
  const open = new Set([...$('list').querySelectorAll('details[open]')].map((d) => d.dataset.key));
  cards.forEach((c) => {
    const d = c.querySelector('details');
    if (d && open.has(d.dataset.key)) d.open = true;
  });
  if (!list.length) {
    const p = el('p', '', 'vnote'),
      a = el('a', 'เลือกชนิดสัตว์เลี้ยง');
    a.href = '#info';
    p.append(a, document.createTextNode(' เพื่อดูวัคซีนที่จำเป็น'));
    cards.push(p);
  }
  $('list').replaceChildren(...cards);
}
export const closeVac = () => {
  if ($('vacBox').open) $('vacBox').close();
};
// เปิดจากการ์ดเสมอ: ล็อกชื่อวัคซีนไว้ ยกเว้นการ์ดวัคซีนอื่นๆ ที่ให้พิมพ์ชื่อเอง
let locked = '';
const openVac = (name) => {
  for (const f of ['name', 'date', 'next', 'weight', 'lot', 'clinic']) $('v_' + f).value = '';
  $('vmsg').textContent = '';
  $('vsaved').textContent = '';
  locked = name;
  const custom = name === OTHER;
  $('vacName').textContent = custom ? 'วัคซีนอื่นๆ' : name;
  $('v_otherBox').hidden = !custom;
  $('vacBox').showModal();
};

export function initVaccines() {
  $('vdelNo').onclick = closeVdel;
  $('vdelBox').addEventListener('cancel', () => {
    pendingDel = null;
  });
  $('vdelYes').onclick = () => {
    const d = pendingDel;
    closeVdel();
    if (!d || d.pet !== state.pet) return;
    const i = state.pet.vacs.indexOf(d.v);
    if (i < 0) return;
    state.pet.vacs.splice(i, 1);
    $('vsaved').textContent = savePets() ? 'ลบแล้ว' : STORAGE_ERROR;
    showList();
  };
  $('vacNo').onclick = closeVac;
  $('addVac').onclick = () => {
    const typed = locked === OTHER,
      v = {
        name: typed ? $('v_name').value.trim() : locked,
        date: $('v_date').value,
        next: $('v_next').value,
        weight: $('v_weight').value,
        lot: $('v_lot').value.trim(),
        clinic: $('v_clinic').value.trim(),
      };
    const badWeight =
      $('v_weight').validity.badInput || (v.weight !== '' && !(+v.weight > 0 && +v.weight <= 200));
    if (!v.name || !v.date) {
      $('vmsg').textContent = typed ? 'กรุณากรอกชื่อวัคซีนและวันที่ฉีด' : 'กรุณากรอกวันที่ฉีด';
      return;
    }
    if (badWeight) {
      $('vmsg').textContent = 'น้ำหนักไม่ถูกต้อง';
      return;
    }
    state.pet.vacs.push(v);
    openSet(state.pet).add(cardKey(state.pet, v.name));
    showList();
    if (!savePets()) {
      $('vmsg').textContent = STORAGE_ERROR;
      return;
    }
    closeVac();
    $('vsaved').textContent = 'เพิ่มแล้ว';
    for (const f of ['name', 'date', 'next', 'weight', 'lot', 'clinic']) $('v_' + f).value = '';
  };
}
