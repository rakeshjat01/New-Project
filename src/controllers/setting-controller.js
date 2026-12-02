import { settingService } from "../services/index.js";

export async function createSetting(req, res) {
  try {
    const setting = await settingService.createSetting(req.body);
    return res.status(201).json({
      success: true,
      message: "Settings created successfully",
      data: setting,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function updateSetting(req, res) {
  try {
    const setting = await settingService.updateSetting(req.body);
    return res.status(200).json({
      success: true,
      message: "Settings updated successfully",
      data: setting,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function deleteSetting(req, res) {
  try {
    const result = await settingService.deleteSetting();
    return res.status(200).json({
      success: true,
      message: "Settings deleted successfully",
      data: result,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function getAdminSetting(req, res) {
  try {
    const setting = await settingService.getAdminSetting();
    return res.status(200).json({
      success: true,
      message: "Settings fetched successfully",
      data: setting,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function getPublicSetting(req, res) {
  try {
    const setting = await settingService.getPublicSetting();
    return res.status(200).json({
      success: true,
      message: "Settings fetched successfully",
      data: setting,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export const settingController = {
  createSetting,
  updateSetting,
  deleteSetting,
  getAdminSetting,
  getPublicSetting,
};