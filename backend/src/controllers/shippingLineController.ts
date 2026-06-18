import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

export const getAll = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where: Record<string, unknown> = {};
    if (search) where.OR = [{ name: { contains: String(search), mode: 'insensitive' } }, { code: { contains: String(search), mode: 'insensitive' } }, { scac: { contains: String(search), mode: 'insensitive' } }];

    const [data, total] = await Promise.all([
      prisma.shippingLine.findMany({ where, skip, take: Number(limit), orderBy: { name: 'asc' } }),
      prisma.shippingLine.count({ where }),
    ]);
    res.json({ success: true, data, meta: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const sl = await prisma.shippingLine.findUnique({ where: { id: req.params.id } });
    if (!sl) throw createError('Shipping line not found', 404);
    res.json({ success: true, data: sl });
  } catch (error) {
    next(error);
  }
};

export const create = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const existing = await prisma.shippingLine.findUnique({ where: { code: req.body.code } });
    if (existing) throw createError('Shipping line code already exists', 409);
    const sl = await prisma.shippingLine.create({ data: req.body });
    res.status(201).json({ success: true, data: sl, message: 'Shipping line created successfully' });
  } catch (error) {
    next(error);
  }
};

export const update = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const sl = await prisma.shippingLine.update({ where: { id: req.params.id }, data: req.body });
    res.json({ success: true, data: sl, message: 'Shipping line updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await prisma.shippingLine.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Shipping line deleted successfully' });
  } catch (error) {
    next(error);
  }
};
