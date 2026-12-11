import {
    ArrowLeft,
    Check,
    Copy,
    ExternalLink,
    Eye,
    LayoutTemplate,
    ListChecks,
    Settings2,
    Send,
    Ticket,
    Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useParams } from 'react-router-dom';
import ErrorAlert from '../components/ErrorAlert';
import EventPreviewModal from '../components/EventPreviewModal';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';
import api, { getErrorMessage } from '../lib/api';
import { formatShortDate } from '../lib/format';
import { btnSecondary } from '../lib/styles';

const tabs = [
    { to: '', label: 'Overview', icon: Settings2, end: true },
    { to: 'landing', label: 'Landing page', icon: LayoutTemplate },
    { to: 'form', label: 'Registration form', icon: ListChecks },
    { to: 'tickets', label: 'Tickets', icon: Ticket },
    { to: 'participants', label: 'Participants', icon: Users },
    { to: 'publish', label: 'Publish', icon: Send },
];

function tabClass({ isActive }) {
    return `inline-flex shrink-0 items-center gap-2 border-b-2 px-1 py-3 text-sm font-medium transition ${
        isActive
            ? 'border-indigo-600 text-indigo-700'
            : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
    }`;
}

export default function EventLayout() {
    const { eventId } = useParams();

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [previewOpen, setPreviewOpen] = useState(false);
    const [copied, setCopied] = useState(false);

    const loadEvent = async () => {
        const { data } = await api.get(`/events/${eventId}`);
        setEvent(data.event);
        return data.event;
    };

    useEffect(() => {
        let active = true;

        setLoading(true);
        setError('');

        api.get(`/events/${eventId}`)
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
    }, [eventId]);

    const publicUrl = event
        ? `${window.location.origin}/event/${event.slug}`
        : '';

    const copyPublicUrl = async () => {
        if (!publicUrl) return;

        try {
            await navigator.clipboard.writeText(publicUrl);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    if (loading) return <Loading label="Loading event..." />;

    if (error || !event) {
        return (
            <div>
                <Link
                    to="/events"
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to events
                </Link>
                <ErrorAlert
                    message={error || 'Event not found'}
                    className="mt-6"
                />
            </div>
        );
    }

    return (
        <div>
            <div className="flex flex-col gap-5">
                <Link
                    to="/events"
                    className="inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    <ArrowLeft className="h-4 w-4" />
                    All events
                </Link>

                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                {event.name}
                            </h1>
                            <StatusBadge status={event.status} />
                        </div>
                        <p className="mt-1 text-sm text-slate-500">
                            {formatShortDate(event.date)} ·{' '}
                            {event.mode === 'online'
                                ? 'Online event'
                                : event.venue || 'Venue not set'}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setPreviewOpen(true)}
                            className={btnSecondary}
                        >
                            <Eye className="h-4 w-4" />
                            Preview
                        </button>

                        {event.status === 'published' && (
                            <>
                                <a
                                    href={`/event/${event.slug}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={btnSecondary}
                                >
                                    <ExternalLink className="h-4 w-4" />
                                    View page
                                </a>
                                <button
                                    type="button"
                                    onClick={copyPublicUrl}
                                    className={btnSecondary}
                                    title="Copy public link"
                                >
                                    {copied ? (
                                        <Check className="h-4 w-4 text-emerald-600" />
                                    ) : (
                                        <Copy className="h-4 w-4" />
                                    )}
                                    {copied ? 'Copied' : 'Copy link'}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {event.status === 'cancelled' && (
                <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    This event is cancelled. Its public page is no longer
                    available and its details cannot be edited.
                </div>
            )}

            <nav className="mt-6 flex gap-6 overflow-x-auto border-b border-slate-200">
                {tabs.map((tab) => (
                    <NavLink
                        key={tab.label}
                        to={`/events/${event._id}${tab.to ? `/${tab.to}` : ''}`}
                        end={tab.end}
                        className={tabClass}
                    >
                        <tab.icon className="h-4 w-4" />
                        {tab.label}
                    </NavLink>
                ))}
            </nav>

            <div className="mt-6">
                <Outlet context={{ event, reloadEvent: loadEvent }} />
            </div>

            <EventPreviewModal
                open={previewOpen}
                onClose={() => setPreviewOpen(false)}
                event={event}
            />
        </div>
    );
}
