// อ่าน/เขียน localStorage

export const read = (k) => {
  try {
    return JSON.parse(localStorage.getItem(k));
  } catch (e) {
    return null;
  }
};

// คืน false เมื่อพื้นที่เต็มหรือเบราว์เซอร์ไม่อนุญาต
export const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    return false;
  }
};
