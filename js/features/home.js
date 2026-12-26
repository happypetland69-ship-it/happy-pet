// หน้าแรก: เลี้ยง ให้อาหาร เล่น เลื่อนและเพิ่มสัตว์เลี้ยง
import { $ } from '../core/dom.js';
import { authed } from '../core/session.js';
import { savePets, state } from '../core/state.js';
import { COLORS, PET_LIMIT, STATS } from '../data/constants.js';
import { newPet } from '../data/pet.js';
import { updateBell } from './alerts.js';
import { clamp } from '../utils/format.js';

let message = '',
  until = 0;
export const say = (t) => {
  message = t;
  until = Date.now() + 2500;
};
export function tick() {
  const now = Date.now(),
    sec = Math.max(0, (now - state.pet.last) / 1000);
  state.pet.last = now;
  for (const [k, , , every] of STATS) state.pet[k] = clamp(state.pet[k] - sec / every);
  render();
  savePets();
}
export function render() {
  $('home').classList.toggle('adding', state.adding);
  $('home').classList.toggle('first', !state.adding && state.cur === 0);
  updateBell();
  const at = state.adding ? -1 : state.cur;
  $('dots').innerHTML =
    state.pets.map((p, i) => `<i class="${i === at ? 'on' : ''}"></i>`).join('') +
    `<b class="${state.adding ? 'on' : ''}">+</b>`;
  $('dots').setAttribute(
    'aria-label',
    state.adding ? 'หน้าเพิ่มสัตว์เลี้ยง' : 'สัตว์เลี้ยงตัวที่ ' + (state.cur + 1) + ' จาก ' + state.pets.length,
  );
  if (state.adding) return;
  for (const [k] of STATS) {
    $(k).textContent = Math.round(state.pet[k]);
    $(k + 'Bar').style.width = state.pet[k] + '%';
  }
  $('say').textContent =
    Date.now() < until
      ? message
      : state.pet.food < 30
        ? 'หิวแล้ว'
        : state.pet.fun < 30
          ? 'เบื่อจัง มาเล่นกัน'
          : 'วันนี้สบายดี';
  $('age').textContent = 'อายุ ' + (Math.floor((Date.now() - state.pet.born) / 864e5) + 1) + ' วัน';
  const cat = state.pet.profile.type === 'แมว';
  $('pet').classList.toggle('cat', cat);
  $('pet').classList.toggle('dog', !cat);
  $('pet').style.setProperty('--fur', state.pet.fur);
  const img = $('photo'),
    has = !!state.pet.photo;
  if (has && img.getAttribute('src') !== state.pet.photo) img.src = state.pet.photo;
  img.hidden = !has;
  $('art').hidden = has;
  img.alt = has ? 'รูปของ ' + state.pet.name : '';
  $('cam').setAttribute('aria-label', 'รูปและแกลเลอรี่');
  $('room').classList.toggle('sad', state.pet.food < 30 || state.pet.fun < 30);
}
function slide(node, dir) {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    node.animate(
      [
        { translate: dir * 140 + 'px', opacity: 0 },
        { translate: '0px', opacity: 1 },
      ],
      { duration: 280, easing: 'ease-out' },
    );
}
export function select(i, dir) {
  state.adding = false;
  state.cur = i;
  until = 0;
  $('name').value = state.pet.name;
  tick();
  if (dir) slide($('pet'), dir);
}
// สไลด์ท้ายสุดคือหน้าเพิ่มสัตว์เลี้ยง
const step = (d) => {
  if (state.adding) {
    if (d < 0) select(state.cur, -1);
    return;
  }
  const i = state.cur + d;
  if (i >= state.pets.length) {
    state.adding = true;
    render();
    slide($('add'), 1);
  } else if (i >= 0) select(i, d);
};
const onPetAction = (e) => {
  const a = e.target.closest('[data-a]')?.dataset.a;
  if (!a) return;
  if (a === 'info' || a === 'vaccine') {
    location.hash = a;
    return;
  }
  tick();
  if (a === 'feed') {
    if (state.pet.food > 95) say('อิ่มแล้วจ้า');
    else {
      state.pet.food = clamp(state.pet.food + 15);
      say('ง่ำๆ อร่อยจัง');
    }
  } else {
    state.pet.fun = clamp(state.pet.fun + 15);
    state.pet.food = clamp(state.pet.food - 5);
    say('เย้ สนุกมาก');
  }
  render();
  savePets();
};

export function initHome() {
  $('stats').innerHTML = STATS.map(
    ([k, n, c]) =>
      `<div class="stat"><span>${n}</span><div class="track"><div class="fill" id="${k}Bar" style="background:${c}"></div></div><span id="${k}"></span></div>`,
  ).join('');
  $('prev').onclick = () => step(-1);
  $('next').onclick = () => step(1);
  $('payGo').onclick = () => {
    $('payMsg').textContent = 'ต้นแบบนี้ยังไม่ต่อระบบชำระเงิน จึงไม่มีการเรียกเก็บเงิน';
  };
  $('payNo').onclick = () => $('pay').close();
  $('add').onclick = () => {
    if (!authed()) {
      state.loginWhy = 'สมัครสมาชิกหรือเข้าสู่ระบบก่อน จึงจะเพิ่มสัตว์เลี้ยงได้';
      location.hash = 'login';
      return;
    }
    if (state.pets.length >= PET_LIMIT) {
      $('payMsg').textContent = '';
      $('pay').showModal();
      return;
    }
    const p = newPet('สัตว์เลี้ยง ' + (state.pets.length + 1));
    p.fur = COLORS[state.pets.length % COLORS.length];
    state.pets.push(p);
    select(state.pets.length - 1);
    location.hash = 'info';
  };
  $('actions').onclick = onPetAction;
  $('bowl').onclick = onPetAction;
  $('ball').onclick = onPetAction;
  $('name').onchange = (e) => {
    state.pet.name = e.target.value.trim() || state.pet.name;
    e.target.value = state.pet.name;
    savePets();
  };
  $('name').value = state.pet.name;
}
