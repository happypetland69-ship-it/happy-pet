// ถ่าย/เลือกรูป และแกลเลอรี่
import { askConfirm } from '../components/confirm-dialog.js';
import { openCrop } from '../components/crop-dialog.js';
import { $, el } from '../core/dom.js';
import { saveGallery, savePets, shotsOf, state } from '../core/state.js';
import { MAX_SHOTS, STORAGE_ERROR } from '../data/constants.js';
import { render, say } from './home.js';
import { shotDate } from '../utils/format.js';

let viewing = null;
export const closePhoto = () => {
  viewing = null;
  if ($('photoBox').open) $('photoBox').close();
};
export function showGallery() {
  const list = shotsOf(state.pet),
    main = list.findLast((x) => x.src === state.pet.photo);
  $('gTitle').textContent = 'แกลเลอรี่ของ ' + state.pet.name;
  $('gCount').textContent = list.length + ' / ' + MAX_SHOTS + ' รูป';
  $('gEmpty').hidden = !!list.length;
  $('gGrid').replaceChildren(
    ...[...list].reverse().map((x) => {
      const b = el('button'),
        i = el('img');
      b.type = 'button';
      b.setAttribute('aria-haspopup', 'dialog');
      i.src = x.src;
      i.alt = 'รูปของ ' + state.pet.name;
      b.append(i, el('span', shotDate(x.at)));
      if (x === main) b.append(el('span', 'รูปหลัก', 'main'));
      b.onclick = () => {
        viewing = { pet: state.pet, x };
        $('phImg').src = x.src;
        $('phImg').alt = i.alt;
        $('phDate').textContent = shotDate(x.at);
        $('phMain').disabled = x === main;
        $('phMain').textContent = x === main ? 'เป็นรูปหลักอยู่แล้ว' : 'ตั้งเป็นรูปหลัก';
        $('photoBox').showModal();
      };
      return b;
    }),
  );
}
// ย่อและตัดรูปเป็นสี่เหลี่ยมจัตุรัสก่อนเก็บในเครื่อง
let photoFor = null;
export const closeCam = () => {
  if ($('camBox').open) $('camBox').close();
};

export function initGallery() {
  $('phClose').onclick = closePhoto;
  $('photoBox').addEventListener('cancel', () => {
    viewing = null;
  });
  $('phMain').onclick = () => {
    const v = viewing;
    closePhoto();
    if (!v || v.pet !== state.pet) return;
    const before = state.pet.photo;
    state.pet.photo = v.x.src;
    if (!savePets()) {
      state.pet.photo = before;
      $('gMsg').textContent = STORAGE_ERROR;
      return;
    }
    $('gMsg').textContent = 'ตั้งเป็นรูปหลักแล้ว';
    showGallery();
  };
  $('phDel').onclick = () => {
    const v = viewing;
    closePhoto();
    if (!v || v.pet !== state.pet) return;
    askConfirm('ลบรูป', 'ต้องการลบรูปนี้ออกจากแกลเลอรี่ใช่ไหม ลบแล้วกู้คืนไม่ได้', 'ลบ', '', () => {
      const p = v.pet,
        list = shotsOf(p),
        i = list.indexOf(v.x);
      if (i < 0) return;
      list.splice(i, 1);
      if (!saveGallery()) {
        list.splice(i, 0, v.x);
        $('gMsg').textContent = STORAGE_ERROR;
        return;
      }
      if (p.photo === v.x.src) {
        if (list.length) p.photo = list[list.length - 1].src;
        else delete p.photo;
        savePets();
      }
      $('gMsg').textContent = 'ลบรูปแล้ว';
      showGallery();
    });
  };
  $('back5').onclick = () => {
    location.hash = '';
  };
  $('cam').onclick = () => {
    $('camTitle').textContent = 'รูปของ ' + state.pet.name;
    $('camGallery').textContent = 'ดูแกลเลอรี่ (' + shotsOf(state.pet).length + ' รูป)';
    $('camBox').showModal();
  };
  $('camClose').onclick = closeCam;
  $('camGallery').onclick = () => {
    closeCam();
    location.hash = 'gallery';
  };
  $('camShoot').onclick = () => {
    closeCam();
    if (shotsOf(state.pet).length >= MAX_SHOTS) {
      say('แกลเลอรี่เต็มแล้ว ลบบางรูปก่อนนะ');
      render();
      return;
    }
    photoFor = state.pet;
    $('file').value = '';
    $('file').click();
  };
  $('file').onchange = () => {
    const file = $('file').files[0],
      pet = photoFor;
    if (!file || !pet) return;
    const fail = (t) => {
      say(t);
      render();
    };
    openCrop(
      file,
      400,
      (data) => {
        const before = pet.photo;
        pet.photo = data;
        const list = state.gallery[pet.born] || (state.gallery[pet.born] = []);
        list.push({ src: data, at: Date.now() });
        if (!saveGallery() || !savePets()) {
          list.pop();
          saveGallery();
          pet.photo = before;
          fail('พื้นที่เก็บรูปเต็ม');
          return;
        }
        say('เก็บรูปลงแกลเลอรี่แล้ว');
        render();
      },
      () => fail('เปิดรูปนี้ไม่ได้'),
    );
  };
}
