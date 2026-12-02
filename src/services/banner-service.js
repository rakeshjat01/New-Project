import { bannerRepository } from "../repositories/index.js";

function parseBannerId(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    const err = new Error("Invalid banner id");
    err.statusCode = 400;
    throw err;
  }
  return numericId;
}

function parseBooleanFlag(val, fallback) {
  if (val === undefined) return fallback;
  if (typeof val === "boolean") return val;
  const str = String(val).trim().toLowerCase();
  if (str === "true" || str === "1") return true;
  if (str === "false" || str === "0") return false;
  return fallback;
}

export async function createBanner(payload = {}) {
  const cleanTitle = payload.title ? String(payload.title).trim() : "";
  if (!cleanTitle) {
    const err = new Error("Banner title is required");
    err.statusCode = 400;
    throw err;
  }

  return bannerRepository.createBanner({
    title: cleanTitle,
    subtitle:
      payload.subtitle !== undefined
        ? String(payload.subtitle).trim() || null
        : null,
    badgeText:
      payload.badgeText !== undefined
        ? String(payload.badgeText).trim() || null
        : null,
    ctaText:
      payload.ctaText !== undefined
        ? String(payload.ctaText).trim() || null
        : null,
    ctaLink:
      payload.ctaLink !== undefined
        ? String(payload.ctaLink).trim() || null
        : null,
    isActive: parseBooleanFlag(payload.isActive, true),
  });
}

export async function getAdminBanners(query = {}) {
  return bannerRepository.findAllBanners({
    page: query.page,
    limit: query.limit,
    search: query.search,
    onlyActive: false,
  });
}

export async function getAdminBannerById(id) {
  const bannerId = parseBannerId(id);
  const banner = await bannerRepository.findBannerById(bannerId, {
    onlyActive: false,
  });
  if (!banner) {
    const err = new Error("Banner not found");
    err.statusCode = 404;
    throw err;
  }
  return banner;
}

export async function updateBanner(id, payload = {}) {
  const bannerId = parseBannerId(id);

  const existing = await bannerRepository.findBannerById(bannerId, {
    onlyActive: false,
  });
  if (!existing) {
    const err = new Error("Banner not found");
    err.statusCode = 404;
    throw err;
  }

  const updateData = {};

  if (payload.title !== undefined) {
    const cleanTitle = String(payload.title).trim();
    if (!cleanTitle) {
      const err = new Error("Banner title cannot be empty");
      err.statusCode = 400;
      throw err;
    }
    updateData.title = cleanTitle;
  }

  if (payload.subtitle !== undefined) {
    updateData.subtitle = String(payload.subtitle).trim() || null;
  }

  if (payload.badgeText !== undefined) {
    updateData.badgeText = String(payload.badgeText).trim() || null;
  }

  if (payload.ctaText !== undefined) {
    updateData.ctaText = String(payload.ctaText).trim() || null;
  }

  if (payload.ctaLink !== undefined) {
    updateData.ctaLink = String(payload.ctaLink).trim() || null;
  }

  if (payload.isActive !== undefined) {
    updateData.isActive = parseBooleanFlag(payload.isActive, existing.isActive);
  }

  if (Object.keys(updateData).length === 0) {
    const err = new Error("No valid fields provided to update");
    err.statusCode = 400;
    throw err;
  }

  return bannerRepository.updateBannerById(bannerId, updateData);
}

export async function deleteBanner(id) {
  const bannerId = parseBannerId(id);

  const existing = await bannerRepository.findBannerById(bannerId, {
    onlyActive: false,
  });
  if (!existing) {
    const err = new Error("Banner not found");
    err.statusCode = 404;
    throw err;
  }

  await bannerRepository.deleteBannerById(bannerId);
  return { id: bannerId };
}

export async function getPublicBanners(query = {}) {
  return bannerRepository.findAllBanners({
    page: query.page,
    limit: query.limit,
    search: query.search,
    onlyActive: true,
  });
}

export const bannerService = {
  createBanner,
  getAdminBanners,
  getAdminBannerById,
  updateBanner,
  deleteBanner,
  getPublicBanners,
};