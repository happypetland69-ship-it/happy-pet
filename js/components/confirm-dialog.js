// หน้าต่างยืนยันที่ใช้ร่วมกัน
import { $ } from '../core/dom.js';

let confirmFor = null;
export const closeConfirm = () => {
  confirmFor = null;
  if ($('confirmBox').open) $('confirmBox').close();
};
export const askConfirm = (title, text, yes, word, run) => {
  confirmFor = { word, run };
  $('cfTitle').textContent = title;
  $('cfText').textContent = text;
  $('cfYes').textContent = yes;
  $('cfInput').hidden = !word;
  $('cfInput').value = '';
  $('cfYes').disabled = !!word;
  $('confirmBox').showModal();
};

export function initConfirmDialog() {
  $('cfInput').oninput = () => {
    $('cfYes').disabled = !!confirmFor && $('cfInput').value.trim() !== confirmFor.word;
  };
  $('cfNo').onclick = closeConfirm;
  $('confirmBox').addEventListener('cancel', () => {
    confirmFor = null;
  });
  $('cfYes').onclick = () => {
    const c = confirmFor;
    if (!c || (c.word && $('cfInput').value.trim() !== c.word)) return;
    closeConfirm();
    c.run();
  };
}
