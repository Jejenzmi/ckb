import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

export const getAll = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page = 1, limit = 20, search, status, size, type } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: Record<string, unknown> = {};
    if (search) where.containerNumber = { contains: String(search), mode: 'insensitive' };
    if (status) where.status = status;
    if (size) where.size = size;
    if (type) where.type = type;

    const [data, total] = await Promise.all([
      prisma.container.findMany({
        where,
        skip,
        take: Number(limit),
        include: { shippingLine: { select: { name: true, code: true } }, vendor: { select: { name: true, code: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.container.count({ where }),
    ]);

    res.json({ success: true, data, meta: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const container = await prisma.container.findUnique({
      where: { id: req.params.id },
      include: {
        shippingLine: true,
        vendor: true,
        movements: { include: { location: true }, orderBy: { movementDate: 'desc' }, take: 10 },
        storages: { include: { location: true }, orderBy: { createdAt: 'desc' }, take: 5 },
        demurrages: { include: { location: true }, orderBy: { createdAt: 'desc' }, take: 5 },
      },
    });
    if (!container) throw createError('Container not found', 404);
    res.json({ success: true, data: container });
  } catch (error) {
    next(error);
  }
};

export const create = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const existing = await prisma.container.findUnique({ where: { containerNumber: req.body.containerNumber } });
    if (existing) throw createError('Container number already exists', 409);

    const container = await prisma.container.create({ data: req.body, include: { shippingLine: true, vendor: true } });
    res.status(201).json({ success: true, data: container, message: 'Container created successfully' });
  } catch (error) {
    next(error);
  }
};

export const update = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const container = await prisma.container.update({
      where: { id: req.params.id },
      data: req.body,
      include: { shippingLine: true, vendor: true },
    });
    res.json({ success: true, data: container, message: 'Container updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await prisma.container.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Container deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const getHistory = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const container = await prisma.container.findUnique({
      where: { id: req.params.id },
      include: {
        shippingLine: { select: { name: true, code: true } },
        vendor: { select: { name: true, code: true } },
        movements: {
          include: { location: { select: { name: true, code: true, city: true } } },
          orderBy: { movementDate: 'desc' },
        },
        storages: {
          include: { location: { select: { name: true, code: true, city: true } } },
          orderBy: { startDate: 'desc' },
        },
        demurrages: {
          include: { location: { select: { name: true, code: true, city: true } } },
          orderBy: { startDate: 'desc' },
        },
      },
    });
    if (!container) throw createError('Container not found', 404);
    res.json({ success: true, data: container });
  } catch (error) {
    next(error);
  }
};

export const getStats = async (_req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const [total, byStatus, bySize, byType] = await Promise.all([
      prisma.container.count(),
      prisma.container.groupBy({ by: ['status'], _count: true }),
      prisma.container.groupBy({ by: ['size'], _count: true }),
      prisma.container.groupBy({ by: ['type'], _count: true }),
    ]);
    res.json({ success: true, data: { total, byStatus, bySize, byType } });
  } catch (error) {
    next(error);
  }
};
