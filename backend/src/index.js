import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { pool } from './config/database.js';
import adminRoutes from './routes/adminRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import videoRoutes from './routes/videoRoutes.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') ?? 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/admin', adminRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/videos', videoRoutes);
app.use((error, _req, res, _next) => { console.error(error); res.status(error.status || 500).json({ error: error.message || 'Something went wrong.' }); });

const port = process.env.PORT || 4000;
pool.query('SELECT 1').then(() => app.listen(port, () => console.log(`EXPLAY API listening on ${port}`))).catch((error) => { console.error('Database connection failed:', error.message); process.exit(1); });
