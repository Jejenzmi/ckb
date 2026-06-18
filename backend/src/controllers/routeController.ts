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
    if (search) where.OR = [{ name: { contains: String(search), mode: 'insensitive' } }, { code: { contains: String(search), mode: 'insensitive' } }];

    const [data, total] = await Promise.all([
      prisma.route.findMany({
        where,
        skip,
        take: Number(limit),
        include: { origin: { select: { name: true, code: true, city: true } }, destination: { select: { name: true, code: true, city: true } } },
        orderBy: { name: 'asc' },
      }),
      prisma.route.count({ where }),
    ]);
    res.json({ success: true, data, meta: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const route = await prisma.route.findUnique({
      where: { id: req.params.id },
      include: { origin: true, destination: true, tariffs: { where: { isActive: true } } },
    });
    if (!route) throw createError('Route not found', 404);
    res.json({ success: true, data: route });
  } catch (error) {
    next(error);
  }
};

export const create = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const existing = await prisma.route.findUnique({ where: { code: req.body.code } });
    if (existing) throw createError('Route code already exists', 409);
    const route = await prisma.route.create({ data: req.body, include: { origin: true, destination: true } });
    res.status(201).json({ success: true, data: route, message: 'Route created successfully' });
  } catch (error) {
    next(error);
  }
};

export const update = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const route = await prisma.route.update({ where: { id: req.params.id }, data: req.body, include: { origin: true, destination: true } });
    res.json({ success: true, data: route, message: 'Route updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await prisma.route.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Route deleted successfully' });
  } catch (error) {
    next(error);
  }
};
