import { supportRepository } from "../repositories/index.js";

const VALID_STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];
const VALID_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];

function parseId(rawId, label = "ID") {
  const numId = Number(rawId);
  if (!Number.isInteger(numId) || numId <= 0) {
    const err = new Error(`Invalid ${label}`);
    err.statusCode = 400;
    throw err;
  }
  return numId;
}

export const supportService = {
  async createTicket(userId, { subject, priority, message }) {
    const cleanSubject = subject ? String(subject).trim() : "";
    const cleanMessage = message ? String(message).trim() : "";

    if (!cleanSubject || !cleanMessage) {
      const err = new Error("Subject and initial message are required");
      err.statusCode = 400;
      throw err;
    }

    let normalizedPriority;
    if (priority !== undefined) {
      normalizedPriority = String(priority).trim().toUpperCase();
      if (!VALID_PRIORITIES.includes(normalizedPriority)) {
        const err = new Error(
          `Invalid priority. Allowed values: ${VALID_PRIORITIES.join(", ")}`
        );
        err.statusCode = 400;
        throw err;
      }
    }

    return supportRepository.createTicketWithFirstMessage({
      userId,
      subject: cleanSubject,
      priority: normalizedPriority,
      message: cleanMessage,
    });
  },

  async getMyTickets(userId) {
    return supportRepository.findTicketsByUserId(userId);
  },

  async getTicketById(ticketId, userId) {
    const id = parseId(ticketId, "ticket id");
    const ticket = await supportRepository.findTicketById(id);

    if (!ticket) {
      const err = new Error("Support ticket not found");
      err.statusCode = 404;
      throw err;
    }

    if (ticket.userId !== userId) {
      const err = new Error("You do not have access to this ticket");
      err.statusCode = 403;
      throw err;
    }

    return ticket;
  },

  async sendMessage(ticketId, userId, { message }) {
    const id = parseId(ticketId, "ticket id");
    const cleanMessage = message ? String(message).trim() : "";

    if (!cleanMessage) {
      const err = new Error("Message cannot be empty");
      err.statusCode = 400;
      throw err;
    }

    const ticket = await supportRepository.findTicketById(id);
    if (!ticket) {
      const err = new Error("Support ticket not found");
      err.statusCode = 404;
      throw err;
    }

    if (ticket.userId !== userId) {
      const err = new Error("You cannot send messages to this ticket");
      err.statusCode = 403;
      throw err;
    }

    if (ticket.status === "CLOSED") {
      const err = new Error("Cannot send message to a closed ticket");
      err.statusCode = 400;
      throw err;
    }

    return supportRepository.addMessage({
      supportId: id,
      senderId: userId,
      senderType: "USER",
      message: cleanMessage,
    });
  },

  async updateStatus(ticketId, userId, { status }) {
    const id = parseId(ticketId, "ticket id");
    const normalizedStatus = status ? String(status).trim().toUpperCase() : "";

    if (!VALID_STATUSES.includes(normalizedStatus)) {
      const err = new Error(
        `Invalid status. Allowed values: ${VALID_STATUSES.join(", ")}`
      );
      err.statusCode = 400;
      throw err;
    }

    const ticket = await supportRepository.findTicketById(id);
    if (!ticket) {
      const err = new Error("Support ticket not found");
      err.statusCode = 404;
      throw err;
    }

    if (ticket.userId !== userId) {
      const err = new Error("You cannot update status of this ticket");
      err.statusCode = 403;
      throw err;
    }

    return supportRepository.updateTicketStatus(id, normalizedStatus);
  },
};