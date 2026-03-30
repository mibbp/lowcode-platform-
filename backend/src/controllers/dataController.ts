import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getDictionaries = async (req: Request, res: Response) => {
  try {
    const dicts = await prisma.dataDictionary.findMany();
    res.json(dicts);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createDictionary = async (req: Request, res: Response) => {
  try {
    const { code, name, items } = req.body;
    const newDict = await prisma.dataDictionary.create({
      data: { code, name, items }
    });
    res.json(newDict);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateDictionary = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { name, items } = req.body;
    const updated = await prisma.dataDictionary.update({
      where: { id },
      data: { name, items }
    });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteDictionary = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    await prisma.dataDictionary.delete({ where: { id } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
