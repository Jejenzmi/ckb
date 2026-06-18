import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { AuthRequest } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

export const getAll = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { name: { contains: String(search), mode: 'insensitive' } },
        { username: { contains: String(search), mode: 'insensitive' } },
        { email: { contains: String(search), mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        select: { id: true, username: true, name: true, email: true, role: true, createdAt: true, updatedAt: true },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      success: true,
      data,
      meta: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

export const create = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { username, name, email, password, role } = req.body;

    if (!username || !name || !password || !role) {
      throw createError('username, name, password, dan role wajib diisi', 400);
    }

    const existing = await prisma.user.findFirst({ where: { OR: [{ username }, ...(email ? [{ email }] : [])] } });
    if (existing) throw createError('Username atau email sudah digunakan', 409);

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { username, name, email, password: hashedPassword, role },
      select: { id: true, username: true, name: true, email: true, role: true, createdAt: true },
    });

    res.status(201).json({ success: true, data: user, message: 'Pengguna berhasil dibuat' });
  } catch (error) {
    next(error);
  }
};

export const update = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, email, role, password } = req.body;
    const updateData: Record<string, unknown> = { name, email, role };

    // Jangan boleh ubah role/data admin pertama jika itu dirinya sendiri
    if (req.params.id === req.user?.id && role && role !== req.user?.role) {
      throw createError('Tidak dapat mengubah role akun sendiri', 403);
    }

    if (password && password.length >= 6) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: updateData,
      select: { id: true, username: true, name: true, email: true, role: true, updatedAt: true },
    });

    res.json({ success: true, data: user, message: 'Pengguna berhasil diperbarui' });
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (req.params.id === req.user?.id) {
      throw createError('Tidak dapat menghapus akun sendiri', 403);
    }
    await prisma.user.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Pengguna berhasil dihapus' });
  } catch (error) {
    next(error);
  }
};
