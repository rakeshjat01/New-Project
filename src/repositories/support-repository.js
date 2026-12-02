import { prisma } from "../config/prisma.js";

export const supportRepository = {
  async createTicketWithFirstMessage({
    userId,
    subject,
    priority,
    message,
    attachmentUrl = null,
    attachmentId = null,
  }) {
    return prisma.support.create({
      data: {
        userId,
        subject,
        ...(priority ? { priority } : {}),
        messages: {
          create: {
            senderId: userId,
            senderType: "USER",
            message,
            attachmentUrl,
            attachmentId,
          },
        },
      },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });
  },

  async findTicketsByUserId(userId) {
    return prisma.support.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      include: {
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });
  },

  async findTicketById(id) {
    return prisma.support.findUnique({
      where: { id },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });
  },

  async updateTicketStatus(id, status) {
    return prisma.support.update({
      where: { id },
      data: { status },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });
  },

  async addMessage({
    supportId,
    senderId,
    senderType = "USER",
    message,
    attachmentUrl = null,
    attachmentId = null,
  }) {
    const [createdMessage] = await prisma.$transaction([
      prisma.supportMessage.create({
        data: {
          supportId,
          senderId,
          senderType,
          message,
          attachmentUrl,
          attachmentId,
        },
      }),
      prisma.support.update({
        where: { id: supportId },
        data: { updatedAt: new Date() },
      }),
    ]);

    return createdMessage;
  },
};
