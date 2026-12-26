// ตรวจข้อมูลที่กรอก

export const phoneError = (v) => {
  if (!v) return 'กรุณากรอกเบอร์โทร';
  const n = v.replace(/\D/g, '').length;
  return !/^[\d+\-\s()]+$/.test(v) || n < 9 || n > 15 ? 'เบอร์โทรไม่ถูกต้อง' : '';
};
