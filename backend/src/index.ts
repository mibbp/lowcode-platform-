import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

import defaultRouter from './routes';

app.use('/api', defaultRouter);

// Routes will be added here
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { initScheduler } from './services/schedulerService';

const prisma = new PrismaClient();

const startServer = async () => {
  try {
    // Seed Admin User or forcefully update legacy user password from Phase 1
    const hashed = await bcrypt.hash('admin123', 10);
    const adminExists = await prisma.user.findUnique({ where: { username: 'admin' } });
    if (!adminExists) {
      await prisma.user.create({ data: { username: 'admin', password: hashed, name: 'Admin Administrator' } });
      console.log('🌱 Seeded default admin user: admin / admin123');
    } else {
      // Force update to correct bcrypt hashed format
      await prisma.user.update({ where: { username: 'admin' }, data: { password: hashed } });
      console.log('🔄 Forced update admin password to admin123 (bcrypt)');
    }

    // Initialize Cron Scheduler
    await initScheduler();

    app.listen(port, () => {
      console.log(`Backend server is running at http://localhost:${port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

startServer();
