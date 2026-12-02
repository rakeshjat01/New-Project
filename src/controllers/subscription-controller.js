import { subscriptionService } from "../services/index.js";

export async function getUserSubscriptions(req, res) {
  try {
    const authUserId = req.user?.userId ?? req.user?.id;
    const result = await subscriptionService.getUserSubscriptions(
      authUserId,
      req.query
    );
    return res.status(200).json({
      success: true,
      message: "Subscriptions fetched successfully",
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

export async function createAdminSubscription(req, res) {
  try {
    const subscription = await subscriptionService.createAdminSubscription(
      req.body
    );
    return res.status(201).json({
      success: true,
      message: "Subscription created for user successfully",
      data: subscription,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function getAdminSubscriptions(req, res) {
  try {
    const result = await subscriptionService.getAdminSubscriptions(req.query);
    return res.status(200).json({
      success: true,
      message: "Subscriptions fetched successfully",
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

export async function updateAdminSubscriptionStatus(req, res) {
  try {
    const subscription =
      await subscriptionService.updateAdminSubscriptionStatus(
        req.params.id,
        req.body
      );
    return res.status(200).json({
      success: true,
      message: "Subscription updated successfully",
      data: subscription,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export async function deleteAdminSubscription(req, res) {
  try {
    const result = await subscriptionService.deleteAdminSubscription(
      req.params.id
    );
    return res.status(200).json({
      success: true,
      message: "Subscription deleted successfully",
      data: result,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
}

export const subscriptionController = {
  getUserSubscriptions,
  createAdminSubscription,
  getAdminSubscriptions,
  updateAdminSubscriptionStatus,
  deleteAdminSubscription,
};