import {
    CalendarDays,
    CalendarPlus,
    ExternalLink,
    MapPin,
    Plus,
    Search,
    Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import CreateEventModal from '../components/CreateEventModal';
import EmptyState from '../components/EmptyState';
import ErrorAlert from '../components/ErrorAlert';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import api, { getErrorMessage } from '../lib/api';
import {
    formatNumber,
    formatShortDate,
} from '../lib/format';
import { btnPrimary, btnSecondary } from '../lib/styles';

const statuses = [
    { value: '', label: 'All statuses' },
    { value: 'draft', label: 'Draft' },
    { value: 'published', label: 'Published' },
    { value: 'unpublished', label: 'Unpublished' },
    { value: 'cancelled', label: 'Cancelled' },
];

function EventCard({ event }) {
    return (
        <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
            <div className="relative h-36 bg-slate-100">
                {event.banner ? (
                    <img
                        src={event.banner}
                        alt=""
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-500 to-slate-900 text-white">
                        <CalendarDays className="h-10 w-10 opacity-70" />
                    </div>
                )}
                <div className="absolute left-3 top-3">
                    <StatusBadge status={event.status} />
                </div>
            </div>

            <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h2 className="truncate text-lg font-semibold text-slate-900">
                            {event.name}
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            {event.category || 'General'}
                        </p>
                    </div>
                </div>

                <div className="mt-4 space-y-2 text-sm text-slate-600">
                    <p className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-slate-400" />
                        {formatShortDate(event.date)}
                    </p>
                    <p className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-slate-400" />
                        {event.mode === 'online'
                            ? 'Online event'
                            : event.venue || 'Venue not set'}
                    </p>
                    <p className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-slate-400" />
                        {formatNumber(event.registeredCount)} /{' '}
                        {formatNumber(event.maxRegistrations)} registered
                    </p>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
                    <Link
                        to={`/events/${event._id}`}
                        className={`${btnPrimary} flex-1`}
                    >
                        Manage
                    </Link>

                    {event.status === 'published' && (
                        <a
                            href={`/event/${event.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className={btnSecondary}
                            title="Open public page"
                        >
                            <ExternalLink className="h-4 w-4" />
                        </a>
                    )}
                </div>
            </div>
        </article>
    );
}

export default function Events() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [status, setStatus] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [search, setSearch] = useState('');
    const [createOpen, setCreateOpen] = useState(false);

    useEffect(() => {
        if (searchParams.get('new') === '1') {
            setCreateOpen(true);
        }
    }, [searchParams]);

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError('');

        api.get('/events', {
            params: {
                status: status || undefined,
                search: search || undefined,
            },
        })
            .then(({ data }) => {
                if (active) setEvents(data.events);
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
    }, [status, search]);

    const closeCreate = () => {
        setCreateOpen(false);

        if (searchParams.get('new')) {
            setSearchParams({}, { replace: true });
        }
    };

    const handleSearch = (event) => {
        event.preventDefault();
        setSearch(searchInput.trim());
    };

    return (
        <div>
            <PageHeader
                title="Events"
                description="Create, build and publish your events."
                actions={
                    <button
                        type="button"
                        onClick={() => setCreateOpen(true)}
                        className={btnPrimary}
                    >
                        <Plus className="h-4 w-4" />
                        New event
                    </button>
                }
            />

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <form
                    onSubmit={handleSearch}
                    className="flex flex-1 items-center gap-2"
                >
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="search"
                            value={searchInput}
                            onChange={(event) =>
                                setSearchInput(event.target.value)
                            }
                            placeholder="Search events by name..."
                            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>
                    <button type="submit" className={btnSecondary}>
                        Search
                    </button>
                </form>

                <select
                    value={status}
                    onChange={(event) => setStatus(event.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-48"
                >
                    {statuses.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </div>

            <ErrorAlert message={error} className="mt-5" />

            {loading ? (
                <Loading label="Loading events..." />
            ) : events.length > 0 ? (
                <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {events.map((event) => (
                        <EventCard key={event._id} event={event} />
                    ))}
                </div>
            ) : (
                <EmptyState
                    className="mt-6"
                    icon={CalendarDays}
                    title={
                        search || status
                            ? 'No events match your filters'
                            : 'No events yet'
                    }
                    description={
                        search || status
                            ? 'Try a different search or status.'
                            : 'Create your first event and start building its page.'
                    }
                    action={
                        <button
                            type="button"
                            onClick={() => setCreateOpen(true)}
                            className={btnPrimary}
                        >
                            <CalendarPlus className="h-4 w-4" />
                            Create event
                        </button>
                    }
                />
            )}

            <CreateEventModal
                open={createOpen}
                onClose={closeCreate}
                onCreated={(event) => navigate(`/events/${event._id}`)}
            />
        </div>
    );
}
