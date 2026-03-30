import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { scheduleTask, stopTask } from '../services/schedulerService';

const prisma = new PrismaClient();

export const getTasks = async (req: Request, res: Response) => {
  try {
    const tasks = await prisma.scheduledTask.findMany({
      include: { logs: { take: 1, orderBy: { executedAt: 'desc' } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(tasks);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getTaskLogs = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const logs = await prisma.taskLog.findMany({
      where: { taskId: id },
      orderBy: { executedAt: 'desc' },
      take: 20
    });
    res.json(logs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createTask = async (req: Request, res: Response) => {
  try {
    const { name, cron, isActive, scriptCode } = req.body;
    const newTask = await prisma.scheduledTask.create({
      data: { name, cron, isActive, scriptCode }
    });
    if (isActive) {
      scheduleTask(newTask.id, cron, scriptCode, name);
    }
    res.json(newTask);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateTask = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { name, cron, isActive, scriptCode } = req.body;
    const updated = await prisma.scheduledTask.update({
      where: { id },
      data: { name, cron, isActive, scriptCode }
    });
    
    if (isActive) {
      scheduleTask(updated.id, cron, scriptCode, name);
    } else {
      stopTask(id);
    }
    
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteTask = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    stopTask(id);
    await prisma.scheduledTask.delete({ where: { id } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
