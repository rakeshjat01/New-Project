import { faqRepository } from "../repositories/index.js";

function parseFaqId(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    const err = new Error("Invalid FAQ id");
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

export async function createFaq(payload = {}) {
  const cleanQuestion = payload.question ? String(payload.question).trim() : "";
  const cleanAnswer = payload.answer ? String(payload.answer).trim() : "";

  if (!cleanQuestion || !cleanAnswer) {
    const err = new Error("Question and answer are required");
    err.statusCode = 400;
    throw err;
  }

  const sortOrder =
    payload.sortOrder !== undefined && payload.sortOrder !== ""
      ? Number(payload.sortOrder) || 0
      : 0;

  return faqRepository.createFaq({
    question: cleanQuestion,
    answer: cleanAnswer,
    category:
      payload.category !== undefined
        ? String(payload.category).trim() || null
        : null,
    sortOrder,
    isActive: parseBooleanFlag(payload.isActive, true),
  });
}

export async function getAdminFaqs(query = {}) {
  return faqRepository.findAllFaqs({
    page: query.page,
    limit: query.limit,
    search: query.search,
    category: query.category,
    onlyActive: false,
  });
}

export async function getAdminFaqById(id) {
  const faqId = parseFaqId(id);
  const faq = await faqRepository.findFaqById(faqId, { onlyActive: false });
  if (!faq) {
    const err = new Error("FAQ not found");
    err.statusCode = 404;
    throw err;
  }
  return faq;
}

export async function updateFaq(id, payload = {}) {
  const faqId = parseFaqId(id);

  const existing = await faqRepository.findFaqById(faqId, { onlyActive: false });
  if (!existing) {
    const err = new Error("FAQ not found");
    err.statusCode = 404;
    throw err;
  }

  const updateData = {};

  if (payload.question !== undefined) {
    const cleanQuestion = String(payload.question).trim();
    if (!cleanQuestion) {
      const err = new Error("Question cannot be empty");
      err.statusCode = 400;
      throw err;
    }
    updateData.question = cleanQuestion;
  }

  if (payload.answer !== undefined) {
    const cleanAnswer = String(payload.answer).trim();
    if (!cleanAnswer) {
      const err = new Error("Answer cannot be empty");
      err.statusCode = 400;
      throw err;
    }
    updateData.answer = cleanAnswer;
  }

  if (payload.category !== undefined) {
    updateData.category = String(payload.category).trim() || null;
  }

  if (payload.sortOrder !== undefined && payload.sortOrder !== "") {
    updateData.sortOrder = Number(payload.sortOrder) || 0;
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
  const faqId = parseFaqId(id);

  const existing = await faqRepository.findFaqById(faqId, { onlyActive: false });
  if (!existing) {
    const err = new Error("FAQ not found");
    err.statusCode = 404;
    throw err;
  }

  await faqRepository.deleteFaqById(faqId);
  return { id: faqId };
}

// Public website method (without token, only active FAQs)
export async function getPublicFaqs(query = {}) {
  return faqRepository.findAllFaqs({
    page: query.page,
    limit: query.limit,
    search: query.search,
    category: query.category,
    onlyActive: true,
  });
}

export const faqService = {
  createFaq,
  getAdminFaqs,
  getAdminFaqById,
  updateFaq,
  deleteFaq,
  getPublicFaqs,
};