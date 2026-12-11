import {
    AlertTriangle,
    Ban,
    Check,
    CheckCircle2,
    Copy,
    ExternalLink,
    Globe2,
    Loader2,
    Send,
    Trash2,
    XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import ErrorAlert from '../components/ErrorAlert';
import StatusBadge from '../components/StatusBadge';
import api, { getErrorMessage } from '../lib/api';
import {
    btnDanger,
    btnPrimary,
    btnSecondary,
    cardClass,
} from '../lib/styles';

export default function EventPublish() {
    const { event, reloadEvent } = useOutletContext();
    const navigate = useNavigate();

    const [tickets, setTickets] = useState([]);
    const [loadingTickets, setLoadingTickets] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [confirmAction, setConfirmAction] = useState('');
    const [copied, setCopied] = useState(false);
    const [now] = useState(() => Date.now());

    const publicUrl = `${window.location.origin}/event/${event.slug}`;

    useEffect(() => {
        let active = true;
        setLoadingTickets(true);

        api.get(`/events/${event._id}/tickets`)
            .then(({ data }) => {
                if (active) setTickets(data.tickets);
            })
            .catch((err) => {
                if (active) setError(getErrorMessage(err));
            })
            .finally(() => {
                if (active) setLoadingTickets(false);
            });

        return () => {
            active = false;
        };
    }, [event._id]);

    const fields = event.fields || [];
    const hasEmailField = fields.some((field) => field.type === 'email');
    const windowValid =
        !event.regStart ||
        !event.regEnd ||
        new Date(event.regStart).getTime() < new Date(event.regEnd).getTime();
    const endInFuture =
        !event.regEnd || new Date(event.regEnd).getTime() > now;

    const checks = [
        { label: 'Event name', ok: Boolean(event.name) },
        { label: 'Description', ok: Boolean(event.description) },
        { label: 'Category', ok: Boolean(event.category) },
        { label: 'Event date', ok: Boolean(event.date) },
        { label: 'Start and end time', ok: Boolean(event.startTime && event.endTime) },
        {
            label: 'Venue (for offline events)',
            ok: event.mode !== 'offline' || Boolean(event.venue),
        },
        {
            label: 'Organizer name and contact',
            ok: Boolean(event.organizerName && event.organizerContact),
        },
        {
            label: 'At least one ticket category',
            ok: tickets.length > 0,
            hint: 'Add one on the Tickets tab.',
        },
        {
            label: 'Email field in the registration form',
            ok: hasEmailField,
            hint: 'Add an email field on the Registration form tab.',
        },
        {
            label: 'Maximum registration limit',
            ok: Number(event.maxRegistrations) >= 1,
        },
        {
            label: 'Valid registration window',
            ok: windowValid,
            hint: 'The end date must be after the start date.',
        },
        {
            label: 'Registration end date in the future',
            ok: endInFuture,
            hint: 'Update the end date on the Overview tab.',
        },
    ];

    const missing = checks.filter((check) => !check.ok);
    const ready = missing.length === 0 && !loadingTickets;

    const runAction = async (action) => {
        setError('');
        setSuccess('');
        setActionLoading(true);

        try {
            if (action === 'publish') {
                await api.put(`/events/${event._id}/publish`);
                await reloadEvent();
                setSuccess('Event published successfully.');
            }

            if (action === 'unpublish') {
                await api.put(`/events/${event._id}/unpublish`);
                await reloadEvent();
                setSuccess('Event unpublished.');
            }

            if (action === 'cancel') {
                await api.put(`/events/${event._id}/cancel`);
                await reloadEvent();
                setSuccess('Event cancelled.');
            }

            if (action === 'delete') {
                await api.delete(`/events/${event._id}`);
                navigate('/events', { replace: true });
                return;
            }

            setConfirmAction('');
        } catch (err) {
            setError(getErrorMessage(err));
            setConfirmAction('');
        } finally {
            setActionLoading(false);
        }
    };

    const toggleRegistrations = async () => {
        setError('');
        setSuccess('');
        setActionLoading(true);

        try {
            await api.put(`/events/${event._id}`, {
                regOpen: !event.regOpen,
            });
            await reloadEvent();
            setSuccess(
                event.regOpen
                    ? 'Registrations closed.'
                    : 'Registrations opened.'
            );
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setActionLoading(false);
        }
    };

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(publicUrl);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-lg font-semibold text-slate-900">
                    Publish and manage
                </h2>
                <p className="text-sm text-slate-500">
                    Check the requirements, publish the event and share its
                    public link.
                </p>
            </div>

            <ErrorAlert message={error} />

            {success && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    {success}
                </div>
            )}

            <div className="grid gap-6 xl:grid-cols-2">
                <section className={cardClass}>
                    <div className="flex items-center justify-between gap-3">
                        <h3 className="text-base font-semibold text-slate-900">
                            Publish checklist
                        </h3>
                        <StatusBadge status={event.status} />
                    </div>

                    {loadingTickets ? (
                        <p className="mt-4 text-sm text-slate-500">
                            Checking ticket categories...
                        </p>
                    ) : ready ? (
                        <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                            <CheckCircle2 className="h-4 w-4" />
                            Everything required is ready.
                        </div>
                    ) : (
                        <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                            {missing.length} item
                            {missing.length === 1 ? '' : 's'} still need
                            attention before publishing.
                        </div>
                    )}

                    <ul className="mt-4 space-y-2">
                        {checks.map((check) => (
                            <li
                                key={check.label}
                                className="flex items-start gap-2 text-sm"
                            >
                                {check.ok ? (
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                ) : (
                                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                                )}
                                <div>
                                    <span
                                        className={
                                            check.ok
                                                ? 'text-slate-700'
                                                : 'font-medium text-slate-900'
                                        }
                                    >
                                        {check.label}
                                    </span>
                                    {!check.ok && check.hint && (
                                        <p className="text-xs text-slate-500">
                                            {check.hint}
                                        </p>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>

                    <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-5">
                        {event.status !== 'published' &&
                            event.status !== 'cancelled' && (
                                <button
                                    type="button"
                                    onClick={() => runAction('publish')}
                                    disabled={!ready || actionLoading}
                                    className={btnPrimary}
                                >
                                    {actionLoading ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Send className="h-4 w-4" />
                                    )}
                                    Publish event
                                </button>
                            )}

                        {event.status === 'published' && (
                            <button
                                type="button"
                                onClick={() => setConfirmAction('unpublish')}
                                disabled={actionLoading}
                                className={btnSecondary}
                            >
                                <Globe2 className="h-4 w-4" />
                                Unpublish
                            </button>
                        )}

                        {event.status !== 'cancelled' && (
                            <button
                                type="button"
                                onClick={() => setConfirmAction('cancel')}
                                disabled={actionLoading}
                                className={btnSecondary}
                            >
                                <Ban className="h-4 w-4" />
                                Cancel event
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => setConfirmAction('delete')}
                            disabled={actionLoading}
                            className={btnDanger}
                        >
                            <Trash2 className="h-4 w-4" />
                            Delete event
                        </button>
                    </div>
                </section>

                <div className="space-y-6">
                    <section className={cardClass}>
                        <h3 className="text-base font-semibold text-slate-900">
                            Public link
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                            {event.status === 'published'
                                ? 'Anyone with this link can view the event and register.'
                                : 'Publish the event to make this link live.'}
                        </p>

                        <div className="mt-4 flex items-center gap-2">
                            <input
                                type="text"
                                readOnly
                                value={publicUrl}
                                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-600 outline-none"
                            />
                            <button
                                type="button"
                                onClick={copyLink}
                                className={btnSecondary}
                                title="Copy link"
                            >
                                {copied ? (
                                    <Check className="h-4 w-4 text-emerald-600" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </button>
                        </div>

                        {event.status === 'published' && (
                            <a
                                href={`/event/${event.slug}`}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                            >
                                Open public page
                                <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                        )}
                    </section>

                    <section className={cardClass}>
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <h3 className="text-base font-semibold text-slate-900">
                                    Registration status
                                </h3>
                                <p className="mt-1 text-sm text-slate-500">
                                    {event.regOpen
                                        ? 'New registrations are currently accepted.'
                                        : 'New registrations are currently closed.'}
                                </p>
                            </div>

                            <span
                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                    event.regOpen
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-slate-100 text-slate-600'
                                }`}
                            >
                                {event.regOpen ? 'Open' : 'Closed'}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={toggleRegistrations}
                            disabled={
                                actionLoading ||
                                event.status === 'cancelled'
                            }
                            className={`${btnSecondary} mt-4`}
                        >
                            {actionLoading && (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            )}
                            {event.regOpen
                                ? 'Close registrations'
                                : 'Open registrations'}
                        </button>
                    </section>

                    <section className={cardClass}>
                        <h3 className="text-base font-semibold text-slate-900">
                            Capacity
                        </h3>
                        <div className="mt-4 grid grid-cols-2 gap-3">
                            <div className="rounded-lg bg-slate-50 px-4 py-3">
                                <p className="text-xs text-slate-500">
                                    Registered
                                </p>
                                <p className="text-xl font-bold text-slate-900">
                                    {event.registeredCount}
                                </p>
                            </div>
                            <div className="rounded-lg bg-slate-50 px-4 py-3">
                                <p className="text-xs text-slate-500">
                                    Maximum
                                </p>
                                <p className="text-xl font-bold text-slate-900">
                                    {event.maxRegistrations}
                                </p>
                            </div>
                        </div>
                    </section>
                </div>
            </div>

            <ConfirmDialog
                open={Boolean(confirmAction)}
                title={
                    confirmAction === 'delete'
                        ? 'Delete this event?'
                        : confirmAction === 'cancel'
                          ? 'Cancel this event?'
                          : 'Unpublish this event?'
                }
                description={
                    confirmAction === 'delete'
                        ? 'The event, its ticket categories and all registrations will be permanently deleted.'
                        : confirmAction === 'cancel'
                          ? 'The public page will stop accepting registrations and the event cannot be edited afterwards.'
                          : 'The public page will no longer be available until you publish again.'
                }
                confirmLabel={
                    confirmAction === 'delete'
                        ? 'Delete event'
                        : confirmAction === 'cancel'
                          ? 'Cancel event'
                          : 'Unpublish'
                }
                danger={confirmAction !== 'unpublish'}
                onConfirm={() => runAction(confirmAction)}
                onClose={() =>
                    actionLoading ? undefined : setConfirmAction('')
                }
                loading={actionLoading}
            />
        </div>
    );
}
