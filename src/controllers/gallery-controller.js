import { galleryService } from "../services/index.js";

export async function createGalleryItem(req, res) {
  try {
    const item = await galleryService.createGalleryItem(req.body, req.file);
    return res.status(201).json({
      success: true,
      message: "Gallery image uploaded successfully",
      data: item,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function getAdminGalleryItems(req, res) {
  try {
    const result = await galleryService.getAdminGalleryItems(req.query);
    return res.status(200).json({
      success: true,
      message: "Gallery items fetched successfully",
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

export async function getAdminGalleryItemById(req, res) {
  try {
    const item = await galleryService.getAdminGalleryItemById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Gallery item fetched successfully",
      data: item,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function updateGalleryItem(req, res) {
  try {
    const item = await galleryService.updateGalleryItem(
      req.params.id,
      req.body,
      req.file
    );
    return res.status(200).json({
      success: true,
      message: "Gallery item updated successfully",
      data: item,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function deleteGalleryItem(req, res) {
  try {
    const result = await galleryService.deleteGalleryItem(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Gallery item deleted successfully",
      data: result,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function getPublicGalleryItems(req, res) {
  try {
    const result = await galleryService.getPublicGalleryItems(req.query);
    return res.status(200).json({
      success: true,
      message: "Gallery items fetched successfully",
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

export async function getPublicGalleryItemById(req, res) {
  try {
    const item = await galleryService.getPublicGalleryItemById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Gallery item fetched successfully",
      data: item,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export const galleryController = {
  createGalleryItem,
  getAdminGalleryItems,
  getAdminGalleryItemById,
  updateGalleryItem,
  deleteGalleryItem,
  getPublicGalleryItems,
  getPublicGalleryItemById,
};