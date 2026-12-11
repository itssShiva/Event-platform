import {
    CalendarDays,
    CheckCircle2,
    Clock,
    MapPin,
    Printer,
    Ticket as TicketIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Loading from '../components/Loading';
import api, { getErrorMessage } from '../lib/api';
import {
    formatDate,
    formatDateTime,
    formatTimeRange,
} from '../lib/format';
import { btnPrimary, btnSecondary, cardClass } from '../lib/styles';

function answerText(value) {
    if (Array.isArray(value)) return value.join(', ');
    if (value === null || value === undefined || value === '') return '—';
    return String(value);
}

export default function Confirmation() {
    const { code } = useParams();

    const [registration, setRegistration] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;

        setLoading(true);
        setError('');

        api.get(`/public/registrations/${code}`)
            .then(({ data }) => {
                if (active) setRegistration(data.registration);
            })
            .catch((err) => {
                if (active) setError(getErrorMessage(err));
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [code]);

    if (loading) return <Loading label="Loading confirmation..." fullScreen />;

    if (error || !registration) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
                <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                    <h1 className="text-xl font-bold text-slate-900">
                        Registration not found
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        {error && error !== 'Registration not found'
                            ? error
                            : 'We could not find a registration with this code. Check the code and try again.'}
                    </p>
                    <Link to="/" className={`${btnPrimary} mt-6`}>
                        Go to Event Platform
                    </Link>
                </div>
            </div>
        );
    }

    const event = registration.event;

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 print:bg-white sm:py-12">
            <div className="mx-auto max-w-3xl">
                <div className="flex items-center justify-between gap-4 print:hidden">
                    <Link
                        to="/"
                        className="flex items-center gap-2 text-lg font-bold text-slate-900"
                    >
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
                            <CalendarDays className="h-5 w-5" />
                        </span>
                        Event Platform
                    </Link>

                    <button
                        type="button"
                        onClick={() => window.print()}
                        className={btnSecondary}
                    >
                        <Printer className="h-4 w-4" />
                        Print
                    </button>
                </div>

                <div className={`${cardClass} mt-6 print:border-0 print:shadow-none`}>
                    <div className="text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                            <CheckCircle2 className="h-8 w-8" />
                        </div>
                        <h1 className="mt-4 text-2xl font-bold text-slate-900">
                            Registration confirmed
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Your spot has been saved. Keep this code for your
                            records.
                        </p>

                        <div className="mt-5 inline-flex flex-col items-center rounded-xl border border-dashed border-indigo-300 bg-indigo-50 px-8 py-4">
                            <span className="text-xs font-medium uppercase tracking-wide text-indigo-500">
                                Registration code
                            </span>
                            <span className="mt-1 font-mono text-2xl font-bold tracking-wider text-indigo-700">
                                {registration.code}
                            </span>
                        </div>
                    </div>

                    <div className="mt-8 border-t border-slate-100 pt-6">
                        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
                            Participant
                        </h2>
                        <div className="mt-3 grid gap-4 sm:grid-cols-2">
                            <div>
                                <p className="text-xs text-slate-500">Name</p>
                                <p className="font-medium text-slate-900">
                                    {registration.name}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">Email</p>
                                <p className="font-medium text-slate-900">
                                    {registration.email || '—'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">Phone</p>
                                <p className="font-medium text-slate-900">
                                    {registration.phone || '—'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">
                                    Registered at
                                </p>
                                <p className="font-medium text-slate-900">
                                    {formatDateTime(registration.createdAt)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {event && (
                        <div className="mt-8 border-t border-slate-100 pt-6">
                            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
                                Event
                            </h2>

                            <div className="mt-3 flex items-start gap-4">
                                {event.logo ? (
                                    <img
                                        src={event.logo}
                                        alt={event.name}
                                        className="h-16 w-16 rounded-lg border border-slate-200 object-cover"
                                    />
                                ) : (
                                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-500">
                                        <CalendarDays className="h-7 w-7" />
                                    </div>
                                )}
                                <div>
                                    <h3 className="text-lg font-semibold text-slate-900">
                                        {event.name}
                                    </h3>
                                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                                        <span className="inline-flex items-center gap-1.5">
                                            <CalendarDays className="h-4 w-4 text-slate-400" />
                                            {formatDate(event.date)}
                                        </span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <Clock className="h-4 w-4 text-slate-400" />
                                            {formatTimeRange(
                                                event.startTime,
                                                event.endTime
                                            )}
                                        </span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <MapPin className="h-4 w-4 text-slate-400" />
                                            {event.mode === 'online'
                                                ? 'Online event'
                                                : event.venue ||
                                                  'Venue not set'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700">
                                <TicketIcon className="h-4 w-4 text-slate-400" />
                                Ticket category:{' '}
                                <span className="font-semibold">
                                    {registration.ticket?.name || '—'}
                                </span>
                            </div>

                            {event.slug && (
                                <Link
                                    to={`/event/${event.slug}`}
                                    className="mt-4 inline-flex text-sm font-medium text-indigo-600 hover:text-indigo-700"
                                >
                                    View event page
                                </Link>
                            )}
                        </div>
                    )}

                    {registration.answers?.length > 0 && (
                        <div className="mt-8 border-t border-slate-100 pt-6">
                            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
                                Your answers
                            </h2>
                            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                {registration.answers.map(
                                    (answer, index) => (
                                        <div
                                            key={`${answer.label}-${index}`}
                                            className="rounded-lg border border-slate-200 px-4 py-3"
                                        >
                                            <p className="text-xs text-slate-500">
                                                {answer.label}
                                            </p>
                                            <p className="mt-0.5 whitespace-pre-line text-sm text-slate-800">
                                                {answerText(answer.value)}
                                            </p>
                                        </div>
                                    )
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <p className="mt-4 text-center text-xs text-slate-500 print:hidden">
                    You can open this page again with the same registration
                    code.
                </p>
            </div>
        </div>
    );
}
