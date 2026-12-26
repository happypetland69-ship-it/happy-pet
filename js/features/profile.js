// หน้าโปรไฟล์และข้อมูลของฉัน
import { openCrop } from '../components/crop-dialog.js';
import { $ } from '../core/dom.js';
import { authed, readAccount } from '../core/session.js';
import { state } from '../core/state.js';
import { NOTICE_VERSION, USER_KEY } from '../data/constants.js';
import { phoneError } from '../utils/validate.js';

let draftPic = '';
const consented = () => !!state.user.consent && state.user.consent.v === NOTICE_VERSION;
const showPic = (img, src) => {
  img.hidden = !src;
  img.previousElementSibling.style.display = src ? 'none' : '';
  if (src) img.src = src;
  else img.removeAttribute('src');
};
export const showMe = () => {
  const on = authed();
  showPic($('meImg'), on ? state.user.photo : '');
  const t = !on
    ? 'เข้าสู่ระบบเพื่อดูโปรไฟล์'
    : state.user.name
      ? 'โปรไฟล์ของ ' + state.user.name
      : 'โปรไฟล์ของฉัน';
  $('me').title = t;
  $('me').setAttribute('aria-label', t);
};
const draft = (src) => {
  draftPic = src;
  showPic($('userPicImg'), src);
  $('userNoPic').hidden = !src;
};
const showConsent = () => {
  const ok = consented();
  $('consent').checked = false;
  $('consentRow').hidden = ok;
  $('consented').hidden = !ok;
  if (ok)
    $('consented').textContent =
      'คุณยินยอมเมื่อ ' +
      new Date(state.user.consent.at).toLocaleString('th-TH', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }) +
      ' (ประกาศฉบับที่ ' +
      state.user.consent.v +
      ')';
  $('withdraw').hidden = !(
    state.user.name ||
    state.user.photo ||
    state.user.phone ||
    state.user.email ||
    state.user.consent
  );
};
export const closeData = () => {
  $('myData').hidden = true;
  $('dataText').value = '';
  $('dataMsg').textContent = '';
  $('showData').setAttribute('aria-expanded', 'false');
};
export function showProfile() {
  for (const k of ['name', 'phone', 'email']) $('u_' + k).value = state.user[k] || '';
  for (const id of ['u_name', 'u_phone', 'u_email', 'consent'])
    $(id).removeAttribute('aria-invalid');
  $('uMsg').textContent = '';
  draft(state.user.photo);
  showConsent();
  closeData();
}

export function initProfile() {
  $('me').onclick = () => {
    location.hash = authed() ? 'profile' : 'login';
  };
  $('userPic').onclick = $('userPick').onclick = () => {
    $('userFile').value = '';
    $('userFile').click();
  };
  $('userNoPic').onclick = () => {
    draft('');
    $('uMsg').textContent = 'กด “บันทึกโปรไฟล์” เพื่อลบรูป';
    $('userPic').focus();
  };
  $('userFile').onchange = () => {
    const file = $('userFile').files[0];
    if (!file) return;
    openCrop(
      file,
      200,
      (data) => {
        draft(data);
        $('uMsg').textContent = 'กด “บันทึกโปรไฟล์” เพื่อเก็บรูปนี้';
      },
      () => {
        $('uMsg').textContent = 'เปิดรูปนี้ไม่ได้';
      },
    );
  };
  $('userSave').onclick = () => {
    const next = {
      name: $('u_name').value.trim(),
      phone: $('u_phone').value.trim(),
      email: $('u_email').value.trim(),
      photo: draftPic,
      consent: state.user.consent,
    };
    const bad = [
      ['u_name', !next.name, 'กรุณากรอกชื่อที่ใช้แสดง'],
      ['u_phone', !!phoneError(next.phone), phoneError(next.phone)],
      ['u_email', next.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email), 'อีเมลไม่ถูกต้อง'],
      ['consent', !consented() && !$('consent').checked, 'กรุณาติ๊กยินยอมก่อนบันทึก'],
    ];
    bad.forEach(([id, b]) => $(id).setAttribute('aria-invalid', !!b));
    const first = bad.find((x) => x[1]);
    if (first) {
      $('uMsg').textContent = first[2];
      $(first[0]).focus();
      return;
    }
    if (!consented()) next.consent = { v: NOTICE_VERSION, at: new Date().toISOString() };
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(next));
    } catch (e) {
      $('uMsg').textContent = 'พื้นที่เก็บข้อมูลเต็ม หรือเบราว์เซอร์ไม่อนุญาต';
      return;
    }
    state.user = next;
    showMe();
    showConsent();
    closeData();
    $('uMsg').textContent = 'บันทึกแล้ว';
  };
  // สิทธิของเจ้าของข้อมูล: ดู/คัดลอก ถอนความยินยอม ลบทั้งหมด
  $('showData').onclick = () => {
    if (!$('myData').hidden) {
      closeData();
      return;
    }
    $('dataText').value = JSON.stringify(
      {
        account: (({ username, createdAt }) => ({ username, createdAt }))(readAccount() || {}),
        profile: state.user,
        pets: state.pets,
        gallery: state.gallery,
        documents: state.docs,
        settings: { mode: state.mode },
      },
      null,
      2,
    );
    $('myData').hidden = false;
    $('showData').setAttribute('aria-expanded', 'true');
  };
  $('copyData').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('dataText').value);
      $('dataMsg').textContent = 'คัดลอกแล้ว';
    } catch (e) {
      $('dataText').select();
      $('dataMsg').textContent = 'คัดลอกอัตโนมัติไม่ได้ เลือกข้อความให้แล้ว กรุณากดคัดลอกเอง';
    }
  };
}
