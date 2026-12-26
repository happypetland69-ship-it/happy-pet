// บัญชีและสถานะเข้าสู่ระบบในเครื่อง
import { read } from './storage.js';
import { ACCOUNT_KEY, SESSION_KEY } from '../data/constants.js';

export const readAccount = () => {
  const a = read(ACCOUNT_KEY);
  return a && a.username && a.hash && a.salt ? a : null;
};
export const authed = () => {
  try {
    return !!readAccount() && localStorage.getItem(SESSION_KEY) === '1';
  } catch (e) {
    return false;
  }
};
