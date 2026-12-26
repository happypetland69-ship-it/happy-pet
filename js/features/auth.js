// สมัคร เข้าสู่ระบบ ออกจากระบบ
import { $ } from '../core/dom.js';
import { route } from '../core/router.js';
import { authed, readAccount } from '../core/session.js';
import { state } from '../core/state.js';
import {
  ACCOUNT_KEY,
  NOTICE_VERSION,
  SESSION_KEY,
  STORAGE_ERROR,
  USER_KEY,
} from '../data/constants.js';
import { render, say } from './home.js';
import { showMe } from './profile.js';
import { hashPass, hex } from '../utils/crypto.js';
import { phoneError } from '../utils/validate.js';

export function showAuth() {
  $('authWhy').textContent = state.loginWhy;
  $('authWhy').hidden = !state.loginWhy;
  state.loginWhy = '';
  const signup = !readAccount();
  $('authForm').dataset.mode = signup ? 'signup' : 'login';
  $('authTitle').textContent = signup ? 'สร้างบัญชี' : 'เข้าสู่ระบบ';
  $('authBtn').textContent = signup ? 'สมัครและเข้าใช้งาน' : 'เข้าสู่ระบบ';
  for (const id of ['phoneRow', 'pass2Row', 'authNotice', 'aConsentRow', 'minorNote', 'passHint'])
    $(id).hidden = !signup;
  $('forgot').hidden = signup;
  $('a_pass').setAttribute('autocomplete', signup ? 'new-password' : 'current-password');
  for (const id of ['a_user', 'a_phone', 'a_pass', 'a_pass2']) {
    $(id).value = '';
    $(id).removeAttribute('aria-invalid');
  }
  if (signup) $('a_phone').value = state.user.phone || '';
  $('a_consent').checked = false;
  $('a_consent').removeAttribute('aria-invalid');
  $('aMsg').textContent = '';
}
const startSession = () => {
  localStorage.setItem(SESSION_KEY, '1');
  location.hash = '';
  route();
};
let busy = false;
const signOut = () => {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch (e) {
    say(STORAGE_ERROR);
    return;
  }
  location.hash = '';
  route();
  say('ออกจากระบบแล้ว');
  render();
};

export function initAuth() {
  $('authNotice').append(document.querySelector('#profile .notice').cloneNode(true));
  $('authForm').onsubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const account = readAccount(),
      name = $('a_user').value.trim(),
      phone = $('a_phone').value.trim(),
      pass = $('a_pass').value;
    const checks = account
      ? [
          ['a_user', !name, 'กรุณากรอกชื่อผู้ใช้'],
          ['a_pass', !pass, 'กรุณากรอกรหัสผ่าน'],
        ]
      : [
          ['a_user', name.length < 3, 'ชื่อผู้ใช้อย่างน้อย 3 ตัว'],
          ['a_phone', !!phoneError(phone), phoneError(phone)],
          ['a_pass', pass.length < 6, 'รหัสผ่านอย่างน้อย 6 ตัว'],
          ['a_pass2', $('a_pass2').value !== pass, 'รหัสผ่านทั้งสองช่องไม่ตรงกัน'],
          ['a_consent', !$('a_consent').checked, 'กรุณาติ๊กยินยอมก่อนสมัคร'],
        ];
    checks.forEach(([id, b]) => $(id).setAttribute('aria-invalid', !!b));
    const first = checks.find((x) => x[1]);
    if (first) {
      $('aMsg').textContent = first[2];
      $(first[0]).focus();
      return;
    }
    busy = true;
    $('authBtn').disabled = true;
    $('aMsg').textContent = '';
    try {
      if (account) {
        const ok =
          (await hashPass(pass, account.salt)) === account.hash &&
          name.toLowerCase() === account.username.toLowerCase();
        if (!ok) {
          $('aMsg').textContent = 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง';
          $('a_pass').value = '';
          $('a_pass').focus();
          return;
        }
      } else {
        const salt = hex(crypto.getRandomValues(new Uint8Array(16))),
          hash = await hashPass(pass, salt);
        const next = {
          ...state.user,
          phone,
          consent: { v: NOTICE_VERSION, at: new Date().toISOString() },
        };
        localStorage.setItem(USER_KEY, JSON.stringify(next));
        state.user = next;
        showMe();
        localStorage.setItem(
          ACCOUNT_KEY,
          JSON.stringify({ username: name, salt, hash, createdAt: new Date().toISOString() }),
        );
      }
      $('a_pass').value = $('a_pass2').value = '';
      startSession();
    } catch (err) {
      $('aMsg').textContent = 'เบราว์เซอร์นี้ไม่อนุญาตให้สร้างหรือตรวจบัญชี';
    } finally {
      busy = false;
      $('authBtn').disabled = false;
    }
  };
  $('logout').onclick = signOut;
  $('sign').onclick = () => {
    if (authed()) signOut();
    else location.hash = 'login';
  };
  $('back6').onclick = () => {
    location.hash = '';
  };
  addEventListener('storage', (e) => {
    if (e.key === SESSION_KEY || e.key === ACCOUNT_KEY || e.key === null) route();
  });
}
