import { settingRepository } from "../repositories/index.js";

const SETTING_FIELDS = [
  "contactNumber",
  "email",
  "facebookUrl",
  "instagramUrl",
  "youtubeUrl",
  "address",
  "whatsappUrl",
];

function buildSettingData(payload = {}, { partial = false } = {}) {
  const data = {};

  for (const field of SETTING_FIELDS) {
    if (payload[field] !== undefined) {
      const value = String(payload[field]).trim();
      data[field] = value === "" ? null : value;
    } else if (!partial) {
      data[field] = null;
    }
  }

  return data;
}

export async function createSetting(payload = {}) {
  const existing = await settingRepository.getSetting();
  if (existing) {
    const err = new Error(
      "Settings already exist. Use update endpoint to edit."
    );
    err.statusCode = 409;
    throw err;
  }

  const data = buildSettingData(payload, { partial: false });
  return settingRepository.createSetting(data);
}

export async function updateSetting(payload = {}) {
  const existing = await settingRepository.getSetting();
  if (!existing) {
    const err = new Error("Settings not found. Create settings first.");
    err.statusCode = 404;
    throw err;
  }

  const data = buildSettingData(payload, { partial: true });
  if (Object.keys(data).length === 0) {
    const err = new Error("No valid fields provided to update");
    err.statusCode = 400;
    throw err;
  }

  return settingRepository.updateSetting(data);
}

export async function deleteSetting() {
  const existing = await settingRepository.getSetting();
  if (!existing) {
    const err = new Error("Settings not found");
    err.statusCode = 404;
    throw err;
  }

  await settingRepository.deleteSetting();
  return { id: 1, deleted: true };
}

export async function getAdminSetting() {
  return settingRepository.getSetting();
}

export async function getPublicSetting() {
  return settingRepository.getSetting();
}

export const settingService = {
  createSetting,
  updateSetting,
  deleteSetting,
  getAdminSetting,
  getPublicSetting,
};