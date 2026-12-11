import {
    CalendarDays,
    Clock,
    Loader2,
    MapPin,
    Ticket as TicketIcon,
    Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ErrorAlert from '../components/ErrorAlert';
import EventSections from '../components/EventSections';
import FieldRenderer from '../components/FieldRenderer';
import Loading from '../components/Loading';
import api, { getErrorMessage } from '../lib/api';
import {
    formatDate,
    formatNumber,
    formatTimeRange,
} from '../lib/format';
import { btnPrimary } from '../lib/styles';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+]?[\d\s-]{10,15}$/;

const fontFamilies = {
    sans: 'Inter, ui-sans-serif, system-ui, sans-serif',
    serif: 'Georgia, Cambria, "Times New Roman", serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
};

export default function PublicEvent() {
    const { slug } = useParams();
    const navigate = useNavigate();

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [ticketId, setTicketId] = useState('');
    const [answers, setAnswers] = useState({});
    const [fieldErrors, setFieldErrors] = useState({});
    const [submitError, setSubmitError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        let active = true;

        setLoading(true);
        setError('');
        setEvent(null);

        api.get(`/public/events/${slug}`)
            .then(({ data }) => {
                if (active) setEvent(data.event);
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
    }, [slug]);

    useEffect(() => {
        if (!event) return;

        const firstAvailable =
            event.tickets.find((ticket) => ticket.remaining > 0) ||
            event.tickets[0];

        setTicketId(firstAvailable?._id || '');
        setAnswers({});
        setFieldErrors({});
        setSubmitError('');

        document.title = `${event.name} · Event Platform`;

        return () => {
            document.title = 'Event Platform';
        };
    }, [event]);

    const handleFieldChange = (fieldId, value) => {
        setAnswers((current) => ({ ...current, [fieldId]: value }));
        setFieldErrors((current) => {
            if (!current[fieldId]) return current;
            const next = { ...current };
            delete next[fieldId];
            return next;
        });
    };

    const validate = () => {
        const next = {};

        for (const field of event.fields) {
            const value = answers[field._id];
            const empty = Array.isArray(value)
                ? value.length === 0
                : !String(value ?? '').trim();

            if (field.required && empty) {
                next[field._id] = 'This field is required.';
                continue;
            }

            if (empty) continue;

            if (field.type === 'email' && !EMAIL_PATTERN.test(String(value))) {
                next[field._id] = 'Enter a valid email address.';
            }

            if (field.type === 'phone' && !PHONE_PATTERN.test(String(value))) {
                next[field._id] = 'Enter a valid phone number.';
            }

            if (field.type === 'number' && Number.isNaN(Number(value))) {
                next[field._id] = 'Enter a valid number.';
            }
        }

        return next;
    };

    const handleSubmit = async (submitEvent) => {
        submitEvent.preventDefault();
        setSubmitError('');

        if (!ticketId) {
            setSubmitError('Please choose a ticket category.');
            return;
        }

        const nextErrors = validate();

        if (Object.keys(nextErrors).length > 0) {
            setFieldErrors(nextErrors);
            return;
        }

        setSubmitting(true);

        try {
            const payload = event.fields.map((field) => ({
                fieldId: field._id,
                value:
                    answers[field._id] ??
                    (field.type === 'checkbox' ? [] : ''),
            }));

            const { data } = await api.post(
                `/public/events/${slug}/register`,
                {
                    ticketId,
                    answers: payload,
                }
            );

            navigate(`/confirmation/${data.registration.code}`, {
                replace: true,
            });
        } catch (err) {
            setSubmitError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <Loading label="Loading event..." fullScreen />;

    if (error || !event) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
                <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                        <CalendarDays className="h-6 w-6" />
                    </div>
                    <h1 className="mt-4 text-xl font-bold text-slate-900">
                        Event not available
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        {error ||
                            'This event does not exist or is not published.'}
                    </p>
                </div>
            </div>
        );
    }

    const color = event.theme?.primaryColor || '#4f46e5';
    const fontFamily = fontFamilies[event.theme?.font] || fontFamilies.sans;

    return (
        <div
            className="min-h-screen bg-slate-50"
            style={{ fontFamily }}
        >
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
                    <span className="flex items-center gap-2 text-base font-bold text-slate-900">
                        <span
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-white"
                            style={{ backgroundColor: color }}
                        >
                            <CalendarDays className="h-4 w-4" />
                        </span>
                        {event.organizerName || 'Event Platform'}
                    </span>

                    <a
                        href="#register"
                        className="text-sm font-semibold"
                        style={{ color }}
                    >
                        Register
                    </a>
                </div>
            </header>

            <section className="relative overflow-hidden bg-slate-900 text-white">
                {event.banner ? (
                    <>
                        <img
                            src={event.banner}
                            alt=""
                            className="absolute inset-0 h-full w-full object-cover opacity-35"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-900/30" />
                    </>
                ) : (
                    <div
                        className="absolute inset-0"
                        style={{
                            background: `linear-gradient(135deg, ${color}, #0f172a)`,
                        }}
                    />
                )}

                <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
                    <div className="flex flex-wrap items-center gap-3">
                        {event.logo && (
                            <img
                                src={event.logo}
                                alt={event.name}
                                className="h-16 w-16 rounded-xl border border-white/20 object-cover shadow-lg"
                            />
                        )}
                        <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide backdrop-blur">
                            {event.category || 'Event'}
                        </span>
                    </div>

                    <h1 className="mt-5 max-w-4xl text-3xl font-bold leading-tight sm:text-5xl">
                        {event.name}
                    </h1>

                    {event.description && (
                        <p className="mt-4 max-w-3xl whitespace-pre-line text-sm leading-7 text-slate-200 sm:text-base">
                            {event.description}
                        </p>
                    )}

                    <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4 text-sm text-slate-100">
                        <span className="inline-flex items-center gap-2">
                            <CalendarDays className="h-4 w-4" />
                            {formatDate(event.date)}
                        </span>
                        <span className="inline-flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            {formatTimeRange(
                                event.startTime,
                                event.endTime
                            )}
                        </span>
                        <span className="inline-flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            {event.mode === 'online'
                                ? 'Online event'
                                : event.venue || 'Venue not set'}
                        </span>
                        <span className="inline-flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            {formatNumber(event.seatsRemaining)} seats left
                        </span>
                    </div>

                    <a
                        href="#register"
                        className="mt-8 inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-90"
                        style={{ backgroundColor: color }}
                    >
                        Register for this event
                    </a>
                </div>
            </section>

            <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
                <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px]">
                    <aside className="order-1 lg:order-2 lg:sticky lg:top-6 lg:self-start">
                        <div
                            id="register"
                            className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg"
                        >
                            <div className="flex items-center gap-2">
                                <TicketIcon
                                    className="h-5 w-5"
                                    style={{ color }}
                                />
                                <h2 className="text-xl font-bold text-slate-900">
                                    Register
                                </h2>
                            </div>
                            <p className="mt-1 text-sm text-slate-500">
                                Registration is free. Choose a ticket category
                                and fill in your details.
                            </p>

                            {!event.registrationOpen ? (
                                <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                                    {event.registrationMessage ||
                                        'Registrations are currently closed.'}
                                </div>
                            ) : (
                                <form
                                    onSubmit={handleSubmit}
                                    className="mt-5 space-y-5"
                                >
                                    <div>
                                        <span className="text-sm font-medium text-slate-700">
                                            Ticket category
                                        </span>

                                        {event.tickets.length === 0 ? (
                                            <p className="mt-2 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-500">
                                                Ticket categories are not
                                                available yet.
                                            </p>
                                        ) : (
                                            <div className="mt-2 space-y-2">
                                                {event.tickets.map((ticket) => (
                                                    <label
                                                        key={ticket._id}
                                                        className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition ${
                                                            ticket.remaining ===
                                                            0
                                                                ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
                                                                : ticketId ===
                                                                    ticket._id
                                                                  ? 'border-indigo-500 bg-indigo-50'
                                                                  : 'border-slate-200 hover:border-slate-300'
                                                        }`}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="ticketId"
                                                            value={ticket._id}
                                                            checked={
                                                                ticketId ===
                                                                ticket._id
                                                            }
                                                            onChange={() =>
                                                                setTicketId(
                                                                    ticket._id
                                                                )
                                                            }
                                                            disabled={
                                                                ticket.remaining ===
                                                                0
                                                            }
                                                            className="mt-0.5 h-4 w-4 border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                                        />
                                                        <span className="flex-1">
                                                            <span className="flex items-center justify-between gap-2">
                                                                <span className="text-sm font-semibold text-slate-900">
                                                                    {
                                                                        ticket.name
                                                                    }
                                                                </span>
                                                                <span className="text-xs text-slate-500">
                                                                    {ticket.remaining ===
                                                                    0
                                                                        ? 'Sold out'
                                                                        : `${formatNumber(ticket.remaining)} left`}
                                                                </span>
                                                            </span>
                                                            {ticket.description && (
                                                                <span className="mt-0.5 block text-xs text-slate-500">
                                                                    {
                                                                        ticket.description
                                                                    }
                                                                </span>
                                                            )}
                                                        </span>
                                                    </label>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {event.fields.length > 0 && (
                                        <div className="border-t border-slate-100 pt-5">
                                            <FieldRenderer
                                                fields={event.fields}
                                                values={answers}
                                                errors={fieldErrors}
                                                onChange={handleFieldChange}
                                            />
                                        </div>
                                    )}

                                    <ErrorAlert message={submitError} />

                                    <button
                                        type="submit"
                                        disabled={
                                            submitting ||
                                            event.tickets.length === 0
                                        }
                                        className={`${btnPrimary} w-full`}
                                        style={{ backgroundColor: color }}
                                    >
                                        {submitting && (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        )}
                                        {submitting
                                            ? 'Registering...'
                                            : 'Complete registration'}
                                    </button>

                                    <p className="text-center text-xs text-slate-500">
                                        You will receive a confirmation code
                                        and email after registering.
                                    </p>
                                </form>
                            )}
                        </div>
                    </aside>

                    <div className="order-2 lg:order-1">
                        <EventSections
                            sections={event.sections}
                            theme={event.theme}
                        />

                        {event.sections.length === 0 && (
                            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                                <p className="text-sm text-slate-500">
                                    More event details will appear here.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <footer className="border-t border-slate-200 bg-white">
                <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                    <p>
                        {event.name}
                        {event.organizerContact
                            ? ` · ${event.organizerContact}`
                            : ''}
                    </p>
                    <p className="text-xs">Powered by Event Platform</p>
                </div>
            </footer>
        </div>
    );
}
