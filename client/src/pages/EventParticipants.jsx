import {
    CalendarDays,
    Download,
    Eye,
    Loader2,
    Search,
    Ticket as TicketIcon,
    Users,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ErrorAlert from '../components/ErrorAlert';
import Loading from '../components/Loading';
import Modal from '../components/Modal';
import api, { getErrorMessage } from '../lib/api';
import { formatDateTime, formatNumber } from '../lib/format';
import {
    btnPrimary,
    btnSecondary,
    cardClass,
    inputClass,
} from '../lib/styles';

const emptyFilters = {
    search: '',
    ticketId: '',
    from: '',
    to: '',
};

function answerText(value) {
    if (Array.isArray(value)) return value.join(', ');
    if (value === null || value === undefined || value === '') return '—';
    return String(value);
}

export default function EventParticipants() {
    const { event } = useOutletContext();
    const base = `/events/${event._id}/participants`;

    const [participants, setParticipants] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        pages: 1,
        total: 0,
        limit: 20,
    });
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [filters, setFilters] = useState(emptyFilters);
    const [page, setPage] = useState(1);
    const [selected, setSelected] = useState(null);
    const [exporting, setExporting] = useState(false);
    const [exportError, setExportError] = useState('');

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError('');

        api.get(base, {
            params: {
                ...filters,
                page,
                limit: 20,
            },
        })
            .then(({ data }) => {
                if (!active) return;
                setParticipants(data.participants);
                setPagination(data.pagination);
                setStats(data.stats);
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
    }, [base, filters, page]);

    const applySearch = (submitEvent) => {
        submitEvent.preventDefault();
        setPage(1);
        setFilters((current) => ({ ...current, search: searchInput.trim() }));
    };

    const updateFilter = (key, value) => {
        setPage(1);
        setFilters((current) => ({ ...current, [key]: value }));
    };

    const resetFilters = () => {
        setSearchInput('');
        setPage(1);
        setFilters(emptyFilters);
    };

    const handleExport = async () => {
        setExporting(true);
        setExportError('');

        try {
            const { data } = await api.get(`${base}/export`, {
                params: filters,
                responseType: 'blob',
            });

            const url = URL.createObjectURL(data);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${event.slug}-participants.csv`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
        } catch (err) {
            setExportError(
                err.response?.data?.message ||
                    'Could not export participants. Please try again.'
            );
        } finally {
            setExporting(false);
        }
    };

    const hasFilters =
        filters.search || filters.ticketId || filters.from || filters.to;

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                        Participants
                    </h2>
                    <p className="text-sm text-slate-500">
                        Search, filter and export everyone who registered.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleExport}
                    disabled={exporting || pagination.total === 0}
                    className={btnPrimary}
                >
                    {exporting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <Download className="h-4 w-4" />
                    )}
                    {exporting ? 'Exporting...' : 'Export CSV'}
                </button>
            </div>

            <ErrorAlert message={error} />
            <ErrorAlert message={exportError} />

            {stats && (
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className={cardClass}>
                        <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                                <Users className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="text-xs font-medium text-slate-500">
                                    Total registrations
                                </p>
                                <p className="text-2xl font-bold text-slate-900">
                                    {formatNumber(stats.totalRegistrations)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className={cardClass}>
                        <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                                <TicketIcon className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="text-xs font-medium text-slate-500">
                                    Event seats remaining
                                </p>
                                <p className="text-2xl font-bold text-slate-900">
                                    {formatNumber(stats.seatsRemaining)}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {stats?.tickets?.length > 0 && (
                <div className="flex flex-wrap gap-3">
                    {stats.tickets.map((ticket) => (
                        <div
                            key={ticket._id}
                            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm shadow-sm"
                        >
                            <span className="font-medium text-slate-700">
                                {ticket.name}
                            </span>
                            <span className="ml-2 text-slate-500">
                                {formatNumber(ticket.sold)} /{' '}
                                {formatNumber(ticket.quantity)} ·{' '}
                                {formatNumber(ticket.remaining)} left
                            </span>
                        </div>
                    ))}
                </div>
            )}

            <div className={cardClass}>
                <form
                    onSubmit={applySearch}
                    className="flex flex-col gap-3 lg:flex-row lg:items-end"
                >
                    <div className="flex-1">
                        <label className="text-xs font-medium text-slate-500">
                            Search
                        </label>
                        <div className="relative mt-1">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="search"
                                value={searchInput}
                                onChange={(changeEvent) =>
                                    setSearchInput(changeEvent.target.value)
                                }
                                placeholder="Name, email or phone..."
                                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />
                        </div>
                    </div>

                    <div className="w-full lg:w-48">
                        <label className="text-xs font-medium text-slate-500">
                            Ticket category
                        </label>
                        <select
                            value={filters.ticketId}
                            onChange={(changeEvent) =>
                                updateFilter(
                                    'ticketId',
                                    changeEvent.target.value
                                )
                            }
                            className={`${inputClass} mt-1`}
                        >
                            <option value="">All categories</option>
                            {(stats?.tickets || []).map((ticket) => (
                                <option key={ticket._id} value={ticket._id}>
                                    {ticket.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="w-full lg:w-40">
                        <label className="text-xs font-medium text-slate-500">
                            From
                        </label>
                        <input
                            type="date"
                            value={filters.from}
                            onChange={(changeEvent) =>
                                updateFilter('from', changeEvent.target.value)
                            }
                            className={`${inputClass} mt-1`}
                        />
                    </div>

                    <div className="w-full lg:w-40">
                        <label className="text-xs font-medium text-slate-500">
                            To
                        </label>
                        <input
                            type="date"
                            value={filters.to}
                            onChange={(changeEvent) =>
                                updateFilter('to', changeEvent.target.value)
                            }
                            className={`${inputClass} mt-1`}
                        />
                    </div>

                    <div className="flex gap-2">
                        <button type="submit" className={btnPrimary}>
                            <Search className="h-4 w-4" />
                            Search
                        </button>
                        {hasFilters && (
                            <button
                                type="button"
                                onClick={resetFilters}
                                className={btnSecondary}
                                title="Clear filters"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {loading ? (
                <Loading label="Loading participants..." />
            ) : participants.length === 0 ? (
                <EmptyState
                    icon={Users}
                    title={
                        hasFilters
                            ? 'No participants match your filters'
                            : 'No participants yet'
                    }
                    description={
                        hasFilters
                            ? 'Try changing the search, ticket category or dates.'
                            : 'Share the public event link to start collecting registrations.'
                    }
                />
            ) : (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-5 py-3">Participant</th>
                                    <th className="px-5 py-3">Ticket</th>
                                    <th className="px-5 py-3">Code</th>
                                    <th className="px-5 py-3">Registered</th>
                                    <th className="px-5 py-3 text-right">
                                        Details
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {participants.map((participant) => (
                                    <tr
                                        key={participant._id}
                                        className="hover:bg-slate-50"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-medium text-slate-900">
                                                {participant.name}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {participant.email || '—'}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {participant.phone || '—'}
                                            </p>
                                        </td>
                                        <td className="px-5 py-4 text-slate-600">
                                            {participant.ticketId?.name || '—'}
                                        </td>
                                        <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-700">
                                            {participant.code}
                                        </td>
                                        <td className="px-5 py-4 text-xs text-slate-500">
                                            <span className="inline-flex items-center gap-1.5">
                                                <CalendarDays className="h-3.5 w-3.5" />
                                                {formatDateTime(
                                                    participant.createdAt
                                                )}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setSelected(participant)
                                                }
                                                className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
                                            >
                                                <Eye className="h-4 w-4" />
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row">
                        <p className="text-xs text-slate-500">
                            Showing {participants.length} of{' '}
                            {formatNumber(pagination.total)} participants
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() =>
                                    setPage((current) =>
                                        Math.max(1, current - 1)
                                    )
                                }
                                disabled={pagination.page <= 1}
                                className={btnSecondary}
                            >
                                Previous
                            </button>
                            <span className="px-2 text-sm text-slate-600">
                                Page {pagination.page} of {pagination.pages}
                            </span>
                            <button
                                type="button"
                                onClick={() =>
                                    setPage((current) =>
                                        Math.min(
                                            pagination.pages,
                                            current + 1
                                        )
                                    )
                                }
                                disabled={
                                    pagination.page >= pagination.pages
                                }
                                className={btnSecondary}
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <Modal
                open={Boolean(selected)}
                onClose={() => setSelected(null)}
                title="Participant details"
                description={selected?.code}
                size="lg"
            >
                {selected && (
                    <div className="space-y-5">
                        <div className="grid gap-4 rounded-lg bg-slate-50 p-4 sm:grid-cols-2">
                            <div>
                                <p className="text-xs font-medium text-slate-500">
                                    Name
                                </p>
                                <p className="mt-0.5 font-medium text-slate-900">
                                    {selected.name}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium text-slate-500">
                                    Ticket category
                                </p>
                                <p className="mt-0.5 font-medium text-slate-900">
                                    {selected.ticketId?.name || '—'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium text-slate-500">
                                    Email
                                </p>
                                <p className="mt-0.5 text-slate-700">
                                    {selected.email || '—'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium text-slate-500">
                                    Phone
                                </p>
                                <p className="mt-0.5 text-slate-700">
                                    {selected.phone || '—'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium text-slate-500">
                                    Registered at
                                </p>
                                <p className="mt-0.5 text-slate-700">
                                    {formatDateTime(selected.createdAt)}
                                </p>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-sm font-semibold text-slate-900">
                                Submitted answers
                            </h3>
                            <div className="mt-3 space-y-3">
                                {(selected.answers || []).map(
                                    (answer, index) => (
                                        <div
                                            key={`${answer.label}-${index}`}
                                            className="rounded-lg border border-slate-200 px-4 py-3"
                                        >
                                            <p className="text-xs font-medium text-slate-500">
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
                    </div>
                )}
            </Modal>
        </div>
    );
}
