import { Router } from 'express';
import * as tickets from '../controllers/ticket.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { optionalAttachment } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { idParams } from '../validators/common.js';
import {
  assignTicketSchema,
  attachmentParams,
  commentSchema,
  listTicketsQuery,
  statusSchema,
  updateTicketSchema,
} from '../validators/ticket.validators.js';

const router = Router();
router.use(authenticate);

// Results are always scoped to what the caller's role may see.
router.get('/', validate({ query: listTicketsQuery }), tickets.listTickets);
router.post('/', authorize(ROLES.EMPLOYEE), optionalAttachment, tickets.createTicket);

router.get('/:id', validate({ params: idParams }), tickets.getTicket);
router.patch('/:id', validate({ params: idParams, body: updateTicketSchema }), tickets.updateTicket);
router.patch(
  '/:id/assign',
  authorize(ROLES.ADMIN),
  validate({ params: idParams, body: assignTicketSchema }),
  tickets.assignTicket,
);
router.patch('/:id/claim', authorize(ROLES.AGENT), validate({ params: idParams }), tickets.claimTicket);
router.patch('/:id/status', validate({ params: idParams, body: statusSchema }), tickets.changeStatus);
router.post('/:id/comments', validate({ params: idParams, body: commentSchema }), tickets.addComment);
router.get(
  '/:id/attachments/:attachmentId',
  validate({ params: attachmentParams }),
  tickets.downloadAttachment,
);

export default router;
