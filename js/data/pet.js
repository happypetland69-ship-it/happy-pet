// โครงสร้างข้อมูลสัตว์เลี้ยง

export const newPet = (name) => ({
  name,
  born: Date.now(),
  last: Date.now(),
  food: 60,
  fun: 70,
  profile: {},
  vacs: [],
});
