import { prisma } from "../config/prisma.js";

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

function buildDateRangeFilter({ startDate, endDate }) {
  if (!startDate && !endDate) {
    return undefined;
  }

  const createdAt = {};
  if (startDate) {
    createdAt.gte = startDate;
  }
  if (endDate) {
    createdAt.lte = endDate;
  }

  return { createdAt };
}

export async function getAllUsers({
  search,
  startDate,
  endDate,
  page = 1,
  limit = 10,
} = {}) {
  const cleanSearch = search ? String(search).trim() : "";
  const skip = (page - 1) * limit;
  const dateFilter = buildDateRangeFilter({ startDate, endDate });

  const where = {
    ...(dateFilter || {}),
    ...(cleanSearch
      ? {
          OR: [
            { name: { contains: cleanSearch, mode: "insensitive" } },
            { email: { contains: cleanSearch, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items: users,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getAllLeads({
  status,
  search,
  startDate,
  endDate,
  page = 1,
  limit = 10,
} = {}) {
  const cleanSearch = search ? String(search).trim() : "";
  const skip = (page - 1) * limit;
  const dateFilter = buildDateRangeFilter({ startDate, endDate });

  const where = {
    ...(status ? { status } : {}),
    ...(dateFilter || {}),
    ...(cleanSearch
      ? {
          OR: [
            { name: { contains: cleanSearch, mode: "insensitive" } },
            { email: { contains: cleanSearch, mode: "insensitive" } },
            { phone: { contains: cleanSearch } },
            { company: { contains: cleanSearch, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [leads, total] = await Promise.all([
    prisma.lead.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.lead.count({ where }),
  ]);

  return {
    items: leads,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function updateLeadStatus(id, status) {
  return prisma.lead.update({
    where: { id },
    data: { status },
  });
}

export const adminRepository = {
  findByEmail,
  findById,
  getAllUsers,
  getAllLeads,
  updateLeadStatus,
};