import {
    ArrowRight,
    CalendarDays,
    CalendarPlus,
    Globe2,
    Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ErrorAlert from '../components/ErrorAlert';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import api, { getErrorMessage } from '../lib/api';
import {
    formatDateTime,
    formatNumber,
    formatShortDate,
} from '../lib/format';
import { btnPrimary } from '../lib/styles';

function StatCard({ label, value, icon: Icon, color }) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">
                    {label}
                </span>
                <span
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${color}`}
                >
                    <Icon className="h-5 w-5" />
                </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
                {formatNumber(value)}
            </p>
        </div>
    );
}

function EventMiniCard({ event }) {
    return (
        <Link
            to={`/events/${event._id}`}
            className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
        >
            {event.banner ? (
                <img
                    src={event.banner}
                    alt=""
                    className="h-14 w-20 shrink-0 rounded-lg object-cover"
                />
            ) : (
                <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-500">
                    <CalendarDays className="h-6 w-6" />
                </div>
            )}

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-semibold text-slate-900 group-hover:text-indigo-700">
                        {event.name}
                    </p>
                    <StatusBadge status={event.status} />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                    {formatShortDate(event.date)} ·{' '}
                    {event.mode === 'online'
                        ? 'Online'
                        : event.venue || 'Venue not set'}
                </p>
            </div>

            <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-indigo-500" />
        </Link>
    );
}

export default function Dashboard() {
    const { organization } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;

        api.get('/events/dashboard')
            .then(({ data: result }) => {
                if (active) setData(result);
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
    }, []);

    if (loading) return <Loading label="Loading your dashboard..." />;

    if (error) {
        return (
            <div>
                <PageHeader title="Dashboard" />
                <ErrorAlert message={error} className="mt-6" />
            </div>
        );
    }

    const stats = data?.stats || {};
    const upcoming = data?.upcomingEvents || [];
    const past = data?.pastEvents || [];
    const recent = data?.recentRegistrations || [];

    return (
        <div>
            <PageHeader
                title={`Welcome back, ${organization?.name || 'there'}`}
                description="Here is what is happening across your events."
                actions={
                    <Link to="/events?new=1" className={btnPrimary}>
                        <CalendarPlus className="h-4 w-4" />
                        Create event
                    </Link>
                }
            />

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <StatCard
                    label="Total events"
                    value={stats.totalEvents}
                    icon={CalendarDays}
                    color="bg-indigo-50 text-indigo-600"
                />
                <StatCard
                    label="Active events"
                    value={stats.activeEvents}
                    icon={Globe2}
                    color="bg-emerald-50 text-emerald-600"
                />
                <StatCard
                    label="Total registrations"
                    value={stats.totalRegistrations}
                    icon={Users}
                    color="bg-amber-50 text-amber-600"
                />
            </div>

            <div className="mt-8 grid gap-6 xl:grid-cols-2">
                <section>
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-slate-900">
                            Upcoming events
                        </h2>
                        <Link
                            to="/events"
                            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                        >
                            View all
                        </Link>
                    </div>

                    <div className="mt-3 space-y-3">
                        {upcoming.length > 0 ? (
                            upcoming.map((event) => (
                                <EventMiniCard
                                    key={event._id}
                                    event={event}
                                />
                            ))
                        ) : (
                            <EmptyState
                                icon={CalendarDays}
                                title="No upcoming events"
                                description="Create your first event to get started."
                                action={
                                    <Link
                                        to="/events?new=1"
                                        className={btnPrimary}
                                    >
                                        Create event
                                    </Link>
                                }
                            />
                        )}
                    </div>
                </section>

                <section>
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-slate-900">
                            Past events
                        </h2>
                    </div>

                    <div className="mt-3 space-y-3">
                        {past.length > 0 ? (
                            past.map((event) => (
                                <EventMiniCard
                                    key={event._id}
                                    event={event}
                                />
                            ))
                        ) : (
                            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
                                <p className="text-sm text-slate-500">
                                    Past events will appear here.
                                </p>
                            </div>
                        )}
                    </div>
                </section>
            </div>

            <section className="mt-8">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Recent registrations
                    </h2>
                </div>

                {recent.length > 0 ? (
                    <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200 text-sm">
                                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3">
                                            Participant
                                        </th>
                                        <th className="px-5 py-3">Event</th>
                                        <th className="px-5 py-3">Ticket</th>
                                        <th className="px-5 py-3">Code</th>
                                        <th className="px-5 py-3">Registered</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {recent.map((registration) => (
                                        <tr
                                            key={registration._id}
                                            className="hover:bg-slate-50"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="font-medium text-slate-900">
                                                    {registration.name}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {registration.email}
                                                </p>
                                            </td>
                                            <td className="px-5 py-4 text-slate-600">
                                                {registration.eventId?.name ||
                                                    'Deleted event'}
                                            </td>
                                            <td className="px-5 py-4 text-slate-600">
                                                {registration.ticketId?.name ||
                                                    '—'}
                                            </td>
                                            <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-700">
                                                {registration.code}
                                            </td>
                                            <td className="px-5 py-4 text-xs text-slate-500">
                                                {formatDateTime(
                                                    registration.createdAt
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
                        <p className="text-sm text-slate-500">
                            No registrations yet. Publish an event and share its
                            public link.
                        </p>
                    </div>
                )}
            </section>
        </div>
    );
}
