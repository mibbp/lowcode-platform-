import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getProcesses = async (req: Request, res: Response) => {
  try {
    const processes = await prisma.processFlow.findMany();
    res.json(processes);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createProcess = async (req: Request, res: Response) => {
  try {
    const { name, nodes, edges } = req.body;
    const newProcess = await prisma.processFlow.create({
      data: { name, nodes, edges }
    });
    res.json(newProcess);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateProcess = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { name, nodes, edges } = req.body;
    const updated = await prisma.processFlow.update({
      where: { id },
      data: { name, nodes, edges }
    });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
