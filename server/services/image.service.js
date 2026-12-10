import { getCloudinary } from '../config/cloudinary.js';


const MAX_IMAGE_LENGTH = 2800000;
const IMAGE_PATTERN = /^data:image\/(png|jpe?g|webp|gif);base64,/i;

const fail = (message, status = 400) => ({ error: message, status });

function isCloudinaryUrl(value) {
    try {
        const url = new URL(value);
        return url.protocol === 'https:' && url.hostname === 'res.cloudinary.com';
    } catch {
        return false;
    }
}

export async function storeImage(value, folder) {
    if (value === undefined) {
        return {};
    }

    if (value === null || value === '') {
        return { value: '' };
    }

    if (typeof value !== 'string') {
        return fail('Image must be a valid image file');
    }

    const image = value.trim();

    if (!image) {
        return { value: '' };
    }

    if (isCloudinaryUrl(image)) {
        return { value: image };
    }

    if (!IMAGE_PATTERN.test(image)) {
        return fail('Image must be a PNG, JPG, WebP or GIF file');
    }

    if (image.length > MAX_IMAGE_LENGTH) {
        return fail('Image is too large. Please use an image under 2 MB.');
    }

    const cloudinary = getCloudinary();

    if (!cloudinary) {
        return fail(
            'Image storage is not configured. Add the Cloudinary keys to server/.env.',
            503
        );
    }

    try {
        const result = await cloudinary.uploader.upload(image, {
            folder,
            resource_type: 'image',
        });

        return { value: result.secure_url };
    } catch (error) {
        console.error('Cloudinary Upload Error:', error.message);
        return fail('Could not upload the image. Please try again.', 502);
    }
}
