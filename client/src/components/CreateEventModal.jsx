import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../lib/api';
import { todayInputValue } from '../lib/format';
import { btnPrimary, btnSecondary, inputClass, labelClass } from '../lib/styles';
import ErrorAlert from './ErrorAlert';
import Modal from './Modal';

const emptyForm = {
    name: '',
    date: '',
    category: 'General',
    mode: 'offline',
};

export default function CreateEventModal({ open, onClose, onCreated }) {
    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState('');
    const [dateError, setDateError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (open) {
            setForm(emptyForm);
            setError('');
            setDateError('');
        }
    }, [open]);

    const handleChange = (event) => {
        if (event.target.name === 'date') {
            setDateError('');
        }

        setForm({ ...form, [event.target.name]: event.target.value });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');

        if (form.date && form.date < todayInputValue()) {
            setDateError(
                'Event date cannot be in the past. Choose today or a future date.'
            );
            return;
        }

        setSubmitting(true);

        try {
            const { data } = await api.post('/events', form);
            onCreated?.(data.event);
            onClose?.();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Create a new event"
            description="Start with the basics. You can add the landing page, form and tickets next."
            footer={
                <>
                    <button
                        type="button"
                        onClick={onClose}
                        className={btnSecondary}
                        disabled={submitting}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="create-event-form"
                        className={btnPrimary}
                        disabled={submitting}
                    >
                        {submitting && (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        )}
                        {submitting ? 'Creating...' : 'Create event'}
                    </button>
                </>
            }
        >
            <ErrorAlert message={error} className="mb-4" />

            <form
                id="create-event-form"
                onSubmit={handleSubmit}
                className="space-y-4"
            >
                <div>
                    <label htmlFor="name" className={labelClass}>
                        Event name
                    </label>
                    <input
                        id="name"
                        name="name"
                        type="text"
                        required
                        maxLength={150}
                        value={form.name}
                        onChange={handleChange}
                        placeholder="TechFest 2027"
                        className={inputClass}
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="date" className={labelClass}>
                            Event date
                        </label>
                        <input
                            id="date"
                            name="date"
                            type="date"
                            required
                            value={form.date}
                            onChange={handleChange}
                            aria-invalid={Boolean(dateError)}
                            className={inputClass}
                        />
                        {dateError && (
                            <p className="mt-1 text-xs font-medium text-red-600">
                                {dateError}
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="category" className={labelClass}>
                            Category
                        </label>
                        <input
                            id="category"
                            name="category"
                            type="text"
                            maxLength={80}
                            value={form.category}
                            onChange={handleChange}
                            placeholder="Conference, workshop..."
                            className={inputClass}
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="mode" className={labelClass}>
                        Event mode
                    </label>
                    <select
                        id="mode"
                        name="mode"
                        value={form.mode}
                        onChange={handleChange}
                        className={inputClass}
                    >
                        <option value="offline">Offline / in person</option>
                        <option value="online">Online</option>
                    </select>
                </div>
            </form>
        </Modal>
    );
}
