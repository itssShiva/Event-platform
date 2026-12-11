import mongoose from 'mongoose';
import Event, { SECTION_TYPES, FIELD_TYPES } from '../models/event.model.js';
import Ticket from '../models/ticket.model.js';
import Registration from '../models/registration.model.js';
import { storeImage } from '../services/image.service.js';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const HEX_PATTERN = /^#[0-9a-f]{6}$/i;
const FONTS = ['sans', 'serif', 'mono'];
const TEMPLATES = ['classic'];

const cleanText = (value, max = 1000) => String(value ?? '').trim().slice(0, max);

const isValidId = (id) => mongoose.isValidObjectId(id);

const escapeRegex = (text) =>
    String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function parseDate(value) {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

function isPastDate(value) {
    const date = new Date(value);
    const dateOnly = Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate()
    );
    const today = new Date();
    const todayOnly = Date.UTC(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
    );

    return dateOnly < todayOnly;
}

function cleanTheme(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
        return { error: 'Theme must be an object' };
    }

    const theme = {};

    if (input.primaryColor !== undefined) {
        if (!HEX_PATTERN.test(String(input.primaryColor))) {
            return { error: 'Primary color must be a hex color like #4f46e5' };
        }
        theme.primaryColor = input.primaryColor;
    }

    if (input.accentColor !== undefined) {
        if (!HEX_PATTERN.test(String(input.accentColor))) {
            return { error: 'Accent color must be a hex color like #eef2ff' };
        }
        theme.accentColor = input.accentColor;
    }

    if (input.font !== undefined) {
        if (!FONTS.includes(input.font)) {
            return { error: 'Font must be sans, serif or mono' };
        }
        theme.font = input.font;
    }

    if (input.template !== undefined) {
        if (!TEMPLATES.includes(input.template)) {
            return { error: 'Invalid template' };
        }
        theme.template = input.template;
    }

    return { value: theme };
}

async function cleanSections(input, orgId) {
    if (!Array.isArray(input)) {
        return { error: 'Sections must be an array' };
    }

    if (input.length > SECTION_TYPES.length) {
        return { error: 'Too many sections' };
    }

    const seen = new Set();
    const sections = [];

    for (const raw of input) {
        const type = String(raw?.type || '');

        if (!SECTION_TYPES.includes(type)) {
            return { error: `Invalid section type: ${type}` };
        }

        if (seen.has(type)) {
            return { error: `Duplicate section: ${type}` };
        }

        seen.add(type);

        const rawItems = Array.isArray(raw?.items) ? raw.items.slice(0, 20) : [];
        const items = [];

        for (const item of rawItems) {
            const image = await storeImage(
                item?.image,
                `event-platform/${orgId}/sections`
            );

            if (image.error) {
                return { error: image.error, status: image.status };
            }

            items.push({
                title: cleanText(item?.title, 200),
                subtitle: cleanText(item?.subtitle, 200),
                description: cleanText(item?.description, 1500),
                image: image.value || '',
                link: cleanText(item?.link, 500),
            });
        }

        sections.push({
            type,
            title: cleanText(raw?.title, 200),
            text: cleanText(raw?.text, 5000),
            items,
            visible: raw?.visible !== false,
        });
    }

    return { value: sections };
}

function cleanFields(input) {
    if (!Array.isArray(input)) {
        return { error: 'Fields must be an array' };
    }

    if (input.length > 30) {
        return { error: 'You can have at most 30 fields' };
    }

    const seenLabels = new Set();
    const fields = [];

    for (const raw of input) {
        const label = cleanText(raw?.label, 120);

        if (!label) {
            return { error: 'Every field needs a label' };
        }

        const labelKey = label.toLowerCase();

        if (seenLabels.has(labelKey)) {
            return { error: `Duplicate field label: ${label}` };
        }

        seenLabels.add(labelKey);

        const type = String(raw?.type || '');

        if (!FIELD_TYPES.includes(type)) {
            return { error: `Invalid field type: ${type}` };
        }

        let options = [];

        if (['select', 'radio', 'checkbox'].includes(type)) {
            const seenOptions = new Set();
            const rawOptions = Array.isArray(raw?.options) ? raw.options : [];

            for (const option of rawOptions.slice(0, 30)) {
                const text = cleanText(option, 100);
                const optionKey = text.toLowerCase();

                if (text && !seenOptions.has(optionKey)) {
                    seenOptions.add(optionKey);
                    options.push(text);
                }
            }

            if (options.length === 0) {
                return { error: `${label} needs at least one option` };
            }
        }

        fields.push({
            label,
            type,
            required: raw?.required === true,
            options,
            placeholder: cleanText(raw?.placeholder, 120),
        });
    }

    return { value: fields };
}

async function generateUniqueSlug(name) {
    const base =
        String(name)
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 60) || 'event';

    let slug = base;
    let counter = 1;

    while (await Event.exists({ slug })) {
        counter += 1;
        slug = `${base}-${counter}`;
    }

    return slug;
}

// Organization dashboard
export const getDashboard = async (req, res) => {
    try {
        const orgId = req.orgId;
        const startOfToday = new Date();
        startOfToday.setUTCHours(0, 0, 0, 0);

        const [
            totalEvents,
            activeEvents,
            totalRegistrations,
            upcomingEvents,
            pastEvents,
            recentRegistrations,
        ] = await Promise.all([
            Event.countDocuments({ orgId }),
            Event.countDocuments({
                orgId,
                status: 'published',
                date: { $gte: startOfToday },
            }),
            Registration.countDocuments({ orgId }),
            Event.find({
                orgId,
                status: { $ne: 'cancelled' },
                date: { $gte: startOfToday },
            })
                .sort({ date: 1 })
                .limit(5)
                .select(
                    'name slug date status category mode venue registeredCount maxRegistrations banner logo'
                ),
            Event.find({
                orgId,
                status: { $ne: 'cancelled' },
                date: { $lt: startOfToday },
            })
                .sort({ date: -1 })
                .limit(5)
                .select(
                    'name slug date status category mode venue registeredCount maxRegistrations banner logo'
                ),
            Registration.find({ orgId })
                .sort({ createdAt: -1 })
                .limit(5)
                .populate('eventId', 'name slug')
                .populate('ticketId', 'name')
                .select('name email code createdAt eventId ticketId'),
        ]);

        return res.status(200).json({
            stats: {
                totalEvents,
                activeEvents,
                totalRegistrations,
            },
            upcomingEvents,
            pastEvents,
            recentRegistrations,
        });
    } catch (error) {
        console.error('Dashboard Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

// List this organization's events
export const listEvents = async (req, res) => {
    try {
        const filter = { orgId: req.orgId };
        const status = String(req.query.status || '').trim();

        if (['draft', 'published', 'unpublished', 'cancelled'].includes(status)) {
            filter.status = status;
        }

        const search = String(req.query.search || '').trim();

        if (search) {
            filter.name = new RegExp(escapeRegex(search), 'i');
        }

        const events = await Event.find(filter)
            .sort({ createdAt: -1 })
            .select('-sections -fields -theme -description');

        return res.status(200).json({ events });
    } catch (error) {
        console.error('List Events Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

// Create a draft event
export const createEvent = async (req, res) => {
    try {
        const { name, date } = req.body;

        if (!name || !String(name).trim()) {
            return res.status(400).json({ message: 'Event name is required' });
        }

        const eventDate = parseDate(date);

        if (!eventDate) {
            return res.status(400).json({ message: 'A valid event date is required' });
        }

        if (isPastDate(eventDate)) {
            return res.status(400).json({
                message:
                    'Event date cannot be in the past. Choose today or a future date.',
            });
        }

        const startTime = cleanText(req.body.startTime, 5);
        const endTime = cleanText(req.body.endTime, 5);

        if (startTime && !TIME_PATTERN.test(startTime)) {
            return res.status(400).json({
                message: 'Start time must use the HH:MM format',
            });
        }

        if (endTime && !TIME_PATTERN.test(endTime)) {
            return res.status(400).json({
                message: 'End time must use the HH:MM format',
            });
        }

        if (req.body.mode && !['online', 'offline'].includes(req.body.mode)) {
            return res.status(400).json({
                message: 'Mode must be online or offline',
            });
        }

        const banner = await storeImage(
            req.body.banner,
            `event-platform/${req.orgId}/events`
        );

        if (banner.error) {
            return res.status(banner.status || 400).json({
                message: banner.error,
            });
        }

        const logo = await storeImage(
            req.body.logo,
            `event-platform/${req.orgId}/events`
        );

        if (logo.error) {
            return res.status(logo.status || 400).json({
                message: logo.error,
            });
        }

        const slug = await generateUniqueSlug(name);

        const event = await Event.create({
            orgId: req.orgId,
            name: cleanText(name, 150),
            slug,
            description: cleanText(req.body.description, 5000),
            category: cleanText(req.body.category, 80) || 'General',
            date: eventDate,
            startTime,
            endTime,
            venue: cleanText(req.body.venue, 300),
            mode: req.body.mode === 'online' ? 'online' : 'offline',
            organizerName: cleanText(req.body.organizerName, 150),
            organizerContact: cleanText(req.body.organizerContact, 150),
            banner: banner.value || '',
            logo: logo.value || '',
        });

        return res.status(201).json({
            message: 'Event created successfully',
            event,
        });
    } catch (error) {
        console.error('Create Event Error:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'That event name is already in use. Please try a slightly different name.',
            });
        }

        return res.status(500).json({ message: 'Server error' });
    }
};

// Get one event belonging to this organization
export const getEvent = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const event = await Event.findOne({
            _id: req.params.id,
            orgId: req.orgId,
        });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        return res.status(200).json({ event });
    } catch (error) {
        console.error('Get Event Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

// Update details, media, theme, capacity or registration window
export const updateEvent = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const event = await Event.findOne({
            _id: req.params.id,
            orgId: req.orgId,
        });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        if (event.status === 'cancelled') {
            return res.status(400).json({
                message: 'A cancelled event cannot be edited',
            });
        }

        const {
            name,
            description,
            category,
            date,
            startTime,
            endTime,
            venue,
            mode,
            organizerName,
            organizerContact,
            regOpen,
            regStart,
            regEnd,
            maxRegistrations,
            theme,
            banner,
            logo,
        } = req.body;

        if (name !== undefined) {
            if (!String(name).trim()) {
                return res.status(400).json({
                    message: 'Event name cannot be empty',
                });
            }

            event.name = cleanText(name, 150);
        }

        if (description !== undefined) {
            event.description = cleanText(description, 5000);
        }

        if (category !== undefined) {
            event.category = cleanText(category, 80) || 'General';
        }

        if (date !== undefined) {
            const eventDate = parseDate(date);

            if (!eventDate) {
                return res.status(400).json({
                    message: 'A valid event date is required',
                });
            }

            const currentDate = event.date
                ? new Date(event.date).toISOString().slice(0, 10)
                : null;
            const nextDate = eventDate.toISOString().slice(0, 10);

            if (currentDate !== nextDate && isPastDate(eventDate)) {
                return res.status(400).json({
                    message:
                        'Event date cannot be in the past. Choose today or a future date.',
                });
            }

            event.date = eventDate;
        }

        if (startTime !== undefined) {
            const value = cleanText(startTime, 5);

            if (value && !TIME_PATTERN.test(value)) {
                return res.status(400).json({
                    message: 'Start time must use the HH:MM format',
                });
            }

            event.startTime = value;
        }

        if (endTime !== undefined) {
            const value = cleanText(endTime, 5);

            if (value && !TIME_PATTERN.test(value)) {
                return res.status(400).json({
                    message: 'End time must use the HH:MM format',
                });
            }

            event.endTime = value;
        }

        if (venue !== undefined) {
            event.venue = cleanText(venue, 300);
        }

        if (mode !== undefined) {
            if (!['online', 'offline'].includes(mode)) {
                return res.status(400).json({
                    message: 'Mode must be online or offline',
                });
            }

            event.mode = mode;
        }

        if (organizerName !== undefined) {
            event.organizerName = cleanText(organizerName, 150);
        }

        if (organizerContact !== undefined) {
            event.organizerContact = cleanText(organizerContact, 150);
        }

        if (regOpen !== undefined) {
            event.regOpen = regOpen === true;
        }

        if (regStart !== undefined) {
            if (regStart === null || regStart === '') {
                event.regStart = null;
            } else {
                const value = parseDate(regStart);

                if (!value) {
                    return res.status(400).json({
                        message: 'Registration start date is invalid',
                    });
                }

                event.regStart = value;
            }
        }

        if (regEnd !== undefined) {
            if (regEnd === null || regEnd === '') {
                event.regEnd = null;
            } else {
                const value = parseDate(regEnd);

                if (!value) {
                    return res.status(400).json({
                        message: 'Registration end date is invalid',
                    });
                }

                event.regEnd = value;
            }
        }

        if (
            event.regStart &&
            event.regEnd &&
            event.regStart.getTime() >= event.regEnd.getTime()
        ) {
            return res.status(400).json({
                message: 'Registration end date must be after the start date',
            });
        }

        if (maxRegistrations !== undefined) {
            const value = Number(maxRegistrations);

            if (!Number.isInteger(value) || value < 1) {
                return res.status(400).json({
                    message: 'Maximum registrations must be a whole number of at least 1',
                });
            }

            if (value < event.registeredCount) {
                return res.status(400).json({
                    message: `Maximum registrations cannot be less than the ${event.registeredCount} already registered`,
                });
            }

            event.maxRegistrations = value;
        }

        if (theme !== undefined) {
            const result = cleanTheme(theme);

            if (result.error) {
                return res.status(400).json({ message: result.error });
            }

            event.theme = {
                ...event.theme.toObject(),
                ...result.value,
            };
        }

        if (banner !== undefined) {
            const result = await storeImage(
                banner,
                `event-platform/${req.orgId}/events`
            );

            if (result.error) {
                return res.status(result.status || 400).json({
                    message: result.error,
                });
            }

            event.banner = result.value || '';
        }

        if (logo !== undefined) {
            const result = await storeImage(
                logo,
                `event-platform/${req.orgId}/events`
            );

            if (result.error) {
                return res.status(result.status || 400).json({
                    message: result.error,
                });
            }

            event.logo = result.value || '';
        }

        await event.save();

        return res.status(200).json({
            message: 'Event updated successfully',
            event,
        });
    } catch (error) {
        console.error('Update Event Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

// Delete an event and its tickets and registrations
export const deleteEvent = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const event = await Event.findOne({
            _id: req.params.id,
            orgId: req.orgId,
        });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        await Promise.all([
            Ticket.deleteMany({ eventId: event._id }),
            Registration.deleteMany({ eventId: event._id }),
        ]);

        await event.deleteOne();

        return res.status(200).json({
            message: 'Event deleted successfully',
        });
    } catch (error) {
        console.error('Delete Event Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

// Replace the landing page sections
export const updateSections = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const event = await Event.findOne({
            _id: req.params.id,
            orgId: req.orgId,
        });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        if (event.status === 'cancelled') {
            return res.status(400).json({
                message: 'A cancelled event cannot be edited',
            });
        }

        const result = await cleanSections(req.body.sections, req.orgId);

        if (result.error) {
            return res.status(result.status || 400).json({
                message: result.error,
            });
        }

        event.sections = result.value;
        await event.save();

        return res.status(200).json({
            message: 'Landing page saved',
            sections: event.sections,
        });
    } catch (error) {
        console.error('Update Sections Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

// Replace the registration form fields
export const updateFields = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const event = await Event.findOne({
            _id: req.params.id,
            orgId: req.orgId,
        });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        if (event.status === 'cancelled') {
            return res.status(400).json({
                message: 'A cancelled event cannot be edited',
            });
        }

        const result = cleanFields(req.body.fields);

        if (result.error) {
            return res.status(400).json({ message: result.error });
        }

        event.fields = result.value;
        await event.save();

        return res.status(200).json({
            message: 'Registration form saved',
            fields: event.fields,
        });
    } catch (error) {
        console.error('Update Fields Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

// Publish the event
export const publishEvent = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const event = await Event.findOne({
            _id: req.params.id,
            orgId: req.orgId,
        });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        if (event.status === 'cancelled') {
            return res.status(400).json({
                message: 'A cancelled event cannot be published',
            });
        }

        const tickets = await Ticket.find({ eventId: event._id });
        const missing = [];

        if (!event.name) missing.push('event name');
        if (!event.description) missing.push('description');
        if (!event.category) missing.push('category');
        if (!event.date) missing.push('date');
        if (!event.startTime) missing.push('start time');
        if (!event.endTime) missing.push('end time');
        if (event.mode === 'offline' && !event.venue) missing.push('venue');
        if (!event.organizerName) missing.push('organizer name');
        if (!event.organizerContact) missing.push('organizer contact');
        if (tickets.length === 0) missing.push('at least one ticket category');
        if (!event.fields.some((field) => field.type === 'email')) {
            missing.push('an email field in the registration form');
        }
        if (event.maxRegistrations < 1) {
            missing.push('a maximum registration limit');
        }
        if (
            event.regStart &&
            event.regEnd &&
            event.regStart.getTime() >= event.regEnd.getTime()
        ) {
            missing.push('a valid registration window');
        }
        if (event.regEnd && event.regEnd.getTime() < Date.now()) {
            missing.push('a registration end date in the future');
        }

        if (missing.length > 0) {
            return res.status(400).json({
                message: `Before publishing, add: ${missing.join(', ')}`,
            });
        }

        event.status = 'published';
        await event.save();

        return res.status(200).json({
            message: 'Event published successfully',
            event,
            publicPath: `/event/${event.slug}`,
        });
    } catch (error) {
        console.error('Publish Event Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

// Unpublish the event
export const unpublishEvent = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const event = await Event.findOne({
            _id: req.params.id,
            orgId: req.orgId,
        });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        if (event.status === 'cancelled') {
            return res.status(400).json({
                message: 'A cancelled event cannot be unpublished',
            });
        }

        event.status = 'unpublished';
        await event.save();

        return res.status(200).json({
            message: 'Event unpublished successfully',
            event,
        });
    } catch (error) {
        console.error('Unpublish Event Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

// Cancel the event
export const cancelEvent = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const event = await Event.findOne({
            _id: req.params.id,
            orgId: req.orgId,
        });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        if (event.status === 'cancelled') {
            return res.status(400).json({ message: 'Event is already cancelled' });
        }

        event.status = 'cancelled';
        event.regOpen = false;
        await event.save();

        return res.status(200).json({
            message: 'Event cancelled successfully',
            event,
        });
    } catch (error) {
        console.error('Cancel Event Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};