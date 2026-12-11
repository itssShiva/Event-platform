import {
    CheckCircle2,
    Loader2,
    Pencil,
    Plus,
    Ticket as TicketIcon,
    Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import ErrorAlert from '../components/ErrorAlert';
import Loading from '../components/Loading';
import Modal from '../components/Modal';
import api, { getErrorMessage } from '../lib/api';
import { formatNumber } from '../lib/format';
import {
    btnPrimary,
    btnSecondary,
    cardClass,
    inputClass,
    labelClass,
} from '../lib/styles';

const emptyForm = {
    name: '',
    description: '',
    quantity: 100,
};

export default function EventTickets() {
    const { event } = useOutletContext();
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState('');
    const [saving, setSaving] = useState(false);

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const disabled = event.status === 'cancelled';
    const base = `/events/${event._id}/tickets`;

    const loadTickets = async () => {
        const { data } = await api.get(base);
        setTickets(data.tickets);
    };

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError('');

        api.get(base)
            .then(({ data }) => {
                if (active) setTickets(data.tickets);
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [base]);

    const openCreate = () => {
        setEditing(null);
        setForm(emptyForm);
        setFormError('');
        setModalOpen(true);
    };

    const openEdit = (ticket) => {
        setEditing(ticket);
        setForm({
            name: ticket.name,
            description: ticket.description || '',
            quantity: ticket.quantity,
        });
        setFormError('');
        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;
        setModalOpen(false);
    };

    const handleChange = (changeEvent) => {
        setForm({ ...form, [changeEvent.target.name]: changeEvent.target.value });
    };

    const handleSave = async (submitEvent) => {
        submitEvent.preventDefault();
        setFormError('');
        setSaving(true);

        try {
            if (editing) {
                await api.put(`${base}/${editing._id}`, {
                    ...form,
                    quantity: Number(form.quantity),
                });
            } else {
                await api.post(base, {
                    ...form,
                    quantity: Number(form.quantity),
                });
            }

            await loadTickets();
            setModalOpen(false);
            setSuccess(
                editing
                    ? 'Ticket category updated.'
                    : 'Ticket category created.'
            );
        } catch (err) {
            setFormError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;

        setDeleting(true);
        setError('');

        try {
            await api.delete(`${base}/${deleteTarget._id}`);
            await loadTickets();
            setDeleteTarget(null);
            setSuccess('Ticket category deleted.');
        } catch (err) {
            setError(getErrorMessage(err));
            setDeleteTarget(null);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                        Ticket categories
                    </h2>
                    <p className="text-sm text-slate-500">
                        Categories control who registers and how many seats are
                        available.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreate}
                    disabled={disabled}
                    className={btnPrimary}
                >
                    <Plus className="h-4 w-4" />
                    Add category
                </button>
            </div>

            <ErrorAlert message={error} />

            {success && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    {success}
                </div>
            )}

            {loading ? (
                <Loading label="Loading ticket categories..." />
            ) : tickets.length === 0 ? (
                <EmptyState
                    icon={TicketIcon}
                    title="No ticket categories yet"
                    description="Add at least one category before publishing the event."
                    action={
                        <button
                            type="button"
                            onClick={openCreate}
                            disabled={disabled}
                            className={btnPrimary}
                        >
                            <Plus className="h-4 w-4" />
                            Add category
                        </button>
                    }
                />
            ) : (
                <div className="grid gap-4 lg:grid-cols-2">
                    {tickets.map((ticket) => {
                        const soldPercent = ticket.quantity
                            ? Math.min(
                                  100,
                                  Math.round(
                                      (ticket.sold / ticket.quantity) * 100
                                  )
                              )
                            : 0;

                        return (
                            <div key={ticket._id} className={cardClass}>
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <h3 className="text-base font-semibold text-slate-900">
                                            {ticket.name}
                                        </h3>
                                        {ticket.description && (
                                            <p className="mt-1 text-sm text-slate-500">
                                                {ticket.description}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() => openEdit(ticket)}
                                            disabled={disabled}
                                            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
                                            title="Edit category"
                                        >
                                            <Pencil className="h-4 w-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setDeleteTarget(ticket)
                                            }
                                            disabled={
                                                disabled || ticket.sold > 0
                                            }
                                            className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-30"
                                            title={
                                                ticket.sold > 0
                                                    ? 'A category with registrations cannot be deleted'
                                                    : 'Delete category'
                                            }
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                                    <div className="rounded-lg bg-slate-50 px-3 py-2">
                                        <p className="text-xs text-slate-500">
                                            Capacity
                                        </p>
                                        <p className="text-lg font-bold text-slate-900">
                                            {formatNumber(ticket.quantity)}
                                        </p>
                                    </div>
                                    <div className="rounded-lg bg-slate-50 px-3 py-2">
                                        <p className="text-xs text-slate-500">
                                            Registered
                                        </p>
                                        <p className="text-lg font-bold text-slate-900">
                                            {formatNumber(ticket.sold)}
                                        </p>
                                    </div>
                                    <div className="rounded-lg bg-slate-50 px-3 py-2">
                                        <p className="text-xs text-slate-500">
                                            Remaining
                                        </p>
                                        <p className="text-lg font-bold text-emerald-600">
                                            {formatNumber(ticket.remaining)}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4">
                                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className="h-full rounded-full bg-indigo-600"
                                            style={{
                                                width: `${soldPercent}%`,
                                            }}
                                        />
                                    </div>
                                    <p className="mt-1 text-right text-xs text-slate-500">
                                        {soldPercent}% filled
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <Modal
                open={modalOpen}
                onClose={closeModal}
                title={
                    editing
                        ? 'Edit ticket category'
                        : 'Add ticket category'
                }
                description="Quantity is the number of seats in this category."
                footer={
                    <>
                        <button
                            type="button"
                            onClick={closeModal}
                            className={btnSecondary}
                            disabled={saving}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            form="ticket-form"
                            className={btnPrimary}
                            disabled={saving}
                        >
                            {saving && (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            )}
                            {saving ? 'Saving...' : 'Save category'}
                        </button>
                    </>
                }
            >
                <ErrorAlert message={formError} className="mb-4" />

                <form
                    id="ticket-form"
                    onSubmit={handleSave}
                    className="space-y-4"
                >
                    <div>
                        <label htmlFor="name" className={labelClass}>
                            Category name
                        </label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            required
                            maxLength={80}
                            value={form.name}
                            onChange={handleChange}
                            placeholder="General, Student Pass, VIP..."
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label htmlFor="description" className={labelClass}>
                            Description{' '}
                            <span className="font-normal text-slate-400">
                                (optional)
                            </span>
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            rows={3}
                            maxLength={300}
                            value={form.description}
                            onChange={handleChange}
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label htmlFor="quantity" className={labelClass}>
                            Quantity
                        </label>
                        <input
                            id="quantity"
                            name="quantity"
                            type="number"
                            required
                            min={editing?.sold || 1}
                            max={100000}
                            value={form.quantity}
                            onChange={handleChange}
                            className={inputClass}
                        />
                        {editing && (
                            <p className="mt-1 text-xs text-slate-500">
                                {editing.sold} already registered. Quantity
                                cannot be lower than this.
                            </p>
                        )}
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                title="Delete ticket category?"
                description={`"${deleteTarget?.name || ''}" will be removed. This is only allowed when nobody has registered for it.`}
                confirmLabel="Delete category"
                onConfirm={handleDelete}
                onClose={() => setDeleteTarget(null)}
                loading={deleting}
            />
        </div>
    );
}
