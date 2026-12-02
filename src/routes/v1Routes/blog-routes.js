import { Router } from 'express';
import { BlogController } from '../../controllers/index.js';

const router = Router();
 

router.get('/', BlogController.getPublicBlogs);
router.get('/:idOrSlug', BlogController.getPublicBlog);

export default router;