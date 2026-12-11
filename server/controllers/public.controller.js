import { randomBytes } from 'crypto';
import mongoose from 'mongoose';
import Event from '../models/event.model.js';
import Ticket from '../models/ticket.model.js';
import Registration from '../models/registration.model.js';
import { sendRegistrationEmail } from '../services/mail.service.js';

const isValidId = (id) => mongoose.isValidObjectId(id);

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value));

const isPhone = (value) => /^[+]?[\d\s-]{10,15}$/.test(String(value));

function generateRegistrationCode() {
    return `EVT-${randomBytes(4).toString('hex').toUpperCase()}`;
}

function validateAnswers(fields, submitted) {
    if (!Array.isArray(submitted)) {
        return { error: 'Answers must be an array' };
    }

    if (submitted.length > 50) {
        return { error: 'Too many answers' };
    }

    const values = new Map();

    for (const item of submitted) {
        const fieldId = String(item?.fieldId || '');

        if (!fieldId) {
            return { error: 'Every answer needs a field ID' };
        }

        values.set(fieldId, item?.value);
    }

    const answers = [];

    for (const field of fields) {
        const raw = values.get(String(field._id));
        let value = raw;

        if (field.type === 'checkbox') {
            const list = Array.isArray(value) ? value : value ? [value] : [];
            const cleaned = [];

            for (const option of list) {
                const text = String(option ?? '').trim();

                if (!text) continue;

                if (!field.options.includes(text)) {
                    return {
                        error: `Invalid option for ${field.label}`,
                    };
                }

                if (!cleaned.includes(text)) {
                    cleaned.push(text);
                }
            }

            value = cleaned;
        } else {
            value = String(value ?? '').trim();

            if (
                (field.type === 'select' || field.type === 'radio') &&
                value &&
                !field.options.includes(value)
            ) {
                return {
                    error: `Invalid option for ${field.label}`,
                };
            }

            if (field.type === 'email' && value && !isEmail(value)) {
                return {
                    error: `Enter a valid email for ${field.label}`,
                };
            }

            if (field.type === 'phone' && value && !isPhone(value)) {
                return {
                    error: `Enter a valid phone number for ${field.label}`,
                };
            }

            if (field.type === 'number' && value) {
                const number = Number(value);

                if (Number.isNaN(number)) {
                    return {
                        error: `${field.label} must be a number`,
                    };
                }

                value = number;
            }

            if (field.type === 'date' && value) {
                const date = new Date(value);

                if (Number.isNaN(date.getTime())) {
                    return {
                        error: `${field.label} must be a valid date`,
                    };
                }

                value = String(value).slice(0, 10);
            }

            if (typeof value === 'string') {
                value = value.slice(0, 2000);
            }
        }

        const empty = Array.isArray(value)
            ? value.length === 0
            : value === '';

        if (field.required && empty) {
            return { error: `${field.label} is required` };
        }

        answers.push({
            fieldId: field._id,
            label: field.label,
            type: field.type,
            value,
        });
    }

    const emailAnswer = answers.find(
        (answer) =>
            answer.type === 'email' &&
            typeof answer.value === 'string' &&
            answer.value.trim()
    );

    const phoneAnswer = answers.find(
        (answer) =>
            answer.type === 'phone' &&
            typeof answer.value === 'string' &&
            answer.value.trim()
    );

    const nameAnswer =
        answers.find(
            (answer) =>
                /^full\s*name$/i.test(answer.label) &&
                typeof answer.value === 'string' &&
                answer.value.trim()
        ) ||
        answers.find(
            (answer) =>
                /\bname\b/i.test(answer.label) &&
                typeof answer.value === 'string' &&
                answer.value.trim()
        ) ||
        answers.find(
            (answer) =>
                answer.type === 'text' &&
                typeof answer.value === 'string' &&
                answer.value.trim()
        );

    return {
        answers,
        name: nameAnswer ? nameAnswer.value : 'Participant',
        email: emailAnswer ? emailAnswer.value.toLowerCase() : '',
        phone: phoneAnswer ? phoneAnswer.value : '',
    };
}

function toPublicEvent(event, tickets) {
    const now = new Date();

    const eventSeats = Math.max(
        0,
        event.maxRegistrations - event.registeredCount
    );

    const ticketSeats = tickets.reduce(
        (total, ticket) =>
            total + Math.max(0, ticket.quantity - ticket.sold),
        0
    );

    const seatsRemaining = Math.min(eventSeats, ticketSeats);

    const windowIsOpen =
        (!event.regStart || now >= event.regStart) &&
        (!event.regEnd || now <= event.regEnd);

    const registrationOpen =
        event.status === 'published' &&
        event.regOpen &&
        windowIsOpen &&
        seatsRemaining > 0;

    let registrationMessage = '';

    if (event.status !== 'published') {
        registrationMessage = 'This event is not available.';
    } else if (!event.regOpen) {
        registrationMessage = 'Registrations are closed.';
    } else if (event.regStart && now < event.regStart) {
        registrationMessage = `Registration opens on ${event.regStart.toDateString()}.`;
    } else if (event.regEnd && now > event.regEnd) {
        registrationMessage = 'Registration has ended.';
    } else if (seatsRemaining === 0) {
        registrationMessage = 'All seats are full.';
    }

    const sections = event.sections.filter((section) => {
        if (!section.visible) return false;

        const hasText = String(section.text || '').trim().length > 0;

        const hasItems = section.items.some(
            (item) =>
                String(item.title || '').trim() ||
                String(item.subtitle || '').trim() ||
                String(item.description || '').trim() ||
                item.image ||
                String(item.link || '').trim()
        );

        return hasText || hasItems;
    });

    return {
        _id: event._id,
        name: event.name,
        slug: event.slug,
        description: event.description,
        category: event.category,
        date: event.date,
        startTime: event.startTime,
        endTime: event.endTime,
        venue: event.venue,
        mode: event.mode,
        organizerName: event.organizerName,
        organizerContact: event.organizerContact,
        banner: event.banner,
        logo: event.logo,
        theme: event.theme,
        sections,
        fields: event.fields.map((field) => ({
            _id: field._id,
            label: field.label,
            type: field.type,
            required: field.required,
            options: field.options,
            placeholder: field.placeholder,
        })),
        tickets: tickets.map((ticket) => ({
            _id: ticket._id,
            name: ticket.name,
            description: ticket.description,
            remaining: Math.max(0, ticket.quantity - ticket.sold),
        })),
        seatsRemaining,
        registrationOpen,
        registrationMessage,
    };
}

// Public landing page data
export const getPublicEvent = async (req, res) => {
    try {
        const event = await Event.findOne({
            slug: String(req.params.slug || '').toLowerCase(),
            status: 'published',
        });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const tickets = await Ticket.find({ eventId: event._id }).sort({
            createdAt: 1,
        });

        return res.status(200).json({
            event: toPublicEvent(event, tickets),
        });
    } catch (error) {
        console.error('Get Public Event Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

// Register a visitor
export const registerForEvent = async (req, res) => {
    try {
        const body = req.body || {};

        const event = await Event.findOne({
            slug: String(req.params.slug || '').toLowerCase(),
            status: 'published',
        });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const now = new Date();

        if (!event.regOpen) {
            return res.status(400).json({
                message: 'Registrations are closed',
            });
        }

        if (event.regStart && now < event.regStart) {
            return res.status(400).json({
                message: 'Registration has not started yet',
            });
        }

        if (event.regEnd && now > event.regEnd) {
            return res.status(400).json({
                message: 'Registration has ended',
            });
        }

        if (event.registeredCount >= event.maxRegistrations) {
            return res.status(409).json({ message: 'This event is full' });
        }

        if (!isValidId(body.ticketId)) {
            return res.status(400).json({
                message: 'Please choose a ticket category',
            });
        }

        const ticket = await Ticket.findOne({
            _id: body.ticketId,
            eventId: event._id,
        });

        if (!ticket) {
            return res.status(400).json({
                message: 'Ticket category not found',
            });
        }

        if (ticket.sold >= ticket.quantity) {
            return res.status(409).json({
                message: 'This ticket category is sold out',
            });
        }

        const result = validateAnswers(event.fields, body.answers);

        if (result.error) {
            return res.status(400).json({ message: result.error });
        }

        // Reserve one ticket seat atomically
        const reservedTicket = await Ticket.findOneAndUpdate(
            {
                _id: ticket._id,
                eventId: event._id,
                $expr: { $lt: ['$sold', '$quantity'] },
            },
            { $inc: { sold: 1 } },
            { returnDocument: 'after' }
        );

        if (!reservedTicket) {
            return res.status(409).json({
                message: 'This ticket category is sold out',
            });
        }

        // Reserve one event seat atomically
        const reservedEvent = await Event.findOneAndUpdate(
            {
                _id: event._id,
                $expr: {
                    $lt: ['$registeredCount', '$maxRegistrations'],
                },
            },
            { $inc: { registeredCount: 1 } },
            { returnDocument: 'after' }
        );

        if (!reservedEvent) {
            await Ticket.updateOne(
                { _id: ticket._id },
                { $inc: { sold: -1 } }
            );

            return res.status(409).json({ message: 'This event is full' });
        }

        let registration = null;
        let lastError = null;

        for (let attempt = 0; attempt < 3; attempt += 1) {
            try {
                registration = await Registration.create({
                    orgId: event.orgId,
                    eventId: event._id,
                    ticketId: ticket._id,
                    code: generateRegistrationCode(),
                    name: result.name,
                    email: result.email,
                    phone: result.phone,
                    answers: result.answers,
                });

                break;
            } catch (error) {
                lastError = error;

                if (error.code !== 11000) {
                    break;
                }
            }
        }

        if (!registration) {
            await Promise.all([
                Ticket.updateOne(
                    { _id: ticket._id },
                    { $inc: { sold: -1 } }
                ),
                Event.updateOne(
                    { _id: event._id },
                    { $inc: { registeredCount: -1 } }
                ),
            ]);

            console.error('Create Registration Error:', lastError);

            return res.status(500).json({
                message: 'Could not complete registration. Please try again.',
            });
        }

        try {
            await sendRegistrationEmail({
                to: result.email,
                name: result.name,
                eventName: event.name,
                eventDate: event.date.toDateString(),
                venue: event.venue,
                ticketName: ticket.name,
                code: registration.code,
            });
        } catch (emailError) {
            console.error(
                'Confirmation Email Error:',
                emailError.message
            );
        }

        return res.status(201).json({
            message: 'Registration successful',
            registration: {
                code: registration.code,
                name: registration.name,
                email: registration.email,
                ticket: {
                    _id: ticket._id,
                    name: ticket.name,
                },
                event: {
                    name: event.name,
                    slug: event.slug,
                    date: event.date,
                    startTime: event.startTime,
                    endTime: event.endTime,
                    venue: event.venue,
                    mode: event.mode,
                },
            },
        });
    } catch (error) {
        console.error('Public Registration Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

// Confirmation page lookup
export const getRegistrationByCode = async (req, res) => {
    try {
        const code = String(req.params.code || '').trim().toUpperCase();

        if (!code) {
            return res.status(404).json({
                message: 'Registration not found',
            });
        }

        const registration = await Registration.findOne({ code })
            .populate(
                'eventId',
                'name slug date startTime endTime venue mode banner logo'
            )
            .populate('ticketId', 'name');

        if (!registration) {
            return res.status(404).json({
                message: 'Registration not found',
            });
        }

        return res.status(200).json({
            registration: {
                code: registration.code,
                name: registration.name,
                email: registration.email,
                phone: registration.phone,
                answers: registration.answers,
                event: registration.eventId,
                ticket: registration.ticketId,
                createdAt: registration.createdAt,
            },
        });
    } catch (error) {
        console.error('Get Registration Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};