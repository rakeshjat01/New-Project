import { prisma } from "../config/prisma.js";
import { faqRepository } from "../repositories/index.js";

function parseId(id, label = "faq id") {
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

export async function createFaq(payload = {}) {
  const question = payload.question ? String(payload.question).trim() : "";
  const answer = payload.answer ? String(payload.answer).trim() : "";

  if (!question) {
    const err = new Error("Question is required");
    err.statusCode = 400;
    throw err;
  }

  if (!answer) {
    const err = new Error("Answer is required");
    err.statusCode = 400;
    throw err;
  }

  const sortOrder =
    payload.sortOrder !== undefined && payload.sortOrder !== ""
      ? Number(payload.sortOrder)
      : 0;

  if (!Number.isInteger(sortOrder)) {
    const err = new Error("sortOrder must be an integer");
    err.statusCode = 400;
    throw err;
  }

  const categoryId = await resolveCategoryId(payload.categoryId, {
    allowNull: true,
  });

  return faqRepository.createFaq({
    question,
    answer,
    categoryId,
    sortOrder,
    isActive: parseBooleanFlag(payload.isActive, true),
  });
}

export async function getAdminFaqs(query = {}) {
  return faqRepository.findAllFaqs({
    page: query.page,
    limit: query.limit,
    search: query.search,
    categoryId: query.categoryId,
    onlyActive: false,
  });
}

export async function getAdminFaqById(id) {
  const faqId = parseId(id);
  const faq = await faqRepository.findFaqById(faqId, { onlyActive: false });
  if (!faq) {
    const err = new Error("FAQ not found");
    err.statusCode = 404;
    throw err;
  }
  return faq;
}

export async function updateFaq(id, payload = {}) {
  const faqId = parseId(id);
  const existing = await faqRepository.findFaqById(faqId, { onlyActive: false });
  if (!existing) {
    const err = new Error("FAQ not found");
    err.statusCode = 404;
    throw err;
  }

  const updateData = {};

  if (payload.question !== undefined) {
    const cleanQ = String(payload.question).trim();
    if (!cleanQ) {
      const err = new Error("Question cannot be empty");
      err.statusCode = 400;
      throw err;
    }
    updateData.question = cleanQ;
  }

  if (payload.answer !== undefined) {
    const cleanA = String(payload.answer).trim();
    if (!cleanA) {
      const err = new Error("Answer cannot be empty");
      err.statusCode = 400;
      throw err;
    }
    updateData.answer = cleanA;
  }

  if (payload.categoryId !== undefined) {
    updateData.categoryId = await resolveCategoryId(payload.categoryId, {
      allowNull: true,
    });
  }

  if (payload.sortOrder !== undefined && payload.sortOrder !== "") {
    const order = Number(payload.sortOrder);
    if (!Number.isInteger(order)) {
      const err = new Error("sortOrder must be an integer");
      err.statusCode = 400;
      throw err;
    }
    updateData.sortOrder = order;
  }

  if (payload.isActive !== undefined) {
    updateData.isActive = parseBooleanFlag(payload.isActive, existing.isActive);
  }

  if (Object.keys(updateData).length === 0) {
    const err = new Error("No valid fields provided to update");
    err.statusCode = 400;
    throw err;
  }

  return faqRepository.updateFaqById(faqId, updateData);
}

export async function deleteFaq(id) {
  const faqId = parseId(id);
  const existing = await faqRepository.findFaqById(faqId, { onlyActive: false });
  if (!existing) {
    const err = new Error("FAQ not found");
    err.statusCode = 404;
    throw err;
  }

  await faqRepository.deleteFaqById(faqId);
  return { id: faqId };
}

export async function getPublicFaqs(query = {}) {
  return faqRepository.findAllFaqs({
    page: query.page,
    limit: query.limit,
    search: query.search,
    categoryId: query.categoryId,
    onlyActive: true,
  });
}

export async function getPublicFaqById(id) {
  const faqId = parseId(id);
  const faq = await faqRepository.findFaqById(faqId, { onlyActive: true });
  if (!faq) {
    const err = new Error("FAQ not found");
    err.statusCode = 404;
    throw err;
  }
  return faq;
}

export const faqService = {
  createFaq,
  getAdminFaqs,
  getAdminFaqById,
  updateFaq,
  deleteFaq,
  getPublicFaqs,
  getPublicFaqById,
};