import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

export const getAll = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page = 1, limit = 20, search, routeId, containerSize } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where: Record<string, unknown> = {};
    if (search) where.name = { contains: String(search), mode: 'insensitive' };
    if (routeId) where.routeId = routeId;
    if (containerSize) where.containerSize = containerSize;

    const [data, total] = await Promise.all([
      prisma.tariff.findMany({
        where,
        skip,
        take: Number(limit),
        include: { route: { include: { origin: { select: { name: true } }, destination: { select: { name: true } } } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.tariff.count({ where }),
    ]);
    res.json({ success: true, data, meta: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tariff = await prisma.tariff.findUnique({ where: { id: req.params.id }, include: { route: true } });
    if (!tariff) throw createError('Tariff not found', 404);
    res.json({ success: true, data: tariff });
  } catch (error) {
    next(error);
  }
};

export const create = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tariff = await prisma.tariff.create({ data: req.body, include: { route: true } });
    res.status(201).json({ success: true, data: tariff, message: 'Tariff created successfully' });
  } catch (error) {
    next(error);
  }
};

export const update = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tariff = await prisma.tariff.update({ where: { id: req.params.id }, data: req.body, include: { route: true } });
    res.json({ success: true, data: tariff, message: 'Tariff updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await prisma.tariff.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Tariff deleted successfully' });
  } catch (error) {
    next(error);
  }
};
