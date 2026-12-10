import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema(
    {
        fieldId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
        },
        label: { type: String, default: '', trim: true, maxlength: 120 },
        type: { type: String, default: 'text' },
        value: { type: mongoose.Schema.Types.Mixed, default: '' },
    },
    { _id: false }
);

const registrationSchema = new mongoose.Schema(
    {
        orgId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Organization',
            required: true,
            index: true,
        },
        eventId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Event',
            required: true,
            index: true,
        },
        ticketId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Ticket',
            required: true,
            index: true,
        },
        code: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true,
        },
        name: { type: String, default: '', trim: true, maxlength: 200 },
        email: {
            type: String,
            default: '',
            lowercase: true,
            trim: true,
            maxlength: 200,
        },
        phone: { type: String, default: '', trim: true, maxlength: 30 },
        answers: { type: [answerSchema], default: [] },
    },
    { timestamps: true }
);

registrationSchema.index({ eventId: 1, createdAt: -1 });
registrationSchema.index({ eventId: 1, ticketId: 1 });
registrationSchema.index({ orgId: 1, createdAt: -1 });

const Registration = mongoose.model('Registration', registrationSchema);

export default Registration;