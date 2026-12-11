import { Image as ImageIcon, Loader2, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { uploadImageFile } from '../lib/image';

export default function ImageUpload({
    label,
    value,
    onChange,
    type = 'event',
    help = 'PNG, JPG or WebP up to 2 MB.',
    disabled = false,
    className = '',
    previewClassName = 'h-20 w-20',
}) {
    const inputRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');

    const handleFile = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';

        if (!file) return;

        setError('');
        setUploading(true);

        try {
            const url = await uploadImageFile(file, type);
            onChange(url);
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className={className}>
            {label && (
                <span className="text-sm font-medium text-slate-700">
                    {label}
                </span>
            )}

            <div className="mt-1 flex items-start gap-4">
                {value ? (
                    <img
                        src={value}
                        alt={label || 'Uploaded image'}
                        className={`${previewClassName} shrink-0 rounded-lg border border-slate-200 bg-slate-50 object-cover`}
                    />
                ) : (
                    <div
                        className={`${previewClassName} flex shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400`}
                    >
                        <ImageIcon className="h-6 w-6" />
                    </div>
                )}

                <div className="min-w-0 flex-1">
                    <input
                        ref={inputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={handleFile}
                        className="hidden"
                        disabled={disabled || uploading}
                    />

                    <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        disabled={disabled || uploading}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {uploading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Upload className="h-4 w-4" />
                        )}
                        {uploading ? 'Uploading...' : value ? 'Replace image' : 'Upload image'}
                    </button>

                    {value && !uploading && (
                        <button
                            type="button"
                            onClick={() => onChange('')}
                            disabled={disabled}
                            className="ml-2 inline-flex items-center gap-1 rounded-lg px-2 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                            <X className="h-4 w-4" />
                            Remove
                        </button>
                    )}

                    <p className="mt-1 text-xs text-slate-500">{help}</p>
                    {error && (
                        <p className="mt-1 text-xs font-medium text-red-600">
                            {error}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
