// สถานะของแอปที่ใช้ร่วมกัน และการบันทึกลงเครื่อง
import {
  COLORS,
  DOCS_KEY,
  GALLERY_KEY,
  LEGACY_KEYS,
  PETS_KEY,
  SEEN_KEY,
  THEME_KEY,
  USER_KEY,
} from '../data/constants.js';
import { newPet } from '../data/pet.js';
import { read, write } from './storage.js';

export const emptyUser = () => ({ name: '', phone: '', email: '', photo: '', consent: null });

export const state = {
  pets: [],
  cur: 0,
  adding: false,
  user: emptyUser(),
  gallery: {},
  docs: {},
  seen: [],
  mode: 'light',
  loginWhy: '',
  get pet() {
    return this.pets[this.cur];
  },
};

export const savePets = () => write(PETS_KEY, { pets: state.pets, cur: state.cur });
export const saveGallery = () => write(GALLERY_KEY, state.gallery);
export const saveDocs = () => write(DOCS_KEY, state.docs);
export const shotsOf = (pet) => state.gallery[pet.born] || [];
export const docsOf = (pet) => state.docs[pet.born] || [];

// ย้ายข้อมูลจากเวอร์ชันที่มีสัตว์เลี้ยงตัวเดียว
function migrateSinglePet() {
  const [petKey, profileKey, vaccinesKey] = LEGACY_KEYS;
  const old = read(petKey) || {};
  const pet = newPet(old.name || 'โมจิ');
  for (const key of ['born', 'last', 'food', 'fun'])
    if (typeof old[key] === 'number') pet[key] = old[key];
  pet.profile = read(profileKey) || {};
  const vaccines = read(vaccinesKey);
  if (Array.isArray(vaccines)) pet.vacs = vaccines;
  else if (pet.profile.vaccine) pet.vacs = [{ name: 'ไม่ระบุชื่อ', date: pet.profile.vaccine }];
  return [pet];
}

export function loadState() {
  const stored = read(PETS_KEY);
  if (stored && Array.isArray(stored.pets) && stored.pets.length) {
    state.pets = stored.pets;
    state.cur = Math.min(Math.max(0, stored.cur | 0), state.pets.length - 1);
  } else {
    state.pets = migrateSinglePet();
  }
  state.pets.forEach((pet, i) => (pet.fur = pet.fur || COLORS[i % COLORS.length]));

  state.user = { ...emptyUser(), ...read(USER_KEY) };
  state.gallery = read(GALLERY_KEY) || {};
  state.docs = read(DOCS_KEY) || {};
  const seen = read(SEEN_KEY);
  state.seen = Array.isArray(seen) ? seen : [];
  try {
    if (localStorage.getItem(THEME_KEY) === 'dark') state.mode = 'dark';
  } catch (e) {}

  // รูปที่ใส่ไว้ก่อนมีแกลเลอรี่
  for (const pet of state.pets) {
    if (pet.photo && !state.gallery[pet.born]) {
      state.gallery[pet.born] = [{ src: pet.photo, at: null }];
      saveGallery();
    }
  }
}
