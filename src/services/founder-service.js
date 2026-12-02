import { founderRepository } from "../repositories/index.js";
import { uploadService } from "./upload-service.js";

function parseFounderId(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    const err = new Error("Invalid founder id");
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

export async function createFounder(payload = {}, file = null) {
  const cleanName = payload.name ? String(payload.name).trim() : "";
  if (!cleanName) {
    const err = new Error("Founder name is required");
    err.statusCode = 400;
    throw err;
  }

  let avatarUrl = payload.avatarUrl ? String(payload.avatarUrl).trim() : null;
  let avatarPublicId = null;

  if (file) {
    const uploaded = await uploadService.uploadImageBuffer(
      file.buffer,
      "project2/founders"
    );
    avatarUrl = uploaded.url;
    avatarPublicId = uploaded.publicId;
  }

  const sortOrder =
    payload.sortOrder !== undefined && payload.sortOrder !== ""
      ? Number(payload.sortOrder) || 0
      : 0;

  return founderRepository.createFounder({
    name: cleanName,
    role: payload.role !== undefined ? (String(payload.role).trim() || null) : null,
    vision:
      payload.vision !== undefined ? (String(payload.vision).trim() || null) : null,
    bio: payload.bio !== undefined ? (String(payload.bio).trim() || null) : null,
    avatarUrl,
    avatarPublicId,
    sortOrder,
    isActive: parseBooleanFlag(payload.isActive, true),
  });
}

export async function getAdminFounders(query = {}) {
  return founderRepository.findAllFounders({
    page: query.page,
    limit: query.limit,
    search: query.search,
    onlyActive: false,
  });
}

export async function getAdminFounderById(id) {
  const founderId = parseFounderId(id);
  const founder = await founderRepository.findFounderById(founderId, {
    onlyActive: false,
  });
  if (!founder) {
    const err = new Error("Founder not found");
    err.statusCode = 404;
    throw err;
  }
  return founder;
}

export async function updateFounder(id, payload = {}, file = null) {
  const founderId = parseFounderId(id);

  const existing = await founderRepository.findFounderById(founderId, {
    onlyActive: false,
  });
  if (!existing) {
    const err = new Error("Founder not found");
    err.statusCode = 404;
    throw err;
  }

  const updateData = {};

  if (payload.name !== undefined) {
    const cleanName = String(payload.name).trim();
    if (!cleanName) {
      const err = new Error("Founder name cannot be empty");
      err.statusCode = 400;
      throw err;
    }
    updateData.name = cleanName;
  }

  if (payload.role !== undefined) {
    updateData.role = String(payload.role).trim() || null;
  }

  if (payload.vision !== undefined) {
    updateData.vision = String(payload.vision).trim() || null;
  }

  if (payload.bio !== undefined) {
    updateData.bio = String(payload.bio).trim() || null;
  }

  if (payload.sortOrder !== undefined && payload.sortOrder !== "") {
    updateData.sortOrder = Number(payload.sortOrder) || 0;
  }

  if (payload.isActive !== undefined) {
    updateData.isActive = parseBooleanFlag(payload.isActive, existing.isActive);
  }

  let oldPublicIdToDelete = null;

  if (file) {
    const uploaded = await uploadService.uploadImageBuffer(
      file.buffer,
      "project2/founders"
    );
    updateData.avatarUrl = uploaded.url;
    updateData.avatarPublicId = uploaded.publicId;
    oldPublicIdToDelete = existing.avatarPublicId;
  } else if (payload.avatarUrl !== undefined) {
    updateData.avatarUrl = String(payload.avatarUrl).trim() || null;
  }

  if (Object.keys(updateData).length === 0) {
    const err = new Error("No valid fields provided to update");
    err.statusCode = 400;
    throw err;
  }

  const updated = await founderRepository.updateFounderById(
    founderId,
    updateData
  );

  if (oldPublicIdToDelete) {
    await uploadService.deleteImage(oldPublicIdToDelete);
  }

  return updated;
}

export async function deleteFounder(id) {
  const founderId = parseFounderId(id);

  const existing = await founderRepository.findFounderById(founderId, {
    onlyActive: false,
  });
  if (!existing) {
    const err = new Error("Founder not found");
    err.statusCode = 404;
    throw err;
  }

  await founderRepository.deleteFounderById(founderId);

  if (existing.avatarPublicId) {
    await uploadService.deleteImage(existing.avatarPublicId);
  }

  return { id: founderId };
}

// Public website methods (only active founders)
export async function getPublicFounders(query = {}) {
  return founderRepository.findAllFounders({
    page: query.page,
    limit: query.limit,
    search: query.search,
    onlyActive: true,
  });
}

export async function getPublicFounderById(id) {
  const founderId = parseFounderId(id);
  const founder = await founderRepository.findFounderById(founderId, {
    onlyActive: true,
  });
  if (!founder) {
    const err = new Error("Founder not found");
    err.statusCode = 404;
    throw err;
  }
  return founder;
}

export const founderService = {
  createFounder,
  getAdminFounders,
  getAdminFounderById,
  updateFounder,
  deleteFounder,
  getPublicFounders,
  getPublicFounderById,
};