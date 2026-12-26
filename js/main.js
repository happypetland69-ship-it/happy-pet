// จุดเริ่มต้นของแอป
import { initConfirmDialog } from './components/confirm-dialog.js';
import { initCropDialog } from './components/crop-dialog.js';
import { $ } from './core/dom.js';
import { route } from './core/router.js';
import { loadState } from './core/state.js';
import { initAccountData } from './features/account-data.js';
import { initAlerts } from './features/alerts.js';
import { initAuth } from './features/auth.js';
import { initDeletePet } from './features/delete-pet.js';
import { initGallery } from './features/gallery.js';
import { initHome, tick } from './features/home.js';
import { initIdCard } from './features/id-card.js';
import { initPetInfo } from './features/pet-info.js';
import { initProfile, showMe } from './features/profile.js';
import { initTheme } from './features/theme.js';
import { initVaccines } from './features/vaccines.js';
import { initVerify } from './features/verify.js';

loadState();
initHome();
initProfile();
initAuth();
initConfirmDialog();
initAccountData();
initCropDialog();
initGallery();
initIdCard();
initVerify();
initAlerts();
initVaccines();
initPetInfo();
initTheme();
initDeletePet();

showMe();
$('back').onclick =
  $('back2').onclick =
  $('back3').onclick =
    () => {
      location.hash = '';
    };
addEventListener('hashchange', route);
route();
tick();
setInterval(tick, 1000);

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
