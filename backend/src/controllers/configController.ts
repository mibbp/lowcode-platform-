import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAllConfigs = async (req: Request, res: Response) => {
  try {
    const configs = await prisma.pageConfig.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(configs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getConfigById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const config = await prisma.pageConfig.findUnique({ where: { id } });
    if (!config) return res.status(404).json({ error: 'Not found' });
    res.json(config);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createConfig = async (req: Request, res: Response) => {
  try {
    const { name, type, schema } = req.body;
    const newConfig = await prisma.pageConfig.create({
      data: { name, type, schema }
    });
    res.json(newConfig);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateConfig = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { schema } = req.body;
    const updated = await prisma.pageConfig.update({
      where: { id },
      data: { schema }
    });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
