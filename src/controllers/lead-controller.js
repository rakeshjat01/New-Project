import { leadService } from "../services/index.js";

export const leadController = {
  async createLead(req, res) {
    try {
      const lead = await leadService.createLead(req.body);
      return res.status(201).json({
        success: true,
        message: "Lead submitted successfully",
        data: lead,
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },

  async getAllLeads(req, res) {
    try {
      const leads = await leadService.getAllLeads(req.query.status);
      return res.status(200).json({
        success: true,
        message: "Leads fetched successfully",
        data: leads,
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },

  async getLeadById(req, res) {
    try {
      const lead = await leadService.getLeadById(req.params.id);
      return res.status(200).json({
        success: true,
        message: "Lead fetched successfully",
        data: lead,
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
      const updatedLead = await leadService.updateStatus(
        req.params.id,
        req.body
      );
      return res.status(200).json({
        success: true,
        message: "Lead status updated successfully",
        data: updatedLead,
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },
};
