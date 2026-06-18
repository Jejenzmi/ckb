import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();

export const getReport = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { from, to } = req.query;

    const startDate = from ? new Date(String(from)) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const endDate   = to   ? new Date(String(to))   : new Date();
    // endDate set to end of day
    endDate.setHours(23, 59, 59, 999);

    const [
      movementIn,
      movementOut,
      movementsByLocation,
      activeStorages,
      releasedStorages,
      runningDemurrages,
      settledDemurrages,
      waivedDemurrages,
      demurrageByStatus,
    ] = await Promise.all([
      prisma.containerMovement.count({ where: { type: 'IN',  movementDate: { gte: startDate, lte: endDate } } }),
      prisma.containerMovement.count({ where: { type: 'OUT', movementDate: { gte: startDate, lte: endDate } } }),
      prisma.containerMovement.groupBy({
        by: ['locationId'],
        where: { movementDate: { gte: startDate, lte: endDate } },
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 5,
      }),
      prisma.containerStorage.count({ where: { status: 'ACTIVE' } }),
      prisma.containerStorage.count({ where: { status: 'RELEASED', updatedAt: { gte: startDate, lte: endDate } } }),
      prisma.containerDemurrage.count({ where: { status: 'RUNNING' } }),
      prisma.containerDemurrage.count({ where: { status: 'SETTLED', updatedAt: { gte: startDate, lte: endDate } } }),
      prisma.containerDemurrage.count({ where: { status: 'WAIVED',  updatedAt: { gte: startDate, lte: endDate } } }),
      prisma.containerDemurrage.groupBy({
        by: ['status'],
        _count: { id: true },
        _sum: { totalAmount: true, dailyRate: true },
      }),
    ]);

    // Enrich movementsByLocation with location name
    const locationIds = movementsByLocation.map((m) => m.locationId);
    const locations   = await prisma.location.findMany({
      where: { id: { in: locationIds } },
      select: { id: true, name: true, code: true },
    });
    const locationMap = Object.fromEntries(locations.map((l) => [l.id, l]));

    const topLocations = movementsByLocation.map((m) => ({
      location: locationMap[m.locationId] ?? { name: 'Unknown', code: '-' },
      count: m._count.id,
    }));

    // Recent movements
    const recentMovements = await prisma.containerMovement.findMany({
      where: { movementDate: { gte: startDate, lte: endDate } },
      include: {
        container: { select: { containerNumber: true, size: true, type: true } },
        location:  { select: { name: true, code: true } },
      },
      orderBy: { movementDate: 'desc' },
      take: 50,
    });

    // Running demurrages list
    const runningDemurrageList = await prisma.containerDemurrage.findMany({
      where: { status: 'RUNNING' },
      include: {
        container: { select: { containerNumber: true, size: true } },
        location:  { select: { name: true, code: true } },
      },
      orderBy: { startDate: 'asc' },
      take: 20,
    });

    res.json({
      success: true,
      data: {
        period: { from: startDate, to: endDate },
        movements: {
          total: movementIn + movementOut,
          in: movementIn,
          out: movementOut,
          topLocations,
          recent: recentMovements,
        },
        storage: {
          active: activeStorages,
          releasedInPeriod: releasedStorages,
        },
        demurrage: {
          running: runningDemurrages,
          settledInPeriod: settledDemurrages,
          waivedInPeriod: waivedDemurrages,
          byStatus: demurrageByStatus,
          runningList: runningDemurrageList,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
