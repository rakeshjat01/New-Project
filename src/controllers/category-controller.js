import { categoryService } from "../services/index.js";

export async function createCategory(req, res) {
  try {
    const category = await categoryService.createCategory(req.body);
    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function getPublicCategories(req, res) {
  try {
    const result = await categoryService.getPublicCategories(req.query);
    return res.status(200).json({
      success: true,
      message: "Categories fetched successfully",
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

export async function getPublicCategoryById(req, res) {
  try {
    const category = await categoryService.getPublicCategoryById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Category fetched successfully",
      data: category,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function getAdminCategories(req, res) {
  try {
    const result = await categoryService.getAdminCategories(req.query);
    return res.status(200).json({
      success: true,
      message: "Categories fetched successfully",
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

export async function getAdminCategoryById(req, res) {
  try {
    const category = await categoryService.getAdminCategoryById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Category fetched successfully",
      data: category,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function updateCategory(req, res) {
  try {
    const category = await categoryService.updateCategory(
      req.params.id,
      req.body
    );
    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function deleteCategory(req, res) {
  try {
    const result = await categoryService.deleteCategory(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
      data: result,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export const categoryController = {
  createCategory,
  getPublicCategories,
  getPublicCategoryById,
  getAdminCategories,
  getAdminCategoryById,
  updateCategory,
  deleteCategory,
};