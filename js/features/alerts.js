// แจ้งเตือนวันนัดวัคซีน
import { $ } from '../core/dom.js';
import { savePets, state } from '../core/state.js';
import { SEEN_KEY } from '../data/constants.js';
import { cardKey, dueOf } from '../data/vaccines.js';
import { select } from './home.js';
import { openSet } from './vaccines.js';
import { thDate, todayIso } from '../utils/format.js';

const dueList = () => {
  const today = todayIso();
  return state.pets.flatMap((p) => dueOf(p, today)).sort((a, b) => a.days - b.days);
};
export function chip(days) {
  const e = document.createElement('span');
  e.textContent =
    days < 0 ? 'เลยนัด ' + -days + ' วัน' : days === 0 ? 'ถึงนัดวันนี้' : 'อีก ' + days + ' วัน';
  e.className = 'badge ' + (days <= 0 ? 'due' : days <= 3 ? 'soon3' : 'soon7');
  return e;
}
export function updateBell() {
  const n = dueList().length,
    label = n ? 'แจ้งเตือนวัคซีน ' + n + ' รายการ' : 'แจ้งเตือนวัคซีน';
  $('bellCount').hidden = !n;
  $('bellCount').textContent = n;
  $('bell').setAttribute('aria-label', label);
  $('bell').title = label;
}
let shown = [];
function openAlerts() {
  if (document.querySelector('dialog[open]')) return;
  shown = dueList();
  $('alertList').replaceChildren(
    ...shown.map((a) => {
      const b = document.createElement('button'),
        t = document.createElement('span'),
        n = document.createElement('b'),
        d = document.createElement('small');
      b.type = 'button';
      n.textContent = a.p.name + ' · ' + a.v.name;
      d.textContent = 'นัด ' + thDate(a.v.next);
      t.append(n, d);
      b.append(t, chip(a.days));
      b.onclick = () => {
        $('alertBox').close();
        select(state.pets.indexOf(a.p), 0);
        savePets();
        openSet(a.p).add(cardKey(a.p, a.v.name));
        location.hash = 'vaccine';
      };
      return b;
    }),
  );
  if (!shown.length) $('alertList').textContent = 'ไม่มีนัดใน 7 วันข้างหน้า';
  $('alertBox').showModal();
}
// เด้งเตือนเองครั้งเดียวต่อนัดในแต่ละระยะ
export function maybeAlert() {
  if (location.hash || state.adding || document.hidden || document.querySelector('dialog[open]'))
    return;
  if (dueList().some((a) => !state.seen.includes(a.key))) openAlerts();
}

export function initAlerts() {
  $('alertBox').addEventListener('close', () => {
    state.seen = [...new Set([...state.seen, ...shown.map((a) => a.key)])].slice(-200);
    try {
      localStorage.setItem(SEEN_KEY, JSON.stringify(state.seen));
    } catch (e) {}
  });
  $('alertOk').onclick = () => $('alertBox').close();
  $('bell').onclick = openAlerts;
  document.addEventListener('visibilitychange', maybeAlert);
  setInterval(maybeAlert, 60000);
}
