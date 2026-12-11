import { Loader2 } from 'lucide-react';

export default function Loading({
    label = 'Loading...',
    fullScreen = false,
    className = '',
}) {
    return (
        <div
            className={`flex items-center justify-center gap-3 text-sm text-slate-500 ${
                fullScreen ? 'min-h-screen' : 'py-16'
            } ${className}`}
        >
            <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
            {label}
        </div>
    );
}
