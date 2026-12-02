import { planService } from "../services/index.js";

export async function createPlan(req, res) {
  try {
    const plan = await planService.createPlan(req.body);
    return res.status(201).json({
      success: true,
      message: "Plan created successfully",
      data: plan,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function getAdminPlans(req, res) {
  try {
    const result = await planService.getAdminPlans(req.query);
    return res.status(200).json({
      success: true,
      message: "Plans fetched successfully",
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

export async function getAdminPlanById(req, res) {
  try {
    const plan = await planService.getAdminPlanById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Plan fetched successfully",
      data: plan,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function updatePlan(req, res) {
  try {
    const plan = await planService.updatePlan(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Plan updated successfully",
      data: plan,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function deletePlan(req, res) {
  try {
    const result = await planService.deletePlan(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Plan deleted successfully",
      data: result,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function getPublicPlans(req, res) {
  try {
    const result = await planService.getPublicPlans(req.query);
    return res.status(200).json({
      success: true,
      message: "Plans fetched successfully",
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

export async function getPublicPlanById(req, res) {
  try {
    const plan = await planService.getPublicPlanById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Plan fetched successfully",
      data: plan,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export const planController = {
  createPlan,
  getAdminPlans,
  getAdminPlanById,
  updatePlan,
  deletePlan,
  getPublicPlans,
  getPublicPlanById,
};