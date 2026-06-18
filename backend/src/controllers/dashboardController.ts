import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();

export const getSummary = async (_req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const [
      totalContainers,
      containersByStatus,
      totalLocations,
      totalVendors,
      totalShippingLines,
      activeStorages,
      runningDemurrages,
      recentMovements,
      containersBySize,
    ] = await Promise.all([
      prisma.container.count(),
      prisma.container.groupBy({ by: ['status'], _count: { id: true } }),
      prisma.location.count({ where: { isActive: true } }),
      prisma.vendor.count({ where: { isActive: true } }),
      prisma.shippingLine.count({ where: { isActive: true } }),
      prisma.containerStorage.count({ where: { status: 'ACTIVE' } }),
      prisma.containerDemurrage.count({ where: { status: 'RUNNING' } }),
      prisma.containerMovement.findMany({
        take: 10,
        orderBy: { movementDate: 'desc' },
        include: {
          container: { select: { containerNumber: true, size: true } },
          location: { select: { name: true } },
        },
      }),
      prisma.container.groupBy({ by: ['size'], _count: { id: true } }),
    ]);

    // Monthly movements (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyMovements = await prisma.containerMovement.groupBy({
      by: ['type'],
      where: { movementDate: { gte: sixMonthsAgo } },
      _count: { id: true },
    });

    res.json({
      success: true,
      data: {
        summary: {
          totalContainers,
          totalLocations,
          totalVendors,
          totalShippingLines,
          activeStorages,
          runningDemurrages,
        },
        containersByStatus,
        containersBySize,
        monthlyMovements,
        recentMovements,
      },
    });
  } catch (error) {
    next(error);
  }
};
