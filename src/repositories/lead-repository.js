import { prisma } from "../config/prisma.js";

export const leadRepository = {
  async findExistingLead({ email, phone }) {
    const conditions = [];

    if (email) {
      conditions.push({ email });
    }
    if (phone) {
      conditions.push({ phone });
    }

    if (conditions.length === 0) {
      return null;
    }

    return prisma.lead.findFirst({
      where: {
        OR: conditions,
      },
    });
  },

  async createLead(data) {
    return prisma.lead.create({
      data,
    });
  },

  async findAllLeads({ status } = {}) {
    return prisma.lead.findMany({
      where: {
        ...(status ? { status } : {}),
      },
      orderBy: { createdAt: "desc" },
    });
  },

  async findLeadById(id) {
    return prisma.lead.findUnique({
      where: { id },
    });
  },

  async updateLeadStatus(id, status) {
    return prisma.lead.update({
      where: { id },
      data: { status },
    });
  },
};