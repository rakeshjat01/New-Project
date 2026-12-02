import { bannerService } from "../services/index.js";

export async function createBanner(req, res) {
  try {
    const banner = await bannerService.createBanner(req.body);
    return res.status(201).json({
      success: true,
      message: "Banner created successfully",
      data: banner,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function getAdminBanners(req, res) {
  try {
    const result = await bannerService.getAdminBanners(req.query);
    return res.status(200).json({
      success: true,
      message: "Banners fetched successfully",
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

export async function getAdminBannerById(req, res) {
  try {
    const banner = await bannerService.getAdminBannerById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Banner fetched successfully",
      data: banner,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function updateBanner(req, res) {
  try {
    const banner = await bannerService.updateBanner(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Banner updated successfully",
      data: banner,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function deleteBanner(req, res) {
  try {
    const result = await bannerService.deleteBanner(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Banner deleted successfully",
      data: result,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function getPublicBanners(req, res) {
  try {
    const result = await bannerService.getPublicBanners(req.query);
    return res.status(200).json({
      success: true,
      message: "Banners fetched successfully",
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

export const bannerController = {
  createBanner,
  getAdminBanners,
  getAdminBannerById,
  updateBanner,
  deleteBanner,
  getPublicBanners,
};