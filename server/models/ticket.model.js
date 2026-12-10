import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema(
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
        name: {
            type: String,
            required: [true, 'Ticket category name is required'],
            trim: true,
            maxlength: 80,
        },
        description: { type: String, default: '', trim: true, maxlength: 300 },
        quantity: {
            type: Number,
            required: true,
            min: [1, 'Quantity must be at least 1'],
            max: 100000,
        },
        sold: { type: Number, default: 0, min: 0 },
    },
    { timestamps: true }
);

ticketSchema.index({ eventId: 1, name: 1 }, { unique: true });

const Ticket = mongoose.model('Ticket', ticketSchema);

export default Ticket;