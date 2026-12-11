import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { btnPrimary } from '../lib/styles';

export default function NotFound() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                    <CalendarDays className="h-6 w-6" />
                </div>
                <p className="mt-4 text-sm font-semibold text-indigo-600">
                    404
                </p>
                <h1 className="mt-1 text-2xl font-bold text-slate-900">
                    Page not found
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                    The page you are looking for does not exist.
                </p>
                <Link to="/" className={`${btnPrimary} mt-6`}>
                    Go to dashboard
                </Link>
            </div>
        </div>
    );
}
