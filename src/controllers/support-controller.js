import { supportService } from "../services/index.js";

export const supportController = {
  async createTicket(req, res) {
    try {
      const userId = req.user.userId;
      const ticket = await supportService.createTicket(userId, req.body);
      return res.status(201).json({
        success: true,
        message: "Support ticket created successfully",
        data: ticket,
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },

  async getMyTickets(req, res) {
    try {
      const userId = req.user.userId;
      const tickets = await supportService.getMyTickets(userId);
      return res.status(200).json({
        success: true,
        message: "Support tickets fetched successfully",
        data: tickets,
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },

  async getTicketById(req, res) {
    try {
      const userId = req.user.userId;
      const ticket = await supportService.getTicketById(req.params.id, userId);
      return res.status(200).json({
        success: true,
        message: "Support ticket details fetched successfully",
        data: ticket,
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },

  async sendMessage(req, res) {
    try {
      const userId = req.user.userId;
      const msg = await supportService.sendMessage(
        req.params.id,
        userId,
        req.body
      );
      return res.status(201).json({
        success: true,
        message: "Message sent successfully",
        data: msg,
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },

  async updateStatus(req, res) {
    try {
      const userId = req.user.userId;
      const updated = await supportService.updateStatus(
        req.params.id,
        userId,
        req.body
      );
      return res.status(200).json({
        success: true,
        message: "Ticket status updated successfully",
        data: updated,
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },
};