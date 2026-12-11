import { CalendarDays, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import ErrorAlert from '../components/ErrorAlert';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../lib/api';
import { btnPrimary, inputClass, labelClass } from '../lib/styles';

export default function Login() {
    const { organization, loading, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
                Checking your session...
            </div>
        );
    }

    if (organization) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleChange = (event) => {
        setForm({ ...form, [event.target.name]: event.target.value });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            await login(form.email, form.password);
            const from = location.state?.from?.pathname || '/dashboard';
            navigate(from, { replace: true });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
            <div className="relative hidden flex-col justify-between overflow-hidden bg-indigo-600 p-12 text-white lg:flex">
                <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
                <span className="relative flex items-center gap-3 text-2xl font-bold">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                        <CalendarDays className="h-6 w-6" />
                    </span>
                    Event Platform
                </span>

                <div className="relative">
                    <h1 className="max-w-lg text-4xl font-bold leading-tight">
                        Build the page. Collect the people.
                    </h1>
                    <p className="mt-4 max-w-md text-base leading-7 text-indigo-100">
                        Create an event, design its landing page, build a
                        registration form and manage every participant from one
                        dashboard.
                    </p>
                </div>

                <p className="relative text-sm text-indigo-200">
                    Organizations · Events · Tickets · Participants
                </p>
            </div>

            <div className="flex items-center justify-center p-6 sm:p-10">
                <div className="w-full max-w-sm">
                    <span className="flex items-center gap-2 text-xl font-bold text-indigo-600 lg:hidden">
                        <CalendarDays className="h-5 w-5" />
                        Event Platform
                    </span>

                    <h2 className="mt-8 text-2xl font-bold text-slate-900 lg:mt-0">
                        Welcome back
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Log in to manage your events and registrations.
                    </p>

                    <ErrorAlert message={error} className="mt-5" />

                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        <div>
                            <label htmlFor="email" className={labelClass}>
                                Email
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                autoComplete="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className={labelClass}>
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                autoComplete="current-password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Your password"
                                className={inputClass}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className={`${btnPrimary} w-full`}
                        >
                            {submitting && (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            )}
                            {submitting ? 'Logging in...' : 'Log in'}
                        </button>
                    </form>

                    <p className="mt-6 text-sm text-slate-600">
                        New here?{' '}
                        <Link
                            to="/register"
                            className="font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                            Create an organization account
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
