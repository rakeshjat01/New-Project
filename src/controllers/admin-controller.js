import { AdminService } from '../services/index.js';

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await AdminService.login({ email, password });

    return res.status(200).json({
      success: true,
      message: 'Admin login successful',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}