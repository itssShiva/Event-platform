import express from 'express';
import { verifyToken } from '../middlewares/auth.middleware.js';
import { uploadImage } from '../controllers/upload.controller.js';

const router = express.Router();

router.use(verifyToken);

router.post('/image', uploadImage);

export default router;
