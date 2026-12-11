import api from './api';

const MAX_FILE_SIZE = 2 * 1024 * 1024;

export function validateImageFile(file) {
    if (!file) {
        throw new Error('Please choose an image.');
    }

    if (!file.type.startsWith('image/')) {
        throw new Error('Please choose an image file.');
    }

    if (file.size > MAX_FILE_SIZE) {
        throw new Error('The image must be smaller than 2 MB.');
    }
}

export function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () =>
            reject(new Error('Could not read that image. Please try again.'));

        reader.readAsDataURL(file);
    });
}

export async function uploadImageFile(file, type = 'event') {
    validateImageFile(file);

    const image = await fileToDataUrl(file);
    const { data } = await api.post('/uploads/image', { image, type });

    return data.url;
}

export async function imageFileToDataUrl(file) {
    validateImageFile(file);
    return fileToDataUrl(file);
}
