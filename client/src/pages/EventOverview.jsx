import { CheckCircle2, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import ErrorAlert from '../components/ErrorAlert';
import ImageUpload from '../components/ImageUpload';
import api, { getErrorMessage } from '../lib/api';
import {
    toDateInput,
    toDateTimeInput,
    todayInputValue,
} from '../lib/format';
import {
    btnPrimary,
    cardClass,
    inputClass,
    labelClass,
} from '../lib/styles';

function toForm(event) {
    return {
        name: event.name || '',
        description: event.description || '',
        category: event.category || 'General',
        date: toDateInput(event.date),
        startTime: event.startTime || '',
        endTime: event.endTime || '',
        venue: event.venue || '',
        mode: event.mode || 'offline',
        organizerName: event.organizerName || '',
        organizerContact: event.organizerContact || '',
        maxRegistrations: event.maxRegistrations || 100,
        regOpen: event.regOpen !== false,
        regStart: toDateTimeInput(event.regStart),
        regEnd: toDateTimeInput(event.regEnd),
        banner: event.banner || '',
        logo: event.logo || '',
        theme: {
            primaryColor: event.theme?.primaryColor || '#4f46e5',
            accentColor: event.theme?.accentColor || '#eef2ff',
            font: event.theme?.font || 'sans',
            template: event.theme?.template || 'classic',
        },
    };
}

export default function EventOverview() {
    const { event, reloadEvent } = useOutletContext();
    const [form, setForm] = useState(() => toForm(event));
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [dateError, setDateError] = useState('');

    const disabled = saving || event.status === 'cancelled';

    useEffect(() => {
        setForm(toForm(event));
    }, [event]);

    const handleChange = (changeEvent) => {
        const { name, value, type, checked } = changeEvent.target;

        if (name === 'date') {
            setDateError('');
        }

        setForm((current) => ({
            ...current,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const updateTheme = (key, value) => {
        setForm((current) => ({
            ...current,
            theme: { ...current.theme, [key]: value },
        }));
    };

    const handleSubmit = async (submitEvent) => {
        submitEvent.preventDefault();
        setError('');
        setSuccess('');

        if (
            form.date &&
            form.date < todayInputValue() &&
            form.date !== toDateInput(event.date)
        ) {
            setDateError(
                'Event date cannot be in the past. Choose today or a future date.'
            );
            return;
        }

        setDateError('');
        setSaving(true);

        try {
            await api.put(`/events/${event._id}`, {
                name: form.name,
                description: form.description,
                category: form.category,
                date: form.date,
                startTime: form.startTime,
                endTime: form.endTime,
                venue: form.venue,
                mode: form.mode,
                organizerName: form.organizerName,
                organizerContact: form.organizerContact,
                maxRegistrations: Number(form.maxRegistrations),
                regOpen: form.regOpen,
                regStart: form.regStart
                    ? new Date(form.regStart).toISOString()
                    : null,
                regEnd: form.regEnd
                    ? new Date(form.regEnd).toISOString()
                    : null,
                banner: form.banner || '',
                logo: form.logo || '',
                theme: form.theme,
            });

            await reloadEvent();
            setSuccess('Event details saved.');
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                        Event details
                    </h2>
                    <p className="text-sm text-slate-500">
                        The public page reads directly from these values.
                    </p>
                </div>

                <button
                    type="submit"
                    disabled={disabled}
                    className={btnPrimary}
                >
                    {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                    {saving ? 'Saving...' : 'Save changes'}
                </button>
            </div>

            <ErrorAlert message={error} />

            {success && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    {success}
                </div>
            )}

            <section className={cardClass}>
                <h3 className="text-base font-semibold text-slate-900">
                    Basic information
                </h3>

                <div className="mt-5 space-y-5">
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
                            disabled={disabled}
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label htmlFor="description" className={labelClass}>
                            Description
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            rows={5}
                            maxLength={5000}
                            value={form.description}
                            onChange={handleChange}
                            disabled={disabled}
                            placeholder="What is this event about?"
                            className={inputClass}
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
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
                                disabled={disabled}
                                className={inputClass}
                            />
                        </div>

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
                                disabled={disabled}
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
                            <label htmlFor="startTime" className={labelClass}>
                                Start time
                            </label>
                            <input
                                id="startTime"
                                name="startTime"
                                type="time"
                                value={form.startTime}
                                onChange={handleChange}
                                disabled={disabled}
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label htmlFor="endTime" className={labelClass}>
                                End time
                            </label>
                            <input
                                id="endTime"
                                name="endTime"
                                type="time"
                                value={form.endTime}
                                onChange={handleChange}
                                disabled={disabled}
                                className={inputClass}
                            />
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor="mode" className={labelClass}>
                                Mode
                            </label>
                            <select
                                id="mode"
                                name="mode"
                                value={form.mode}
                                onChange={handleChange}
                                disabled={disabled}
                                className={inputClass}
                            >
                                <option value="offline">
                                    Offline / in person
                                </option>
                                <option value="online">Online</option>
                            </select>
                        </div>

                        <div>
                            <label htmlFor="venue" className={labelClass}>
                                Venue
                            </label>
                            <input
                                id="venue"
                                name="venue"
                                type="text"
                                maxLength={300}
                                value={form.venue}
                                onChange={handleChange}
                                disabled={disabled}
                                placeholder="Address or online link"
                                className={inputClass}
                            />
                        </div>
                    </div>
                </div>
            </section>

            <section className={cardClass}>
                <h3 className="text-base font-semibold text-slate-900">
                    Organizer information
                </h3>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="organizerName"
                            className={labelClass}
                        >
                            Organizer name
                        </label>
                        <input
                            id="organizerName"
                            name="organizerName"
                            type="text"
                            maxLength={150}
                            value={form.organizerName}
                            onChange={handleChange}
                            disabled={disabled}
                            placeholder="Who should participants contact?"
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="organizerContact"
                            className={labelClass}
                        >
                            Organizer contact
                        </label>
                        <input
                            id="organizerContact"
                            name="organizerContact"
                            type="text"
                            maxLength={150}
                            value={form.organizerContact}
                            onChange={handleChange}
                            disabled={disabled}
                            placeholder="Email or phone number"
                            className={inputClass}
                        />
                    </div>
                </div>
            </section>

            <section className={cardClass}>
                <h3 className="text-base font-semibold text-slate-900">
                    Event media
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                    Images are uploaded to Cloudinary and stored as URLs.
                </p>

                <div className="mt-5 grid gap-6 lg:grid-cols-2">
                    <ImageUpload
                        label="Event banner"
                        value={form.banner}
                        onChange={(banner) =>
                            setForm((current) => ({ ...current, banner }))
                        }
                        type="event"
                        disabled={disabled}
                        previewClassName="h-24 w-32"
                        help="Recommended wide image. PNG, JPG or WebP up to 2 MB."
                    />

                    <ImageUpload
                        label="Event logo"
                        value={form.logo}
                        onChange={(logo) =>
                            setForm((current) => ({ ...current, logo }))
                        }
                        type="event"
                        disabled={disabled}
                        previewClassName="h-20 w-20"
                        help="Square image works best. PNG, JPG or WebP up to 2 MB."
                    />
                </div>
            </section>

            <section className={cardClass}>
                <h3 className="text-base font-semibold text-slate-900">
                    Capacity and registration window
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                    The event limit and ticket limits are both enforced. The
                    public page shows the smaller remaining count.
                </p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="maxRegistrations"
                            className={labelClass}
                        >
                            Maximum registrations
                        </label>
                        <input
                            id="maxRegistrations"
                            name="maxRegistrations"
                            type="number"
                            min="1"
                            value={form.maxRegistrations}
                            onChange={handleChange}
                            disabled={disabled}
                            className={inputClass}
                        />
                        <p className="mt-1 text-xs text-slate-500">
                            {event.registeredCount} already registered.
                        </p>
                    </div>

                    <div>
                        <span className={labelClass}>Registration switch</span>
                        <label className="mt-2 flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-700">
                            <input
                                type="checkbox"
                                name="regOpen"
                                checked={form.regOpen}
                                onChange={handleChange}
                                disabled={disabled}
                                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            Accept new registrations
                        </label>
                    </div>

                    <div>
                        <label htmlFor="regStart" className={labelClass}>
                            Registration starts
                        </label>
                        <input
                            id="regStart"
                            name="regStart"
                            type="datetime-local"
                            value={form.regStart}
                            onChange={handleChange}
                            disabled={disabled}
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label htmlFor="regEnd" className={labelClass}>
                            Registration ends
                        </label>
                        <input
                            id="regEnd"
                            name="regEnd"
                            type="datetime-local"
                            value={form.regEnd}
                            onChange={handleChange}
                            disabled={disabled}
                            className={inputClass}
                        />
                    </div>
                </div>
            </section>

            <section className={cardClass}>
                <h3 className="text-base font-semibold text-slate-900">
                    Page appearance
                </h3>

                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                    <div>
                        <label
                            htmlFor="primaryColor"
                            className={labelClass}
                        >
                            Primary color
                        </label>
                        <div className="mt-1 flex items-center gap-2">
                            <input
                                id="primaryColor"
                                type="color"
                                value={form.theme.primaryColor}
                                onChange={(changeEvent) =>
                                    updateTheme(
                                        'primaryColor',
                                        changeEvent.target.value
                                    )
                                }
                                disabled={disabled}
                                className="h-10 w-14 cursor-pointer rounded border border-slate-300 bg-white p-1"
                            />
                            <input
                                type="text"
                                value={form.theme.primaryColor}
                                onChange={(changeEvent) =>
                                    updateTheme(
                                        'primaryColor',
                                        changeEvent.target.value
                                    )
                                }
                                disabled={disabled}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="accentColor" className={labelClass}>
                            Accent color
                        </label>
                        <div className="mt-1 flex items-center gap-2">
                            <input
                                id="accentColor"
                                type="color"
                                value={form.theme.accentColor}
                                onChange={(changeEvent) =>
                                    updateTheme(
                                        'accentColor',
                                        changeEvent.target.value
                                    )
                                }
                                disabled={disabled}
                                className="h-10 w-14 cursor-pointer rounded border border-slate-300 bg-white p-1"
                            />
                            <input
                                type="text"
                                value={form.theme.accentColor}
                                onChange={(changeEvent) =>
                                    updateTheme(
                                        'accentColor',
                                        changeEvent.target.value
                                    )
                                }
                                disabled={disabled}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="font" className={labelClass}>
                            Font
                        </label>
                        <select
                            id="font"
                            value={form.theme.font}
                            onChange={(changeEvent) =>
                                updateTheme('font', changeEvent.target.value)
                            }
                            disabled={disabled}
                            className={inputClass}
                        >
                            <option value="sans">Sans serif</option>
                            <option value="serif">Serif</option>
                            <option value="mono">Monospace</option>
                        </select>
                    </div>
                </div>
            </section>

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={disabled}
                    className={btnPrimary}
                >
                    {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                    {saving ? 'Saving...' : 'Save changes'}
                </button>
            </div>
        </form>
    );
}
