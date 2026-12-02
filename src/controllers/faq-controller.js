import { faqService } from "../services/index.js";

export async function createFaq(req, res) {
  try {
    const faq = await faqService.createFaq(req.body);
    return res.status(201).json({
      success: true,
      message: "FAQ created successfully",
      data: faq,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function getAdminFaqs(req, res) {
  try {
    const result = await faqService.getAdminFaqs(req.query);
    return res.status(200).json({
      success: true,
      message: "FAQs fetched successfully",
      data: result.items,
      pagination: result.pagination,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function getAdminFaqById(req, res) {
  try {
    const faq = await faqService.getAdminFaqById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "FAQ fetched successfully",
      data: faq,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function updateFaq(req, res) {
  try {
    const faq = await faqService.updateFaq(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "FAQ updated successfully",
      data: faq,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function deleteFaq(req, res) {
  try {
    const result = await faqService.deleteFaq(req.params.id);
    return res.status(200).json({
      success: true,
      message: "FAQ deleted successfully",
      data: result,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function getPublicFaqs(req, res) {
  try {
    const result = await faqService.getPublicFaqs(req.query);
    return res.status(200).json({
      success: true,
      message: "FAQs fetched successfully",
      data: result.items,
      pagination: result.pagination,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export const faqController = {
  createFaq,
  getAdminFaqs,
  getAdminFaqById,
  updateFaq,
  deleteFaq,
  getPublicFaqs,
};