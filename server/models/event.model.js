import mongoose from 'mongoose';

export const SECTION_TYPES = [
    'about',
    'schedule',
    'speakers',
    'sponsors',
    'venue',
    'faqs',
    'contact',
];

export const FIELD_TYPES = [
    'text',
    'textarea',
    'email',
    'phone',
    'number',
    'select',
    'radio',
    'checkbox',
    'date',
];

const sectionItemSchema = new mongoose.Schema(
    {
        title: { type: String, default: '', trim: true, maxlength: 200 },
        subtitle: { type: String, default: '', trim: true, maxlength: 200 },
        description: { type: String, default: '', trim: true, maxlength: 1500 },
        image: { type: String, default: '' },
        link: { type: String, default: '', trim: true, maxlength: 500 },
    },
    { _id: true }
);

const sectionSchema = new mongoose.Schema(
    {
        type: { type: String, enum: SECTION_TYPES, required: true },
        title: { type: String, default: '', trim: true, maxlength: 200 },
        text: { type: String, default: '', trim: true, maxlength: 5000 },
        items: { type: [sectionItemSchema], default: [] },
        visible: { type: Boolean, default: true },
    },
    { _id: true }
);

const fieldSchema = new mongoose.Schema(
    {
        label: {
            type: String,
            required: [true, 'Field label is required'],
            trim: true,
            maxlength: 120,
        },
        type: { type: String, enum: FIELD_TYPES, required: true },
        required: { type: Boolean, default: false },
        options: { type: [String], default: [] },
        placeholder: { type: String, default: '', trim: true, maxlength: 120 },
    },
    { _id: true }
);

const defaultSections = () => [
    { type: 'about', title: 'About the Event', text: '', items: [] },
    { type: 'schedule', title: 'Event Schedule', text: '', items: [] },
    { type: 'speakers', title: 'Speakers & Guests', text: '', items: [] },
    { type: 'sponsors', title: 'Sponsors', text: '', items: [] },
    { type: 'venue', title: 'Venue Details', text: '', items: [] },
    { type: 'faqs', title: 'FAQs', text: '', items: [] },
    { type: 'contact', title: 'Contact Information', text: '', items: [] },
];

const defaultFields = () => [
    {
        label: 'Full Name',
        type: 'text',
        required: true,
        placeholder: 'Your full name',
    },
    {
        label: 'Email',
        type: 'email',
        required: true,
        placeholder: 'you@example.com',
    },
    {
        label: 'Phone',
        type: 'phone',
        required: true,
        placeholder: '+91 98765 43210',
    },
];

const eventSchema = new mongoose.Schema(
    {
        orgId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Organization',
            required: true,
            index: true,
        },
        name: {
            type: String,
            required: [true, 'Event name is required'],
            trim: true,
            maxlength: 150,
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        description: { type: String, default: '', trim: true, maxlength: 5000 },
        category: { type: String, default: 'General', trim: true, maxlength: 80 },
        date: { type: Date, required: [true, 'Event date is required'] },
        startTime: { type: String, default: '', trim: true, maxlength: 5 },
        endTime: { type: String, default: '', trim: true, maxlength: 5 },
        venue: { type: String, default: '', trim: true, maxlength: 300 },
        mode: {
            type: String,
            enum: ['offline', 'online'],
            default: 'offline',
        },
        organizerName: { type: String, default: '', trim: true, maxlength: 150 },
        organizerContact: { type: String, default: '', trim: true, maxlength: 150 },
        banner: { type: String, default: '' },
        logo: { type: String, default: '' },
        status: {
            type: String,
            enum: ['draft', 'published', 'unpublished', 'cancelled'],
            default: 'draft',
            index: true,
        },
        regOpen: { type: Boolean, default: true },
        regStart: { type: Date, default: null },
        regEnd: { type: Date, default: null },
        maxRegistrations: {
            type: Number,
            default: 100,
            min: [1, 'Maximum registrations must be at least 1'],
        },
        registeredCount: { type: Number, default: 0, min: 0 },
        theme: {
            primaryColor: { type: String, default: '#4f46e5' },
            accentColor: { type: String, default: '#eef2ff' },
            font: {
                type: String,
                enum: ['sans', 'serif', 'mono'],
                default: 'sans',
            },
            template: {
                type: String,
                enum: ['classic'],
                default: 'classic',
            },
        },
        sections: { type: [sectionSchema], default: defaultSections },
        fields: { type: [fieldSchema], default: defaultFields },
    },
    { timestamps: true }
);

eventSchema.index({ orgId: 1, date: -1 });

const Event = mongoose.model('Event', eventSchema);

export default Event;