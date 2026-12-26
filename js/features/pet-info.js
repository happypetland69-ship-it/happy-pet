// ฟอร์มข้อมูลสัตว์เลี้ยง
import { $ } from '../core/dom.js';
import { savePets, state } from '../core/state.js';
import { FIELDS, STORAGE_ERROR } from '../data/constants.js';
import { resetDel } from './delete-pet.js';

const NEED = [
  ['p_name', 'กรุณากรอกชื่อ'],
  ['p_type', 'กรุณาเลือกชนิด'],
  ['p_sex', 'กรุณาเลือกเพศ'],
];
export const clearErr = () => {
  for (const [id] of NEED) {
    $(id).removeAttribute('aria-invalid');
    $(id + '_err').textContent = '';
  }
};

export function initPetInfo() {
  for (const [id] of NEED)
    $(id).addEventListener('input', () => {
      $(id).removeAttribute('aria-invalid');
      $(id + '_err').textContent = '';
    });
  $('saveInfo').onclick = () => {
    let first = null;
    for (const [id, msg] of NEED) {
      const node = $(id),
        bad = !node.value.trim();
      node.setAttribute('aria-invalid', bad);
      $(id + '_err').textContent = bad ? msg : '';
      if (bad && !first) first = node;
    }
    if (first) {
      $('saved').textContent = '';
      first.focus();
      return;
    }
    const name = $('p_name').value.trim();
    if (!$('p_weight').checkValidity()) {
      $('saved').textContent = 'น้ำหนักต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป';
      return;
    }
    state.pet.name = name;
    resetDel();
    for (const f of FIELDS) state.pet.profile[f] = $('p_' + f).value;
    $('saved').textContent = savePets() ? 'บันทึกแล้ว' : STORAGE_ERROR;
  };
}
