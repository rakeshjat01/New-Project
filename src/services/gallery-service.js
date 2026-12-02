import { v2 as cloudinary } from "cloudinary";
import { prisma } from "../config/prisma.js";
import { galleryRepository } from "../repositories/index.js";

function parseId(id, label = "gallery id") {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    const err = new Error(`Invalid ${label}`);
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

function parseSortOrder(val, fallback = 0) {
  if (val === undefined || val === "") return fallback;
  const num = Number(val);
  if (!Number.isInteger(num)) {
    const err = new Error("sortOrder must be an integer");
    err.statusCode = 400;
    throw err;
  }
  return num;
}

async function resolveCategoryId(rawCategoryId, { allowNull = true } = {}) {
  if (
    rawCategoryId === undefined ||
    rawCategoryId === null ||
    String(rawCategoryId).trim() === "" ||
    String(rawCategoryId).trim().toLowerCase() === "null"
  ) {
    if (allowNull) return null;
    const err = new Error("categoryId is required");
    err.statusCode = 400;
    throw err;
  }

  const catId = Number(rawCategoryId);
  if (!Number.isInteger(catId) || catId <= 0) {
    const err = new Error("Invalid categoryId");
    err.statusCode = 400;
    throw err;
  }

  const category = await prisma.category.findUnique({
    where: { id: catId },
  });

  if (!category) {
    const err = new Error("Category not found for given categoryId");
    err.statusCode = 404;
    throw err;
  }

  return catId;
}

function uploadBufferToCloudinary(buffer, folder = "gallery") {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
}

async function extractImagePayload(file, payload) {
  if (file?.buffer) {
    const uploaded = await uploadBufferToCloudinary(file.buffer, "gallery");
    return {
      imageUrl: uploaded.secure_url,
      publicId: uploaded.public_id || null,
    };
  }

  const fallbackUrl =
    file?.path ||
    file?.secure_url ||
    (payload.imageUrl ? String(payload.imageUrl).trim() : "");

  if (!fallbackUrl) {
    return null;
  }

  return {
    imageUrl: fallbackUrl,
    publicId:
      file?.filename ||
      file?.public_id ||
      (payload.publicId ? String(payload.publicId).trim() : null),
  };
}

export async function createGalleryItem(payload = {}, file = null) {
  const title = payload.title ? String(payload.title).trim() : "";
  if (!title) {
    const err = new Error("Title is required");
    err.statusCode = 400;
    throw err;
  }

  const image = await extractImagePayload(file, payload);
  if (!image?.imageUrl) {
    const err = new Error("Image file is required");
    err.statusCode = 400;
    throw err;
  }

  const categoryId = await resolveCategoryId(payload.categoryId, {
    allowNull: true,
  });

  return galleryRepository.createGalleryItem({
    title,
    description:
      payload.description !== undefined
        ? String(payload.description).trim() || null
        : null,
    categoryId,
    imageUrl: image.imageUrl,
    publicId: image.publicId,
    sortOrder: parseSortOrder(payload.sortOrder, 0),
    isActive: parseBooleanFlag(payload.isActive, true),
  });
}

export async function getAdminGalleryItems(query = {}) {
  return galleryRepository.findAllGalleryItems({
    page: query.page,
    limit: query.limit,
    search: query.search,
    categoryId: query.categoryId,
    onlyActive: false,
  });
}

export async function getAdminGalleryItemById(id) {
  const itemId = parseId(id);
  const item = await galleryRepository.findGalleryItemById(itemId, {
    onlyActive: false,
  });
  if (!item) {
    const err = new Error("Gallery item not found");
    err.statusCode = 404;
    throw err;
  }
  return item;
}

export async function updateGalleryItem(id, payload = {}, file = null) {
  const itemId = parseId(id);
  const existing = await galleryRepository.findGalleryItemById(itemId, {
    onlyActive: false,
  });
  if (!existing) {
    const err = new Error("Gallery item not found");
    err.statusCode = 404;
    throw err;
  }

  const updateData = {};

  if (payload.title !== undefined) {
    const cleanTitle = String(payload.title).trim();
    if (!cleanTitle) {
      const err = new Error("Title cannot be empty");
      err.statusCode = 400;
      throw err;
    }
    updateData.title = cleanTitle;
  }

  if (payload.description !== undefined) {
    updateData.description = String(payload.description).trim() || null;
  }

  if (payload.categoryId !== undefined) {
    updateData.categoryId = await resolveCategoryId(payload.categoryId, {
      allowNull: true,
    });
  }

  if (payload.sortOrder !== undefined) {
    updateData.sortOrder = parseSortOrder(payload.sortOrder, existing.sortOrder);
  }

  if (payload.isActive !== undefined) {
    updateData.isActive = parseBooleanFlag(payload.isActive, existing.isActive);
  }

  const newImage = await extractImagePayload(file, payload);
  if (newImage?.imageUrl) {
    updateData.imageUrl = newImage.imageUrl;
    updateData.publicId = newImage.publicId;
  }

  if (Object.keys(updateData).length === 0) {
    const err = new Error("No valid fields provided to update");
    err.statusCode = 400;
    throw err;
  }

  return galleryRepository.updateGalleryItemById(itemId, updateData);
}

export async function deleteGalleryItem(id) {
  const itemId = parseId(id);
  const existing = await galleryRepository.findGalleryItemById(itemId, {
    onlyActive: false,
  });
  if (!existing) {
    const err = new Error("Gallery item not found");
    err.statusCode = 404;
    throw err;
  }

  await galleryRepository.deleteGalleryItemById(itemId);
  return { id: itemId };
}

export async function getPublicGalleryItems(query = {}) {
  return galleryRepository.findAllGalleryItems({
    page: query.page,
    limit: query.limit,
    search: query.search,
    categoryId: query.categoryId,
    onlyActive: true,
  });
}

export async function getPublicGalleryItemById(id) {
  const itemId = parseId(id);
  const item = await galleryRepository.findGalleryItemById(itemId, {
    onlyActive: true,
  });
  if (!item) {
    const err = new Error("Gallery item not found");
    err.statusCode = 404;
    throw err;
  }
  return item;
}

export const galleryService = {
  createGalleryItem,
  getAdminGalleryItems,
  getAdminGalleryItemById,
  updateGalleryItem,
  deleteGalleryItem,
  getPublicGalleryItems,
  getPublicGalleryItemById,
};