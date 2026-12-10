import { storeImage } from '../services/image.service.js';

const FOLDERS = {
    organization: 'organizations',
    event: 'events',
    section: 'sections',
};

// Upload one image and return its Cloudinary URL.
export const uploadImage = async (req, res) => {
    try {
        if (!req.body.image) {
            return res.status(400).json({
                message: 'Please choose an image to upload',
            });
        }

        const type = Object.hasOwn(FOLDERS, req.body.type)
            ? FOLDERS[req.body.type]
            : 'misc';
        const folder = `event-platform/${req.orgId}/${type}`;
        const result = await storeImage(req.body.image, folder);

        if (result.error) {
            return res.status(result.status || 400).json({
                message: result.error,
            });
        }

        return res.status(201).json({
            message: 'Image uploaded successfully',
            url: result.value,
        });
    } catch (error) {
        console.error('Upload Image Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};
