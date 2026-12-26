// หน้าต่างครอปรูป
import { $ } from '../core/dom.js';

// ครอปรูป: ลาก/ซูมให้ตัวสัตว์อยู่กลางกรอบ แล้วเก็บเป็นสี่เหลี่ยมจัตุรัส
let crop = null;
const cropSide = () => Math.min(crop.img.naturalWidth, crop.img.naturalHeight) / crop.z;
const paintCrop = (g, n) => {
  const d = cropSide();
  g.fillStyle = '#fff';
  g.fillRect(0, 0, n, n);
  g.drawImage(crop.img, crop.cx - d / 2, crop.cy - d / 2, d, d, 0, 0, n, n);
};
function drawCrop() {
  if (!crop) return;
  const w = crop.img.naturalWidth,
    keep = (v, max) => Math.min(max, Math.max(0, v));
  crop.cx = keep(crop.cx, w);
  crop.cy = keep(crop.cy, crop.img.naturalHeight);
  $('cropX').value = Math.round((1 - (2 * crop.cx) / w) * 100);
  const g = $('cropCanvas').getContext('2d');
  paintCrop(g, 600);
  // เส้นช่วยจัดกลาง (ไม่ติดไปกับรูปที่บันทึก)
  g.save();
  g.shadowColor = 'rgba(0,0,0,.7)';
  g.shadowBlur = 6;
  g.strokeStyle = g.fillStyle = '#fff';
  g.lineWidth = 4;
  g.setLineDash([16, 12]);
  g.beginPath();
  g.arc(300, 300, 190, 0, 7);
  g.stroke();
  g.beginPath();
  g.arc(300, 300, 7, 0, 7);
  g.fill();
  g.restore();
}
const zoomCrop = (z) => {
  if (!crop) return;
  crop.z = Math.min(4, Math.max(1, z));
  $('cropZoom').value = crop.z;
  drawCrop();
};
const moveCrop = (dx, dy) => {
  if (!crop) return;
  crop.cx += dx;
  crop.cy += dy;
  drawCrop();
};
const centerCrop = () => {
  if (!crop) return;
  crop.cx = crop.img.naturalWidth / 2;
  crop.cy = crop.img.naturalHeight / 2;
  zoomCrop(1);
};
const freeCrop = () => {
  if (crop) {
    URL.revokeObjectURL(crop.url);
    crop = null;
  }
};
export const closeCrop = () => {
  freeCrop();
  if ($('cropBox').open) $('cropBox').close();
};
export function openCrop(file, size, done, fail) {
  const url = URL.createObjectURL(file),
    img = new Image();
  img.onerror = () => {
    URL.revokeObjectURL(url);
    fail();
  };
  img.onload = () => {
    closeCrop();
    crop = { img, url, size, done };
    centerCrop();
    $('cropBox').showModal();
  };
  img.src = url;
}
const fingers = new Map();

export function initCropDialog() {
  $('cropBox').addEventListener('cancel', freeCrop);
  $('cropNo').onclick = closeCrop;
  $('cropReset').onclick = centerCrop;
  $('cropX').oninput = (e) => {
    if (!crop) return;
    crop.cx = (crop.img.naturalWidth * (1 - e.target.value / 100)) / 2;
    drawCrop();
  };
  $('cropZoom').oninput = (e) => zoomCrop(+e.target.value);
  $('cropOk').onclick = () => {
    if (!crop) return;
    const c = document.createElement('canvas'),
      done = crop.done;
    c.width = c.height = crop.size;
    paintCrop(c.getContext('2d'), crop.size);
    closeCrop();
    done(c.toDataURL('image/jpeg', 0.82));
  };
  $('cropCanvas').onpointerdown = (e) => {
    e.target.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
  };
  $('cropCanvas').onpointerup =
    $('cropCanvas').onpointercancel =
    $('cropCanvas').onlostpointercapture =
      (e) => fingers.delete(e.pointerId);
  $('cropCanvas').onpointermove = (e) => {
    const was = fingers.get(e.pointerId);
    if (!was || !crop) return;
    const other = [...fingers].find((x) => x[0] !== e.pointerId)?.[1],
      k = cropSide() / e.target.clientWidth / (other ? 2 : 1);
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    moveCrop((was[0] - e.clientX) * k, (was[1] - e.clientY) * k);
    if (other) {
      const a = Math.hypot(was[0] - other[0], was[1] - other[1]),
        b = Math.hypot(e.clientX - other[0], e.clientY - other[1]);
      if (a > 0) zoomCrop((crop.z * b) / a);
    }
  };
  $('cropCanvas').addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (crop) zoomCrop(crop.z * Math.exp(-e.deltaY * 0.0015));
    },
    { passive: false },
  );
  $('cropCanvas').onkeydown = (e) => {
    if (!crop) return;
    const d = cropSide() * 0.04,
      move = { ArrowLeft: [d, 0], ArrowRight: [-d, 0], ArrowUp: [0, d], ArrowDown: [0, -d] }[e.key];
    if (move) {
      e.preventDefault();
      moveCrop(...move);
    } else if (e.key === '+' || e.key === '=') {
      zoomCrop(crop.z + 0.1);
    } else if (e.key === '-') {
      zoomCrop(crop.z - 0.1);
    }
  };
}
