import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

const generateCode = () => `MOV-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

export const getAll = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page = 1, limit = 20, search, type, locationId, containerId, dateFrom, dateTo } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where: Record<string, unknown> = {};
    if (search) where.OR = [{ movementCode: { contains: String(search), mode: 'insensitive' } }, { container: { containerNumber: { contains: String(search), mode: 'insensitive' } } }];
    if (type) where.type = type;
    if (locationId) where.locationId = locationId;
    if (containerId) where.containerId = containerId;
    if (dateFrom || dateTo) {
      where.movementDate = {};
      if (dateFrom) (where.movementDate as Record<string, unknown>).gte = new Date(String(dateFrom));
      if (dateTo) (where.movementDate as Record<string, unknown>).lte = new Date(String(dateTo));
    }

    const [data, total] = await Promise.all([
      prisma.containerMovement.findMany({
        where,
        skip,
        take: Number(limit),
        include: { container: { select: { containerNumber: true, size: true, type: true } }, location: { select: { name: true, code: true } } },
        orderBy: { movementDate: 'desc' },
      }),
      prisma.containerMovement.count({ where }),
    ]);
    res.json({ success: true, data, meta: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const movement = await prisma.containerMovement.findUnique({
      where: { id: req.params.id },
      include: { container: true, location: true },
    });
    if (!movement) throw createError('Movement not found', 404);
    res.json({ success: true, data: movement });
  } catch (error) {
    next(error);
  }
};

export const create = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const movement = await prisma.containerMovement.create({
      data: { ...req.body, movementCode: generateCode(), createdBy: req.user?.id },
      include: { container: true, location: true },
    });

    // Update container status based on movement type
    const statusMap = { IN: 'IN_STORAGE', OUT: 'AVAILABLE' };
    await prisma.container.update({
      where: { id: req.body.containerId },
      data: { status: statusMap[req.body.type as keyof typeof statusMap] as never },
    });

    res.status(201).json({ success: true, data: movement, message: 'Movement recorded successfully' });
  } catch (error) {
    next(error);
  }
};

export const update = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const movement = await prisma.containerMovement.update({
      where: { id: req.params.id },
      data: req.body,
      include: { container: true, location: true },
    });
    res.json({ success: true, data: movement, message: 'Movement updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await prisma.containerMovement.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Movement deleted successfully' });
  } catch (error) {
    next(error);
  }
};
