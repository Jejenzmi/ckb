import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

export const getAll = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page = 1, limit = 20, search, status, locationId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where: Record<string, unknown> = {};
    if (search) where.container = { containerNumber: { contains: String(search), mode: 'insensitive' } };
    if (status) where.status = status;
    if (locationId) where.locationId = locationId;

    const [data, total] = await Promise.all([
      prisma.containerStorage.findMany({
        where,
        skip,
        take: Number(limit),
        include: { container: { select: { containerNumber: true, size: true, type: true, status: true } }, location: { select: { name: true, code: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.containerStorage.count({ where }),
    ]);
    res.json({ success: true, data, meta: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const storage = await prisma.containerStorage.findUnique({
      where: { id: req.params.id },
      include: { container: true, location: true },
    });
    if (!storage) throw createError('Storage record not found', 404);
    res.json({ success: true, data: storage });
  } catch (error) {
    next(error);
  }
};

export const create = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const storage = await prisma.containerStorage.create({
      data: req.body,
      include: { container: true, location: true },
    });
    await prisma.container.update({ where: { id: req.body.containerId }, data: { status: 'IN_STORAGE' } });
    res.status(201).json({ success: true, data: storage, message: 'Storage record created successfully' });
  } catch (error) {
    next(error);
  }
};

export const update = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const storage = await prisma.containerStorage.update({
      where: { id: req.params.id },
      data: req.body,
      include: { container: true, location: true },
    });
    if (req.body.status === 'RELEASED' && req.body.endDate) {
      await prisma.container.update({ where: { id: storage.containerId }, data: { status: 'AVAILABLE' } });
    }
    res.json({ success: true, data: storage, message: 'Storage record updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const release = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const storage = await prisma.containerStorage.update({
      where: { id: req.params.id },
      data: { status: 'RELEASED', endDate: new Date() },
    });
    await prisma.container.update({ where: { id: storage.containerId }, data: { status: 'AVAILABLE' } });
    res.json({ success: true, data: storage, message: 'Container released from storage' });
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await prisma.containerStorage.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Storage record deleted successfully' });
  } catch (error) {
    next(error);
  }
};
