import express from 'express';
import { verifyToken } from '../middlewares/auth.middleware.js';
import {
    getDashboard,
    listEvents,
    createEvent,
    getEvent,
    updateEvent,
    deleteEvent,
    updateSections,
    updateFields,
    publishEvent,
    unpublishEvent,
    cancelEvent,
} from '../controllers/event.controller.js';
import {
    listTickets,
    createTicket,
    updateTicket,
    deleteTicket,
} from '../controllers/ticket.controller.js';
import {
    getParticipants,
    exportParticipants,
} from '../controllers/participant.controller.js';

const router = express.Router();

// Every event route requires a logged-in organization
router.use(verifyToken);

// Dashboard
router.get('/dashboard', getDashboard);

// Events
router.get('/', listEvents);
router.post('/', createEvent);

// Participants
router.get('/:id/participants/export', exportParticipants);
router.get('/:id/participants', getParticipants);

// Ticket categories
router.get('/:id/tickets', listTickets);
router.post('/:id/tickets', createTicket);
router.put('/:id/tickets/:ticketId', updateTicket);
router.delete('/:id/tickets/:ticketId', deleteTicket);

// Landing page, form builder and publishing
router.put('/:id/sections', updateSections);
router.put('/:id/fields', updateFields);
router.put('/:id/publish', publishEvent);
router.put('/:id/unpublish', unpublishEvent);
router.put('/:id/cancel', cancelEvent);

// Single event (keep these last)
router.get('/:id', getEvent);
router.put('/:id', updateEvent);
router.delete('/:id', deleteEvent);

export default router;