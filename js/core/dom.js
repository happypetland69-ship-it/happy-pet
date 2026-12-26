// ตัวช่วย DOM

export const $ = (id) => document.getElementById(id);
export const button = (text, run) => {
  const b = el('button', text);
  b.type = 'button';
  b.onclick = run;
  return b;
};
export const el = (tag, text, cls) => {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};
