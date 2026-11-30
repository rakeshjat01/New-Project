import { ResponseUtil } from '../utils/index.js';

export const validateItem = (req, res, next) => {
  const { title } = req.body;
  if (!title || typeof title !== 'string' || !title.trim()) {
    return ResponseUtil.sendResponse(res, 400, false, 'Valid title is required');
  }
  next();
};