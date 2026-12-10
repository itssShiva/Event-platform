import bcrypt from 'bcrypt';
import Organization from '../models/organization.model.js';
import generateTokenAndSetCookie from '../services/genToken.js';

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value));
const isPhone = (value) => /^[+]?[\d\s-]{10,15}$/.test(String(value));

// Register a new organization
export const register = async (req, res) => {
    try {
        const { name, email, phone, password, logo, description } = req.body;

        if (!name || !email || !phone || !password) {
            return res.status(400).json({
                message: 'Please provide name, email, phone and password',
            });
        }

        const normalizedEmail = String(email).toLowerCase().trim();

        if (!isEmail(normalizedEmail)) {
            return res.status(400).json({
                message: 'Please provide a valid email',
            });
        }

        if (!isPhone(phone)) {
            return res.status(400).json({
                message: 'Please provide a valid phone number',
            });
        }

        if (String(password).length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters',
            });
        }

        if (logo && !String(logo).startsWith('data:image/')) {
            return res.status(400).json({
                message: 'Logo must be an image file',
            });
        }

        if (logo && String(logo).length > 2800000) {
            return res.status(400).json({
                message: 'Logo is too large. Please use an image under 2 MB.',
            });
        }

        const existingOrganization = await Organization.findOne({
            email: normalizedEmail,
        });

        if (existingOrganization) {
            return res.status(409).json({
                message: 'An account with this email already exists',
            });
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(String(password), salt);

        const organization = await Organization.create({
            name: String(name).trim(),
            email: normalizedEmail,
            phone: String(phone).trim(),
            passwordHash,
            logo: logo || '',
            description: description
                ? String(description).trim().slice(0, 1000)
                : '',
        });

        generateTokenAndSetCookie(organization._id, res);

        return res.status(201).json({
            message: 'Organization registered successfully',
            organization: organization.toSafeObject(),
        });
    } catch (error) {
        console.error('Register Error:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'An account with this email already exists',
            });
        }

        return res.status(500).json({ message: 'Server error' });
    }
};

// Login an existing organization
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Please provide email and password',
            });
        }

        const organization = await Organization.findOne({
            email: String(email).toLowerCase().trim(),
        }).select('+passwordHash');

        if (!organization) {
            return res.status(401).json({
                message: 'Invalid email or password',
            });
        }

        if (!organization.isActive) {
            return res.status(403).json({
                message: 'This account has been deactivated',
            });
        }

        const isMatch = await bcrypt.compare(
            String(password),
            organization.passwordHash
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password',
            });
        }

        generateTokenAndSetCookie(organization._id, res);

        return res.status(200).json({
            message: 'Logged in successfully',
            organization: organization.toSafeObject(),
        });
    } catch (error) {
        console.error('Login Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

// Logout the organization
export const logout = (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production',
    });

    return res.status(200).json({
        message: 'Logged out successfully',
    });
};

// Get the logged-in organization
export const getMe = async (req, res) => {
    try {
        const organization = await Organization.findById(req.orgId);

        if (!organization) {
            return res.status(404).json({
                message: 'Organization not found',
            });
        }

        if (!organization.isActive) {
            return res.status(403).json({
                message: 'This account has been deactivated',
            });
        }

        return res.status(200).json({
            organization: organization.toSafeObject(),
        });
    } catch (error) {
        console.error('Get Me Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

// Update name, phone, description or logo
export const updateProfile = async (req, res) => {
    try {
        const organization = await Organization.findById(req.orgId);

        if (!organization) {
            return res.status(404).json({
                message: 'Organization not found',
            });
        }

        const { name, phone, description, logo } = req.body;

        if (name !== undefined) {
            if (!String(name).trim()) {
                return res.status(400).json({
                    message: 'Organization name cannot be empty',
                });
            }

            organization.name = String(name).trim();
        }

        if (phone !== undefined) {
            if (!isPhone(phone)) {
                return res.status(400).json({
                    message: 'Please provide a valid phone number',
                });
            }

            organization.phone = String(phone).trim();
        }

        if (description !== undefined) {
            organization.description = String(description).trim().slice(0, 1000);
        }

        if (logo !== undefined) {
            if (logo && !String(logo).startsWith('data:image/')) {
                return res.status(400).json({
                    message: 'Logo must be an image file',
                });
            }

            if (logo && String(logo).length > 2800000) {
                return res.status(400).json({
                    message: 'Logo is too large. Please use an image under 2 MB.',
                });
            }

            organization.logo = logo || '';
        }

        await organization.save();

        return res.status(200).json({
            message: 'Profile updated successfully',
            organization: organization.toSafeObject(),
        });
    } catch (error) {
        console.error('Update Profile Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};