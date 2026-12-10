import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Organization name is required'],
            trim: true,
            maxlength: [120, 'Organization name cannot exceed 120 characters'],
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
        },
        phone: {
            type: String,
            required: [true, 'Phone number is required'],
            trim: true,
        },
        passwordHash: {
            type: String,
            required: [true, 'Password is required'],
            select: false,
        },
        logo: {
            type: String,
            default: '',
        },
        description: {
            type: String,
            default: '',
            maxlength: [1000, 'Description cannot exceed 1000 characters'],
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

// Never send the password hash to the client.
organizationSchema.methods.toSafeObject = function () {
    return {
        _id: this._id,
        name: this.name,
        email: this.email,
        phone: this.phone,
        logo: this.logo,
        description: this.description,
        createdAt: this.createdAt,
    };
};

const Organization = mongoose.model('Organization', organizationSchema);

export default Organization;