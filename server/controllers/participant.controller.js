import mongoose from 'mongoose';
import Event from '../models/event.model.js';
import Ticket from '../models/ticket.model.js';
import Registration from '../models/registration.model.js';

const isValidId = (id) => mongoose.isValidObjectId(id);

const escapeRegex = (text) =>
    String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function parseDate(value) {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

async function findOwnEvent(id, orgId) {
    if (!isValidId(id)) return null;
    return Event.findOne({ _id: id, orgId });
}

function buildFilter(query, event) {
    const filter = {
        eventId: event._id,
        orgId: event.orgId,
    };

    const search = String(query.search || '').trim();

    if (search) {
        const pattern = new RegExp(escapeRegex(search), 'i');
        filter.$or = [
            { name: pattern },
            { email: pattern },
            { phone: pattern },
        ];
    }

    if (query.ticketId && isValidId(query.ticketId)) {
        filter.ticketId = query.ticketId;
    }

    const from = parseDate(query.from);
    const to = parseDate(query.to);

    if (from || to) {
        filter.createdAt = {};

        if (from) {
            filter.createdAt.$gte = from;
        }

        if (to) {
            const end = new Date(to);
            end.setUTCHours(23, 59, 59, 999);
            filter.createdAt.$lte = end;
        }
    }

    return filter;
}

function csvCell(value) {
    let text = value === undefined || value === null ? '' : String(value);

    // Prevent spreadsheet formula injection
    if (/^[=+\-@]/.test(text)) {
        text = `'${text}`;
    }

    return `"${text.replace(/"/g, '""')}"`;
}

// Participant list with search, filters, pagination and stats
export const getParticipants = async (req, res) => {
    try {
        const event = await findOwnEvent(req.params.id, req.orgId);

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const page = Math.max(
            1,
            Number.parseInt(req.query.page, 10) || 1
        );

        const limit = Math.min(
            100,
            Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
        );

        const filter = buildFilter(req.query, event);

        const [participants, total, totalRegistrations, tickets] =
            await Promise.all([
                Registration.find(filter)
                    .sort({ createdAt: -1 })
                    .skip((page - 1) * limit)
                    .limit(limit)
                    .populate('ticketId', 'name'),
                Registration.countDocuments(filter),
                Registration.countDocuments({ eventId: event._id }),
                Ticket.find({ eventId: event._id }).sort({ createdAt: 1 }),
            ]);

        return res.status(200).json({
            participants,
            pagination: {
                page,
                limit,
                total,
                pages: Math.max(1, Math.ceil(total / limit)),
            },
            stats: {
                totalRegistrations,
                seatsRemaining: Math.max(
                    0,
                    event.maxRegistrations - totalRegistrations
                ),
                tickets: tickets.map((ticket) => ({
                    _id: ticket._id,
                    name: ticket.name,
                    quantity: ticket.quantity,
                    sold: ticket.sold,
                    remaining: Math.max(0, ticket.quantity - ticket.sold),
                })),
            },
        });
    } catch (error) {
        console.error('Get Participants Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

// Download participants as CSV
export const exportParticipants = async (req, res) => {
    try {
        const event = await findOwnEvent(req.params.id, req.orgId);

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const filter = buildFilter(req.query, event);

        const participants = await Registration.find(filter)
            .sort({ createdAt: -1 })
            .populate('ticketId', 'name');

        const labels = [];
        const seen = new Set();

        const addLabel = (label) => {
            const text = String(label || '').trim();
            const key = text.toLowerCase();

            if (text && !seen.has(key)) {
                seen.add(key);
                labels.push(text);
            }
        };

        event.fields.forEach((field) => addLabel(field.label));
        participants.forEach((participant) => {
            participant.answers.forEach((answer) => addLabel(answer.label));
        });

        const headers = [
            'Registration ID',
            'Name',
            'Email',
            'Phone',
            'Ticket Category',
            'Registered At',
            ...labels,
        ];

        const rows = participants.map((participant) => {
            const answers = new Map(
                participant.answers.map((answer) => [
                    String(answer.label || '').toLowerCase(),
                    answer.value,
                ])
            );

            return [
                participant.code,
                participant.name,
                participant.email,
                participant.phone,
                participant.ticketId?.name || '',
                new Date(participant.createdAt).toISOString(),
                ...labels.map((label) => {
                    const value = answers.get(label.toLowerCase());

                    return Array.isArray(value) ? value.join(', ') : value;
                }),
            ];
        });

        const csv =
            '\uFEFF' +
            [headers, ...rows]
                .map((row) => row.map(csvCell).join(','))
                .join('\r\n');

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader(
            'Content-Disposition',
            `attachment; filename="${event.slug}-participants.csv"`
        );

        return res.send(csv);
    } catch (error) {
        console.error('Export Participants Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};