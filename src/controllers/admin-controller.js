import { AdminService } from "../services/index.js";

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await AdminService.login({ email, password });

    return res.status(200).json({
      success: true,
      message: "Admin login successful",
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAllUsers(req, res, next) {
  try {
    const result = await AdminService.getAllUsers({
      search: req.query.search,
      startDate: req.query.startDate || req.query.fromDate,
      endDate: req.query.endDate || req.query.toDate,
      page: req.query.page,
      limit: req.query.limit,
    });

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
      data: result.items,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAllLeads(req, res, next) {
  try {
    const result = await AdminService.getAllLeads({
      status: req.query.status,
      search: req.query.search,
      startDate: req.query.startDate || req.query.fromDate,
      endDate: req.query.endDate || req.query.toDate,
      page: req.query.page,
      limit: req.query.limit,
    });

    return res.status(200).json({
      success: true,
      message: "Leads fetched successfully",
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
      data: result.items,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateLeadStatus(req, res, next) {
  try {
    const updatedLead = await AdminService.updateLeadStatus(req.params.id, {
      status: req.body.status,
    });

    return res.status(200).json({
      success: true,
      message: 'Lead status updated successfully',
      data: updatedLead,
    });
  } catch (err) {
    next(err);
  }
}