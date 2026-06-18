import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

export const getAll = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page = 1, limit = 20, search, type } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where: Record<string, unknown> = {};
    if (search) where.OR = [{ name: { contains: String(search), mode: 'insensitive' } }, { code: { contains: String(search), mode: 'insensitive' } }, { city: { contains: String(search), mode: 'insensitive' } }];
    if (type) where.type = type;

    const [data, total] = await Promise.all([
      prisma.location.findMany({ where, skip, take: Number(limit), orderBy: { name: 'asc' } }),
      prisma.location.count({ where }),
    ]);
    res.json({ success: true, data, meta: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const location = await prisma.location.findUnique({ where: { id: req.params.id } });
    if (!location) throw createError('Location not found', 404);
    res.json({ success: true, data: location });
  } catch (error) {
    next(error);
  }
};

export const create = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const existing = await prisma.location.findUnique({ where: { code: req.body.code } });
    if (existing) throw createError('Location code already exists', 409);
    const location = await prisma.location.create({ data: req.body });
    res.status(201).json({ success: true, data: location, message: 'Location created successfully' });
  } catch (error) {
    next(error);
  }
};

export const update = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const location = await prisma.location.update({ where: { id: req.params.id }, data: req.body });
    res.json({ success: true, data: location, message: 'Location updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await prisma.location.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Location deleted successfully' });
  } catch (error) {
    next(error);
  }
};
