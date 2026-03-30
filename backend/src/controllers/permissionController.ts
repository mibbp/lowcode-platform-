import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Users
export const getUsers = async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      include: { department: true, roles: true },
    });
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createUser = async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.create({ data: req.body });
    res.json(user);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Roles
export const getRoles = async (req: Request, res: Response) => {
  try {
    const roles = await prisma.role.findMany({ include: { permissions: true } });
    res.json(roles);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Departments
export const getDepartments = async (req: Request, res: Response) => {
  try {
    const depts = await prisma.department.findMany();
    // In a real app, shape this into a tree
    res.json(depts);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
