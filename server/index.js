import express from 'express';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './config/database.js';
import organizationRoutes from './routes/organization.routes.js';
import eventRoutes from './routes/event.routes.js';
import publicRoutes from './routes/public.routes.js';
import uploadRoutes from './routes/upload.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load src/.env
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();


app.use(
    cors({
        origin: ['http://localhost:5173', 'https://event-platform-cd2o.vercel.app'],
        credentials: true,
    })
);

app.use(express.json({ limit: '8mb' }));
app.use(cookieParser());

app.get('/', (req, res) => {
    res.send('Event Platform API is running...');
});

app.use('/api/organizations', organizationRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/uploads', uploadRoutes);
// Unknown API routes
app.use('/api', (req, res) => {
    res.status(404).json({ message: 'API route not found' });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});