import {
    CalendarDays,
    Image as ImageIcon,
    Loader2,
    Upload,
    X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import ErrorAlert from '../components/ErrorAlert';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../lib/api';
import { imageFileToDataUrl } from '../lib/image';
import { btnPrimary, inputClass, labelClass } from '../lib/styles';

const phonePattern = /^[+]?[\d\s-]{10,15}$/;

export default function Register() {
    const { organization, loading, register } = useAuth();
    const navigate = useNavigate();
    const logoInputRef = useRef(null);

    const [form, setForm] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        description: '',
    });
    const [logo, setLogo] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [readingLogo, setReadingLogo] = useState(false);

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

    const handleLogo = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';

        if (!file) return;

        setError('');
        setReadingLogo(true);

        try {
            const dataUrl = await imageFileToDataUrl(file);
            setLogo(dataUrl);
        } catch (err) {
            setError(err.message);
        } finally {
            setReadingLogo(false);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');

        if (!phonePattern.test(form.phone.trim())) {
            setError('Please enter a valid phone number.');
            return;
        }

        if (form.password.length < 8) {
            setError('Password must be at least 8 characters.');
            return;
        }

        setSubmitting(true);

        try {
            await register({ ...form, logo });
            navigate('/dashboard', { replace: true });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 sm:py-12">
            <div className="mx-auto w-full max-w-3xl">
                <div className="mb-6 flex items-center justify-between">
                    <Link
                        to="/login"
                        className="flex items-center gap-2 text-xl font-bold text-indigo-600"
                    >
                        <CalendarDays className="h-5 w-5" />
                        Event Platform
                    </Link>
                    <Link
                        to="/login"
                        className="text-sm font-medium text-slate-600 hover:text-slate-900"
                    >
                        Already have an account? Log in
                    </Link>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <h1 className="text-2xl font-bold text-slate-900">
                        Create your organization
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        This account will own your events, forms and
                        participants.
                    </p>

                    <ErrorAlert message={error} className="mt-5" />

                    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="name" className={labelClass}>
                                    Organization name
                                </label>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    required
                                    maxLength={120}
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Acme Events"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label htmlFor="phone" className={labelClass}>
                                    Phone
                                </label>
                                <input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    required
                                    value={form.phone}
                                    onChange={handleChange}
                                    placeholder="+91 98765 43210"
                                    className={inputClass}
                                />
                            </div>
                        </div>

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
                                minLength={8}
                                autoComplete="new-password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="At least 8 characters"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <span className={labelClass}>Organization logo</span>

                            <div className="mt-2 flex items-start gap-4">
                                {logo ? (
                                    <img
                                        src={logo}
                                        alt="Logo preview"
                                        className="h-20 w-20 shrink-0 rounded-lg border border-slate-200 object-cover"
                                    />
                                ) : (
                                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                                        <ImageIcon className="h-7 w-7" />
                                    </div>
                                )}

                                <div className="min-w-0 flex-1">
                                    <input
                                        ref={logoInputRef}
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp,image/gif"
                                        onChange={handleLogo}
                                        className="hidden"
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            logoInputRef.current?.click()
                                        }
                                        disabled={readingLogo}
                                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                                    >
                                        {readingLogo ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <Upload className="h-4 w-4" />
                                        )}
                                        {readingLogo
                                            ? 'Reading...'
                                            : logo
                                              ? 'Replace logo'
                                              : 'Upload logo'}
                                    </button>

                                    {logo && !readingLogo && (
                                        <button
                                            type="button"
                                            onClick={() => setLogo('')}
                                            className="ml-2 inline-flex items-center gap-1 rounded-lg px-2 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                                        >
                                            <X className="h-4 w-4" />
                                            Remove
                                        </button>
                                    )}

                                    <p className="mt-1 text-xs text-slate-500">
                                        PNG, JPG or WebP up to 2 MB.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="description" className={labelClass}>
                                About the organization{' '}
                                <span className="font-normal text-slate-400">
                                    (optional)
                                </span>
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                rows={3}
                                maxLength={1000}
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Tell participants who you are."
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
                            {submitting
                                ? 'Creating account...'
                                : 'Create account'}
                        </button>
                    </form>
                </div>

                <p className="mt-4 text-center text-xs text-slate-500">
                    Already have an account?{' '}
                    <Link
                        to="/login"
                        className="font-medium text-indigo-600 hover:text-indigo-700"
                    >
                        Log in
                    </Link>
                </p>
            </div>
        </div>
    );
}
