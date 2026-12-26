// ส่งเอกสารตรวจสอบบัตร
import { askConfirm } from '../components/confirm-dialog.js';
import { $, button, el } from '../core/dom.js';
import { authed } from '../core/session.js';
import { docsOf, saveDocs, savePets, state } from '../core/state.js';
import { MAX_DOCS, STORAGE_ERROR, VTAG } from '../data/constants.js';
import { closePet } from './id-card.js';
import { shortDate, thDate } from '../utils/format.js';

// ลายเซ็นย่อของข้อมูลที่ส่งตรวจ ถ้าเปลี่ยนต้องส่งใหม่
function vsig(p) {
  let n = 2166136261;
  for (const c of [
    p.name,
    p.profile.type,
    p.profile.sex,
    p.profile.birth,
    p.photo,
    state.user.name,
    state.user.phone,
  ]
    .map((x) => x || '')
    .join('|'))
    n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  return (n >>> 0).toString(36);
}
export const vstate = (p) =>
  p.verify?.state !== 'pending' ? 'none' : p.verify.sig !== vsig(p) ? 'changed' : 'pending';
export const vtag = (p) => {
  const [text, cls] = VTAG[vstate(p)] || VTAG.none;
  return el('span', text, 'vtag ' + cls);
};
const vdata = (p) => [
  ['ชื่อ', p.name],
  ['ชนิด', p.profile.type],
  ['เพศ', p.profile.sex],
  ['วันเกิด', p.profile.birth && thDate(p.profile.birth)],
  ['รูปถ่าย', p.photo && 'มีแล้ว'],
  ['ชื่อเจ้าของ', state.user.name],
  ['เบอร์โทร', state.user.phone],
];
export function showVerify() {
  const status = vstate(state.pet),
    out = [];
  if (status === 'pending')
    out.push(el('p', 'ส่งคำขอเมื่อ ' + shortDate(state.pet.verify.at) + ' รอทีมแอปตรวจสอบ'));
  if (status === 'changed') out.push(el('p', 'ข้อมูลเปลี่ยนหลังส่งตรวจสอบ ต้องส่งคำขอใหม่'));
  out.push(
    button(
      !authed()
        ? 'เข้าสู่ระบบเพื่อส่งตรวจสอบ'
        : status === 'pending'
          ? 'ดูคำขอตรวจสอบ'
          : 'ส่งเอกสารเพื่อ verify',
      () => {
        closePet();
        if (authed()) location.hash = 'verify';
        else {
          state.loginWhy = 'สมัครสมาชิกหรือเข้าสู่ระบบก่อน จึงจะส่งบัตรให้ตรวจสอบได้';
          location.hash = 'login';
        }
      },
    ),
  );
  $('vfy').replaceChildren(...out);
}
export const closeDoc = () => {
  if ($('docBox').open) $('docBox').close();
};
const vfReady = () => {
  $('vfSend').disabled =
    vdata(state.pet).some((x) => !x[1]) || !docsOf(state.pet).length || !$('vfAgree').checked;
};
export function showVerifyPage() {
  const status = vstate(state.pet),
    isLocked = status === 'pending',
    list = docsOf(state.pet),
    data = vdata(state.pet);
  $('vfTitle').textContent = 'ตรวจสอบบัตรของ ' + state.pet.name;
  $('vfState').className = isLocked ? 'wait' : 'no';
  $('vfState').textContent = isLocked
    ? 'รอตรวจสอบ · ส่งเมื่อ ' + shortDate(state.pet.verify.at)
    : status === 'changed'
      ? 'ยังไม่ผ่าน verify · ข้อมูลเปลี่ยน ต้องส่งคำขอใหม่'
      : 'ยังไม่ผ่าน verify';
  $('vfData').replaceChildren(
    ...data.map(([k, v]) => {
      const li = el('li', '', v ? '' : 'bad');
      li.append(el('b', v ? '✓' : '✗'), el('span', k + ': ' + (v || 'ยังไม่ได้ใส่')));
      return li;
    }),
  );
  $('vfDocs').replaceChildren(
    ...list.map((d) => {
      const li = el('li'),
        pdf = d.data.startsWith('data:application/pdf');
      if (!pdf) {
        const i = el('img');
        i.src = d.data;
        i.alt = '';
        li.append(i);
      }
      li.append(el('span', d.name, 'name'));
      if (!pdf)
        li.append(
          button('ดู', () => {
            $('docImg').src = d.data;
            $('docImg').alt = d.name;
            $('docBox').showModal();
          }),
        );
      if (!isLocked)
        li.append(
          button('ลบ', () =>
            askConfirm('ลบเอกสาร', 'ต้องการลบ “' + d.name + '” ใช่ไหม', 'ลบ', '', () => {
              const i = list.indexOf(d);
              if (i < 0) return;
              list.splice(i, 1);
              if (!saveDocs()) {
                list.splice(i, 0, d);
                return;
              }
              showVerifyPage();
            }),
          ),
        );
      return li;
    }),
  );
  if (!list.length) $('vfDocs').append(el('li', 'ยังไม่มีเอกสาร'));
  $('vfAdd').hidden = isLocked || list.length >= MAX_DOCS;
  $('vfAgreeRow').hidden = $('vfSend').hidden = isLocked;
  $('vfCancel').hidden = !isLocked;
  vfReady();
}
let docFor = null;
function addDoc(pet, name, data) {
  const list = state.docs[pet.born] || (state.docs[pet.born] = []);
  if (list.length >= MAX_DOCS) return;
  list.push({ name, data, at: Date.now() });
  if (!saveDocs()) {
    list.pop();
    $('vfMsg').textContent = 'พื้นที่เก็บข้อมูลเต็ม ลบรูปหรือเอกสารบางส่วนก่อน';
    return;
  }
  if (pet === state.pet) showVerifyPage();
}

export function initVerify() {
  $('vfAdd').onclick = () => {
    docFor = state.pet;
    $('docFile').value = '';
    $('docFile').click();
  };
  $('docFile').onchange = () => {
    const file = $('docFile').files[0],
      pet = docFor;
    if (!file || !pet) return;
    $('vfMsg').textContent = '';
    const bad = () => {
      $('vfMsg').textContent = 'เปิดไฟล์นี้ไม่ได้ ใช้รูปภาพหรือ PDF';
    };
    if (file.type === 'application/pdf') {
      if (file.size > 1048576) {
        $('vfMsg').textContent = 'ไฟล์ PDF ต้องไม่เกิน 1 MB';
        return;
      }
      const r = new FileReader();
      r.onload = () => addDoc(pet, file.name, r.result);
      r.onerror = bad;
      r.readAsDataURL(file);
      return;
    }
    const url = URL.createObjectURL(file),
      img = new Image();
    img.onerror = () => {
      URL.revokeObjectURL(url);
      bad();
    };
    img.onload = () => {
      const k = Math.min(1, 1200 / Math.max(img.naturalWidth, img.naturalHeight)),
        c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * k));
      c.height = Math.max(1, Math.round(img.naturalHeight * k));
      const g = c.getContext('2d');
      g.fillStyle = '#fff';
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      addDoc(pet, file.name, c.toDataURL('image/jpeg', 0.75));
    };
    img.src = url;
  };
  $('vfAgree').onchange = vfReady;
  $('vfEdit').onclick = () => {
    location.hash = 'info';
  };
  $('vfSend').onclick = () => {
    if ($('vfSend').disabled || !authed()) return;
    const before = state.pet.verify;
    state.pet.verify = { state: 'pending', sig: vsig(state.pet), at: Date.now() };
    if (!savePets()) {
      state.pet.verify = before;
      $('vfMsg').textContent = STORAGE_ERROR;
      return;
    }
    $('vfMsg').textContent = '';
    showVerifyPage();
    scrollTo(0, 0);
  };
  $('vfCancel').onclick = () =>
    askConfirm('ยกเลิกคำขอ', 'ยกเลิกคำขอตรวจสอบนี้ใช่ไหม เอกสารยังอยู่ และส่งใหม่ได้', 'ยกเลิกคำขอ', '', () => {
      delete state.pet.verify;
      savePets();
      showVerifyPage();
    });
  $('docClose').onclick = closeDoc;
  $('back7').onclick = () => {
    location.hash = '';
  };
}
