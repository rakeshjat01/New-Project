import { prisma } from '../config/prisma.js';

export async function findByEmail(email) {
  return prisma.admin.findUnique({
    where: { email },
  });
}

export async function findById(id) {
  return prisma.admin.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });
}