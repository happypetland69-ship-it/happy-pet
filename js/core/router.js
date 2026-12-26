// สลับหน้าตาม location.hash
import { closeConfirm } from '../components/confirm-dialog.js';
import { closeCrop } from '../components/crop-dialog.js';
import { $ } from './dom.js';
import { authed, readAccount } from './session.js';
import { state } from './state.js';
import { FIELDS } from '../data/constants.js';
import { maybeAlert, updateBell } from '../features/alerts.js';
import { showAuth } from '../features/auth.js';
import { resetDel } from '../features/delete-pet.js';
import { closeCam, closePhoto, showGallery } from '../features/gallery.js';
import { closePet } from '../features/id-card.js';
import { clearErr } from '../features/pet-info.js';
import { closeData, showMe, showProfile } from '../features/profile.js';
import { closeVac, closeVdel, showList } from '../features/vaccines.js';
import { closeDoc, showVerifyPage } from '../features/verify.js';

export function route() {
  if ($('alertBox').open) $('alertBox').close();
  closeVdel();
  closeConfirm();
  closePet();
  closeDoc();
  $('vfMsg').textContent = '';
  closeCam();
  closeCrop();
  closePhoto();
  $('gMsg').textContent = '';
  resetDel();
  closeVac();
  $('vsaved').textContent = '';
  const on = authed();
  if (!on && (location.hash === '#profile' || location.hash === '#verify')) {
    location.hash = 'login';
    return;
  }
  if (on && location.hash === '#login') {
    location.hash = '';
    return;
  }
  const login = location.hash === '#login',
    wasHidden = $('auth').hidden;
  $('auth').hidden = !login;
  $('sign').textContent = on ? 'ออกจากระบบ' : 'เข้าสู่ระบบ';
  $('sign').classList.toggle('out', on);
  showMe();
  closeData();
  if (login) {
    if ($('pay').open) $('pay').close();
    for (const id of ['home', 'info', 'vaccine', 'profile', 'gallery', 'verify'])
      $(id).hidden = true;
    // ล้างฟอร์มเฉพาะตอนเพิ่งเข้าหน้านี้ หรือสลับระหว่างสมัครกับเข้าสู่ระบบ
    if (wasHidden || $('authForm').dataset.mode !== (readAccount() ? 'login' : 'signup')) {
      showAuth();
      scrollTo(0, 0);
    }
    return;
  }
  const info = location.hash === '#info',
    vac = location.hash === '#vaccine',
    prof = location.hash === '#profile',
    gal = location.hash === '#gallery',
    ver = location.hash === '#verify';
  $('home').hidden = info || vac || prof || gal || ver;
  $('verify').hidden = !ver;
  $('gallery').hidden = !gal;
  $('info').hidden = !info;
  $('vaccine').hidden = !vac;
  $('profile').hidden = !prof;
  if (info) {
    resetDel();
    $('infoTitle').textContent = 'ข้อมูลของ ' + state.pet.name;
    $('p_name').value = state.pet.name;
    for (const f of FIELDS) $('p_' + f).value = state.pet.profile[f] || '';
    clearErr();
    $('saved').textContent = '';
  } else if (vac) {
    $('vacTitle').textContent = 'วัคซีนของ ' + state.pet.name;
    for (const f of ['name', 'date', 'next', 'weight', 'lot', 'clinic']) $('v_' + f).value = '';
    $('vmsg').textContent = '';
    showList();
  } else if (ver) {
    $('vfAgree').checked = false;
    showVerifyPage();
  } else if (gal) {
    showGallery();
  } else if (prof) {
    showProfile();
  } else {
    $('name').value = state.pet.name;
    queueMicrotask(() => {
      updateBell();
      maybeAlert();
    });
  }
  scrollTo(0, 0);
}
