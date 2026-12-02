import { prisma } from "../config/prisma.js";

const SINGLETON_ID = 1;

export async function getSetting() {
  return prisma.setting.findUnique({
    where: { id: SINGLETON_ID },
  });
}

export async function createSetting(data) {
  return prisma.setting.create({
    data: {
      id: SINGLETON_ID,
      ...data,
    },
  });
}

export async function updateSetting(data) {
  return prisma.setting.update({
    where: { id: SINGLETON_ID },
    data,
  });
}

export async function deleteSetting() {
  return prisma.setting.delete({
    where: { id: SINGLETON_ID },
  });
}

export const settingRepository = {
  getSetting,
  createSetting,
  updateSetting,
  deleteSetting,
};