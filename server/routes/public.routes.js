import express from 'express';
import {
    getPublicEvent,
    registerForEvent,
    getRegistrationByCode,
} from '../controllers/public.controller.js';

const router = express.Router();

// No login required for any of these
router.get('/events/:slug', getPublicEvent);
router.post('/events/:slug/register', registerForEvent);
router.get('/registrations/:code', getRegistrationByCode);

export default router;