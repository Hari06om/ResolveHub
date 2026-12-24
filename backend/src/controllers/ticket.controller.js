import fs from 'node:fs';
import path from 'node:path';
import { resolveUploadDir } from '../middleware/upload.js';
import * as ticketService from '../services/ticket.service.js';
import { ApiError } from '../utils/ApiError.js';
import { createTicketSchema } from '../validators/ticket.validators.js';

export async function listTickets(req, res) {
  res.json(await ticketService.listTickets(req.user, req.valid.query));
}

export async function createTicket(req, res) {
  // Validated here (not via middleware) because multer populates req.body.
  const parsed = createTicketSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    throw ApiError.badRequest(
      'Please correct the highlighted fields.',
      parsed.error.issues.map((i) => ({ field: i.path.join('.') || null, message: i.message })),
    );
  }
  const ticket = await ticketService.createTicket({ data: parsed.data, file: req.file, user: req.user });
  res.status(201).json({ ticket });
}

export async function getTicket(req, res) {
  const ticket = await ticketService.getTicketForUser(req.valid.params.id, req.user);
  res.json(await ticketService.getTicketDetail(ticket, req.user));
}

export async function updateTicket(req, res) {
  const ticket = await ticketService.getTicketForUser(req.valid.params.id, req.user);
  res.json({ ticket: await ticketService.updateTicket({ ticket, user: req.user, data: req.valid.body }) });
}

export async function assignTicket(req, res) {
  const ticket = await ticketService.getTicketForUser(req.valid.params.id, req.user);
  res.json({ ticket: await ticketService.assign({ ticket, user: req.user, body: req.valid.body }) });
}

export async function claimTicket(req, res) {
  const ticket = await ticketService.getTicketForUser(req.valid.params.id, req.user);
  res.json({ ticket: await ticketService.claim({ ticket, user: req.user }) });
}

export async function changeStatus(req, res) {
  const ticket = await ticketService.getTicketForUser(req.valid.params.id, req.user);
  res.json({ ticket: await ticketService.changeStatus({ ticket, user: req.user, status: req.valid.body.status }) });
}

export async function addComment(req, res) {
  const ticket = await ticketService.getTicketForUser(req.valid.params.id, req.user);
  const comment = await ticketService.addComment({ ticket, user: req.user, ...req.valid.body });
  res.status(201).json({ comment });
}

export async function downloadAttachment(req, res, next) {
  const { id, attachmentId } = req.valid.params;
  const ticket = await ticketService.getTicketForUser(id, req.user);
  const attachment = ticket.attachments.id(attachmentId);
  if (!attachment) throw ApiError.notFound('Attachment not found');

  const filePath = path.join(resolveUploadDir(), path.basename(attachment.storedName));
  if (!fs.existsSync(filePath)) throw ApiError.notFound('Attachment file is no longer available');
  // The path is built server-side from a generated name, so dot-directories are safe.
  res.download(filePath, attachment.originalName, { dotfiles: 'allow' }, (error) => {
    if (error && !res.headersSent) next(ApiError.notFound('Attachment file is no longer available'));
  });
}
