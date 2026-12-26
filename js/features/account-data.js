// ถอนความยินยอมและลบข้อมูล
import { askConfirm } from '../components/confirm-dialog.js';
import { $ } from '../core/dom.js';
import { route } from '../core/router.js';
import { emptyUser, savePets, state } from '../core/state.js';
import {
  ACCOUNT_KEY,
  COLORS,
  DOCS_KEY,
  GALLERY_KEY,
  LEGACY_KEYS,
  PETS_KEY,
  SEEN_KEY,
  SESSION_KEY,
  STORAGE_ERROR,
  THEME_KEY,
  USER_KEY,
} from '../data/constants.js';
import { newPet } from '../data/pet.js';
import { render, say, select } from './home.js';
import { showMe } from './profile.js';
import { setMode } from './theme.js';

const wipeAll = () => {
  try {
    [
      PETS_KEY,
      USER_KEY,
      ACCOUNT_KEY,
      SESSION_KEY,
      SEEN_KEY,
      THEME_KEY,
      ...LEGACY_KEYS,
      GALLERY_KEY,
      DOCS_KEY,
    ].forEach((k) => localStorage.removeItem(k));
  } catch (e) {
    $('uMsg').textContent = $('aMsg').textContent = STORAGE_ERROR;
    return;
  }
  state.gallery = {};
  state.docs = {};
  state.pets = [newPet('โมจิ')];
  state.pets[0].fur = COLORS[0];
  state.cur = 0;
  state.seen = [];
  state.user = emptyUser();
  state.mode = 'light';
  setMode();
  showMe();
  select(0, 0);
  location.hash = '';
  route();
};

export function initAccountData() {
  $('withdraw').onclick = () =>
    askConfirm(
      'ถอนความยินยอม',
      'บัญชี โปรไฟล์ และเอกสารตรวจสอบบัตรของคุณจะถูกลบจากเครื่องนี้ ข้อมูลสัตว์เลี้ยงและวัคซีนยังอยู่',
      'ถอนและลบ',
      '',
      () => {
        try {
          state.docs = {};
          state.pets.forEach((p) => delete p.verify);
          savePets();
          [DOCS_KEY, USER_KEY, ACCOUNT_KEY, SESSION_KEY].forEach((k) => localStorage.removeItem(k));
        } catch (e) {
          $('uMsg').textContent = STORAGE_ERROR;
          return;
        }
        state.user = emptyUser();
        location.hash = '';
        route();
        say('ถอนความยินยอมและลบบัญชีแล้ว');
        render();
      },
    );
  $('forgot').onclick = () =>
    askConfirm(
      'ลืมรหัสผ่าน',
      'ไม่มีเซิร์ฟเวอร์จึงกู้รหัสผ่านไม่ได้ ทางเดียวคือลบบัญชี สัตว์เลี้ยง และประวัติวัคซีนในเครื่องนี้ทั้งหมด พิมพ์ “ลบ” เพื่อยืนยัน',
      'ลบทั้งหมด',
      'ลบ',
      wipeAll,
    );
  $('wipe').onclick = () =>
    askConfirm(
      'ลบข้อมูลทั้งหมด',
      'บัญชี โปรไฟล์ สัตว์เลี้ยง รูปภาพ และประวัติวัคซีนจะถูกลบจากเครื่องนี้ กู้คืนไม่ได้ พิมพ์ “ลบ” เพื่อยืนยัน',
      'ลบทั้งหมด',
      'ลบ',
      wipeAll,
    );
}
