import * as AuthMiddleware from './auth-middleware.js';
import * as ErrorMiddleware from './error-handler.js';
import * as ValidateItemMiddleware from './validateItem.js';
import { uploadSingleImage } from "./upload-middleware.js";
import { isAdmin } from "./admin-middleware.js";
export { uploadSingleImage } from "./upload-middleware.js";

export const verifyJwt = AuthMiddleware.verifyJwt;
export const errorHandler = ErrorMiddleware.errorHandler;
export const validateItem = ValidateItemMiddleware.validateItem;

export { AuthMiddleware, ErrorMiddleware, ValidateItemMiddleware,isAdmin };