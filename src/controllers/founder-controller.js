import { founderService } from "../services/index.js";

export async function createFounder(req, res) {
  try {
    const founder = await founderService.createFounder(req.body, req.file);
    return res.status(201).json({
      success: true,
      message: "Founder created successfully",
      data: founder,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function getAdminFounders(req, res) {
  try {
    const result = await founderService.getAdminFounders(req.query);
    return res.status(200).json({
      success: true,
      message: "Founders fetched successfully",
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

export async function getAdminFounderById(req, res) {
  try {
    const founder = await founderService.getAdminFounderById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Founder fetched successfully",
      data: founder,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function updateFounder(req, res) {
  try {
    const founder = await founderService.updateFounder(
      req.params.id,
      req.body,
      req.file
    );
    return res.status(200).json({
      success: true,
      message: "Founder updated successfully",
      data: founder,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function deleteFounder(req, res) {
  try {
    const result = await founderService.deleteFounder(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Founder deleted successfully",
      data: result,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function getPublicFounders(req, res) {
  try {
    const result = await founderService.getPublicFounders(req.query);
    return res.status(200).json({
      success: true,
      message: "Founders fetched successfully",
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

export async function getPublicFounderById(req, res) {
  try {
    const founder = await founderService.getPublicFounderById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Founder fetched successfully",
      data: founder,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export const founderController = {
  createFounder,
  getAdminFounders,
  getAdminFounderById,
  updateFounder,
  deleteFounder,
  getPublicFounders,
  getPublicFounderById,
};