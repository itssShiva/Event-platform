import {
    AlertTriangle,
    ArrowDown,
    ArrowUp,
    CheckCircle2,
    Loader2,
    Plus,
    Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import ErrorAlert from '../components/ErrorAlert';
import FieldRenderer from '../components/FieldRenderer';
import api, { getErrorMessage } from '../lib/api';
import {
    btnPrimary,
    btnSecondary,
    cardClass,
    inputClass,
    labelClass,
} from '../lib/styles';

const FIELD_TYPES = [
    { value: 'text', label: 'Short text' },
    { value: 'textarea', label: 'Long text' },
    { value: 'email', label: 'Email' },
    { value: 'phone', label: 'Phone' },
    { value: 'number', label: 'Number' },
    { value: 'select', label: 'Dropdown' },
    { value: 'radio', label: 'Radio buttons' },
    { value: 'checkbox', label: 'Checkboxes' },
    { value: 'date', label: 'Date' },
];

const optionTypes = ['select', 'radio', 'checkbox'];

function makeId() {
    return `new-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function EventFormBuilder() {
    const { event, reloadEvent } = useOutletContext();
    const [fields, setFields] = useState(() => event.fields || []);
    const [previewValues, setPreviewValues] = useState({});
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const disabled = saving || event.status === 'cancelled';
    const hasEmailField = fields.some((field) => field.type === 'email');

    useEffect(() => {
        setFields(event.fields || []);
        setPreviewValues({});
    }, [event]);

    const updateField = (index, patch) => {
        setFields((current) =>
            current.map((field, fieldIndex) =>
                fieldIndex === index ? { ...field, ...patch } : field
            )
        );
    };

    const moveField = (index, direction) => {
        const nextIndex = index + direction;

        if (nextIndex < 0 || nextIndex >= fields.length) return;

        setFields((current) => {
            const next = [...current];
            [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
            return next;
        });
    };

    const removeField = (index) => {
        setFields((current) =>
            current.filter((_, fieldIndex) => fieldIndex !== index)
        );
    };

    const addField = () => {
        setFields((current) => [
            ...current,
            {
                _id: makeId(),
                label: 'New field',
                type: 'text',
                required: false,
                placeholder: '',
                options: [],
            },
        ]);
    };

    const handleSave = async () => {
        setError('');
        setSuccess('');
        setSaving(true);

        try {
            await api.put(`/events/${event._id}/fields`, { fields });
            await reloadEvent();
            setSuccess('Registration form saved.');
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                        Registration form
                    </h2>
                    <p className="text-sm text-slate-500">
                        Choose what participants fill in before they register.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleSave}
                    disabled={disabled}
                    className={btnPrimary}
                >
                    {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                    {saving ? 'Saving...' : 'Save form'}
                </button>
            </div>

            <ErrorAlert message={error} />

            {success && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    {success}
                </div>
            )}

            {!hasEmailField && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    An email field is required before the event can be
                    published.
                </div>
            )}

            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
                <div className="space-y-4">
                    {fields.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                            <p className="text-sm font-medium text-slate-700">
                                No fields yet
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                Add a field so visitors can register.
                            </p>
                        </div>
                    ) : (
                        fields.map((field, index) => (
                            <div key={field._id || index} className={cardClass}>
                                <div className="flex items-center justify-between gap-3">
                                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                        Field {index + 1}
                                    </span>

                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                moveField(index, -1)
                                            }
                                            disabled={disabled || index === 0}
                                            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30"
                                            title="Move up"
                                        >
                                            <ArrowUp className="h-4 w-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => moveField(index, 1)}
                                            disabled={
                                                disabled ||
                                                index === fields.length - 1
                                            }
                                            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30"
                                            title="Move down"
                                        >
                                            <ArrowDown className="h-4 w-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => removeField(index)}
                                            disabled={disabled}
                                            className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                                            title="Remove field"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className={labelClass}>
                                            Label
                                        </label>
                                        <input
                                            type="text"
                                            maxLength={120}
                                            value={field.label}
                                            onChange={(changeEvent) =>
                                                updateField(index, {
                                                    label: changeEvent.target
                                                        .value,
                                                })
                                            }
                                            disabled={disabled}
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>
                                            Field type
                                        </label>
                                        <select
                                            value={field.type}
                                            onChange={(changeEvent) =>
                                                updateField(index, {
                                                    type: changeEvent.target
                                                        .value,
                                                })
                                            }
                                            disabled={disabled}
                                            className={inputClass}
                                        >
                                            {FIELD_TYPES.map((type) => (
                                                <option
                                                    key={type.value}
                                                    value={type.value}
                                                >
                                                    {type.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="mt-4">
                                    <label className={labelClass}>
                                        Placeholder
                                    </label>
                                    <input
                                        type="text"
                                        maxLength={120}
                                        value={field.placeholder || ''}
                                        onChange={(changeEvent) =>
                                            updateField(index, {
                                                placeholder:
                                                    changeEvent.target.value,
                                            })
                                        }
                                        disabled={disabled}
                                        className={inputClass}
                                    />
                                </div>

                                {optionTypes.includes(field.type) && (
                                    <div className="mt-4">
                                        <label className={labelClass}>
                                            Options (one per line)
                                        </label>
                                        <textarea
                                            rows={4}
                                            value={(field.options || []).join(
                                                '\n'
                                            )}
                                            onChange={(changeEvent) =>
                                                updateField(index, {
                                                    options:
                                                        changeEvent.target.value.split(
                                                            '\n'
                                                        ),
                                                })
                                            }
                                            disabled={disabled}
                                            placeholder={'General\nStudent\nVIP'}
                                            className={inputClass}
                                        />
                                        <p className="mt-1 text-xs text-slate-500">
                                            At least one option is required for
                                            dropdowns, radio and checkbox
                                            fields.
                                        </p>
                                    </div>
                                )}

                                <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={field.required === true}
                                        onChange={(changeEvent) =>
                                            updateField(index, {
                                                required:
                                                    changeEvent.target.checked,
                                            })
                                        }
                                        disabled={disabled}
                                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    Required field
                                </label>
                            </div>
                        ))
                    )}

                    <button
                        type="button"
                        onClick={addField}
                        disabled={disabled}
                        className={`${btnSecondary} w-full`}
                    >
                        <Plus className="h-4 w-4" />
                        Add field
                    </button>
                </div>

                <aside className="xl:sticky xl:top-6 xl:self-start">
                    <div className={cardClass}>
                        <h3 className="text-base font-semibold text-slate-900">
                            Live form preview
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                            This preview uses the fields currently in the
                            builder.
                        </p>

                        <div className="mt-5">
                            {fields.length > 0 ? (
                                <FieldRenderer
                                    fields={fields}
                                    values={previewValues}
                                    onChange={(fieldId, value) =>
                                        setPreviewValues((current) => ({
                                            ...current,
                                            [fieldId]: value,
                                        }))
                                    }
                                />
                            ) : (
                                <p className="rounded-lg bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                                    Add a field to see the preview.
                                </p>
                            )}
                        </div>
                    </div>
                </aside>
            </div>

            <div className="flex justify-end">
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={disabled}
                    className={btnPrimary}
                >
                    {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                    {saving ? 'Saving...' : 'Save form'}
                </button>
            </div>
        </div>
    );
}
