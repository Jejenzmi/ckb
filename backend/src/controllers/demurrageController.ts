import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

const calculateDemurrage = (startDate: Date, endDate: Date | null, freeDays: number, dailyRate: number) => {
  const end = endDate || new Date();
  const diffTime = Math.abs(end.getTime() - startDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const chargeableDays = Math.max(0, diffDays - freeDays);
  return { totalDays: diffDays, chargeableDays, totalAmount: chargeableDays * dailyRate };
};

export const getAll = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page = 1, limit = 20, search, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where: Record<string, unknown> = {};
    if (search) where.container = { containerNumber: { contains: String(search), mode: 'insensitive' } };
    if (status) where.status = status;

    const [data, total] = await Promise.all([
      prisma.containerDemurrage.findMany({
        where,
        skip,
        take: Number(limit),
        include: {
          container: { select: { containerNumber: true, size: true, type: true } },
          location: { select: { name: true, code: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.containerDemurrage.count({ where }),
    ]);

    // Recalculate running demurrages
    const enriched = data.map((d) => {
      if (d.status === 'RUNNING') {
        const calc = calculateDemurrage(d.startDate, d.endDate, d.freeDays, Number(d.dailyRate));
        return { ...d, calculatedDays: calc.totalDays, calculatedAmount: calc.totalAmount };
      }
      return d;
    });

    res.json({ success: true, data: enriched, meta: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const demurrage = await prisma.containerDemurrage.findUnique({
      where: { id: req.params.id },
      include: { container: true, location: true },
    });
    if (!demurrage) throw createError('Demurrage record not found', 404);
    res.json({ success: true, data: demurrage });
  } catch (error) {
    next(error);
  }
};

export const create = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const demurrage = await prisma.containerDemurrage.create({
      data: req.body,
      include: { container: true, location: true },
    });
    res.status(201).json({ success: true, data: demurrage, message: 'Demurrage record created successfully' });
  } catch (error) {
    next(error);
  }
};

export const update = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const demurrage = await prisma.containerDemurrage.update({
      where: { id: req.params.id },
      data: req.body,
      include: { container: true, location: true },
    });
    res.json({ success: true, data: demurrage, message: 'Demurrage updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const settle = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const existing = await prisma.containerDemurrage.findUnique({ where: { id: req.params.id } });
    if (!existing) throw createError('Demurrage not found', 404);

    const endDate = new Date();
    const calc = calculateDemurrage(existing.startDate, endDate, existing.freeDays, Number(existing.dailyRate));

    const demurrage = await prisma.containerDemurrage.update({
      where: { id: req.params.id },
      data: { status: 'SETTLED', endDate, totalDays: calc.totalDays, totalAmount: calc.totalAmount, ...req.body },
    });
    res.json({ success: true, data: demurrage, message: 'Demurrage settled successfully' });
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await prisma.containerDemurrage.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Demurrage deleted successfully' });
  } catch (error) {
    next(error);
  }
};
