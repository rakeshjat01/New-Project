import { BlogService } from "../services/index.js";

export async function createBlog(req, res, next) {
  try {
    const blog = await BlogService.createBlog(req.body);

    return res.status(201).json({
      success: true,
      message: "Blog created successfully",
      data: blog,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAllBlogs(req, res, next) {
  try {
    const result = await BlogService.getAllBlogs({
      status: req.query.status,
      search: req.query.search,
      startDate: req.query.startDate || req.query.fromDate,
      endDate: req.query.endDate || req.query.toDate,
      page: req.query.page,
      limit: req.query.limit,
    });

    return res.status(200).json({
      success: true,
      message: "Blogs fetched successfully",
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

export async function getBlogById(req, res, next) {
  try {
    const blog = await BlogService.getBlogById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Blog fetched successfully",
      data: blog,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateBlog(req, res, next) {
  try {
    const blog = await BlogService.updateBlog(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      data: blog,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteBlog(req, res, next) {
  try {
    const deleted = await BlogService.deleteBlog(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Blog deleted successfully",
      data: deleted,
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicBlogs(req, res, next) {
  try {
    const result = await BlogService.getPublicBlogs({
      search: req.query.search,
      page: req.query.page,
      limit: req.query.limit,
    });

    return res.status(200).json({
      success: true,
      message: "Blogs fetched successfully",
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

export async function getPublicBlog(req, res, next) {
  try {
    const blog = await BlogService.getPublicBlog(req.params.idOrSlug);

    return res.status(200).json({
      success: true,
      message: "Blog fetched successfully",
      data: blog,
    });
  } catch (err) {
    next(err);
  }
}

export const blogController = {
  createBlog,
  getAllBlogs,
  getBlogById,
  updateBlog,
  deleteBlog,
  getPublicBlogs,
  getPublicBlog,
};