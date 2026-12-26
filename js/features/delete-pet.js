// ลบสัตว์เลี้ยง
import { $ } from '../core/dom.js';
import { saveDocs, saveGallery, savePets, state } from '../core/state.js';
import { select } from './home.js';

// ลบสัตว์เลี้ยง: ต้องพิมพ์ชื่อให้ตรง และเหลืออย่างน้อย 1 ตัว
export const resetDel = () => {
  if ($('delBox').open) $('delBox').close();
  $('delName').value = '';
  $('delYes').disabled = true;
};

export function initDeletePet() {
  $('delBtn').onclick = () => {
    const only = state.pets.length < 2;
    resetDel();
    $('delAsk').textContent = only
      ? 'ต้องมีสัตว์เลี้ยงอย่างน้อย 1 ตัว เพิ่มตัวใหม่ก่อนจึงจะลบตัวนี้ได้'
      : 'พิมพ์ “' + state.pet.name + '” เพื่อยืนยันการลบ ข้อมูลและประวัติวัคซีนจะหายถาวร';
    $('delName').hidden = $('delYes').hidden = only;
    $('delNo').textContent = only ? 'ปิด' : 'ยกเลิก';
    $('delBox').showModal();
  };
  $('delName').oninput = () => {
    $('delYes').disabled = $('delName').value.trim() !== state.pet.name;
  };
  $('delNo').onclick = resetDel;
  $('delYes').onclick = () => {
    if (state.pets.length < 2 || $('delName').value.trim() !== state.pet.name) return;
    delete state.gallery[state.pet.born];
    saveGallery();
    delete state.docs[state.pet.born];
    saveDocs();
    state.pets.splice(state.cur, 1);
    state.cur = Math.min(state.cur, state.pets.length - 1);
    savePets();
    resetDel();
    select(state.cur, 0);
    savePets();
  };
}
