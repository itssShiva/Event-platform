import mongoose from 'mongoose';
import Event from '../models/event.model.js';
import Ticket from '../models/ticket.model.js';

const cleanText = (value, max = 300) => String(value ?? '').trim().slice(0, max);

const isValidId = (id) => mongoose.isValidObjectId(id);

const escapeRegex = (text) =>
    String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function findOwnEvent(id, orgId) {
    if (!isValidId(id)) return null;
    return Event.findOne({ _id: id, orgId });
}

function withRemaining(ticket) {
    const data = ticket.toObject();

    return {
        ...data,
        remaining: Math.max(0, data.quantity - data.sold),
    };
}

// List ticket categories for one event
export const listTickets = async (req, res) => {
    try {
        const event = await findOwnEvent(req.params.id, req.orgId);

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const tickets = await Ticket.find({ eventId: event._id }).sort({
            createdAt: 1,
        });

        return res.status(200).json({
            tickets: tickets.map(withRemaining),
        });
    } catch (error) {
        console.error('List Tickets Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

// Add a ticket category
export const createTicket = async (req, res) => {
    try {
        const event = await findOwnEvent(req.params.id, req.orgId);

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        if (event.status === 'cancelled') {
            return res.status(400).json({
                message: 'A cancelled event cannot be edited',
            });
        }

        const name = cleanText(req.body.name, 80);

        if (!name) {
            return res.status(400).json({
                message: 'Ticket category name is required',
            });
        }

        const quantity = Number(req.body.quantity);

        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100000) {
            return res.status(400).json({
                message: 'Quantity must be a whole number between 1 and 100000',
            });
        }

        const duplicate = await Ticket.findOne({
            eventId: event._id,
            name: new RegExp(`^${escapeRegex(name)}$`, 'i'),
        });

        if (duplicate) {
            return res.status(409).json({
                message: 'A ticket category with this name already exists',
            });
        }

        const ticket = await Ticket.create({
            orgId: req.orgId,
            eventId: event._id,
            name,
            description: cleanText(req.body.description, 300),
            quantity,
        });

        return res.status(201).json({
            message: 'Ticket category created successfully',
            ticket: withRemaining(ticket),
        });
    } catch (error) {
        console.error('Create Ticket Error:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'A ticket category with this name already exists',
            });
        }

        return res.status(500).json({ message: 'Server error' });
    }
};

// Edit name, description or capacity
export const updateTicket = async (req, res) => {
    try {
        const event = await findOwnEvent(req.params.id, req.orgId);

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        if (event.status === 'cancelled') {
            return res.status(400).json({
                message: 'A cancelled event cannot be edited',
            });
        }

        if (!isValidId(req.params.ticketId)) {
            return res.status(404).json({ message: 'Ticket category not found' });
        }

        const ticket = await Ticket.findOne({
            _id: req.params.ticketId,
            eventId: event._id,
        });

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket category not found' });
        }

        const { name, description, quantity } = req.body;

        if (name !== undefined) {
            const value = cleanText(name, 80);

            if (!value) {
                return res.status(400).json({
                    message: 'Ticket category name cannot be empty',
                });
            }

            const duplicate = await Ticket.findOne({
                eventId: event._id,
                _id: { $ne: ticket._id },
                name: new RegExp(`^${escapeRegex(value)}$`, 'i'),
            });

            if (duplicate) {
                return res.status(409).json({
                    message: 'A ticket category with this name already exists',
                });
            }

            ticket.name = value;
        }

        if (description !== undefined) {
            ticket.description = cleanText(description, 300);
        }

        if (quantity !== undefined) {
            const value = Number(quantity);

            if (!Number.isInteger(value) || value < 1 || value > 100000) {
                return res.status(400).json({
                    message: 'Quantity must be a whole number between 1 and 100000',
                });
            }

            if (value < ticket.sold) {
                return res.status(400).json({
                    message: `Quantity cannot be less than the ${ticket.sold} already registered`,
                });
            }

            ticket.quantity = value;
        }

        await ticket.save();

        return res.status(200).json({
            message: 'Ticket category updated successfully',
            ticket: withRemaining(ticket),
        });
    } catch (error) {
        console.error('Update Ticket Error:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'A ticket category with this name already exists',
            });
        }

        return res.status(500).json({ message: 'Server error' });
    }
};

// Delete a ticket category only when nobody has registered for it
export const deleteTicket = async (req, res) => {
    try {
        const event = await findOwnEvent(req.params.id, req.orgId);

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        if (event.status === 'cancelled') {
            return res.status(400).json({
                message: 'A cancelled event cannot be edited',
            });
        }

        if (!isValidId(req.params.ticketId)) {
            return res.status(404).json({ message: 'Ticket category not found' });
        }

        const ticket = await Ticket.findOne({
            _id: req.params.ticketId,
            eventId: event._id,
        });

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket category not found' });
        }

        if (ticket.sold > 0) {
            return res.status(400).json({
                message: `This category already has ${ticket.sold} registrations. Reduce its quantity to close it instead.`,
            });
        }

        await ticket.deleteOne();

        return res.status(200).json({
            message: 'Ticket category deleted successfully',
        });
    } catch (error) {
        console.error('Delete Ticket Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};