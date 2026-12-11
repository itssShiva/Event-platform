import {
    ArrowDown,
    ArrowUp,
    CheckCircle2,
    Eye,
    EyeOff,
    Loader2,
    Plus,
    Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import ErrorAlert from '../components/ErrorAlert';
import ImageUpload from '../components/ImageUpload';
import api, { getErrorMessage } from '../lib/api';
import {
    btnPrimary,
    btnSecondary,
    cardClass,
    inputClass,
    labelClass,
} from '../lib/styles';

const SECTION_TYPES = [
    { value: 'about', label: 'About the Event' },
    { value: 'schedule', label: 'Event Schedule' },
    { value: 'speakers', label: 'Speakers & Guests' },
    { value: 'sponsors', label: 'Sponsors' },
    { value: 'venue', label: 'Venue Details' },
    { value: 'faqs', label: 'FAQs' },
    { value: 'contact', label: 'Contact Information' },
];

const sectionLabels = Object.fromEntries(
    SECTION_TYPES.map((type) => [type.value, type.label])
);

const itemLabels = {
    schedule: { title: 'Session title', subtitle: 'Time' },
    speakers: { title: 'Speaker name', subtitle: 'Role / company' },
    sponsors: { title: 'Sponsor name', subtitle: 'Sponsor tier' },
    faqs: { title: 'Question', subtitle: '' },
    contact: { title: 'Contact name', subtitle: 'Role' },
    venue: { title: 'Venue name', subtitle: 'Address' },
    about: { title: 'Highlight title', subtitle: 'Short label' },
};

export default function EventLanding() {
    const { event, reloadEvent } = useOutletContext();
    const [sections, setSections] = useState(() => event.sections || []);
    const [addType, setAddType] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const disabled = saving || event.status === 'cancelled';

    useEffect(() => {
        setSections(event.sections || []);
    }, [event]);

    const availableTypes = SECTION_TYPES.filter(
        (type) => !sections.some((section) => section.type === type.value)
    );

    const updateSection = (index, patch) => {
        setSections((current) =>
            current.map((section, sectionIndex) =>
                sectionIndex === index ? { ...section, ...patch } : section
            )
        );
    };

    const moveSection = (index, direction) => {
        const nextIndex = index + direction;

        if (nextIndex < 0 || nextIndex >= sections.length) return;

        setSections((current) => {
            const next = [...current];
            [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
            return next;
        });
    };

    const removeSection = (index) => {
        setSections((current) =>
            current.filter((_, sectionIndex) => sectionIndex !== index)
        );
    };

    const addSection = () => {
        if (!addType) return;

        setSections((current) => [
            ...current,
            {
                type: addType,
                title: sectionLabels[addType],
                text: '',
                items: [],
                visible: true,
            },
        ]);
        setAddType('');
    };

    const addItem = (sectionIndex) => {
        const section = sections[sectionIndex];

        updateSection(sectionIndex, {
            items: [
                ...(section.items || []),
                {
                    title: '',
                    subtitle: '',
                    description: '',
                    image: '',
                    link: '',
                },
            ],
        });
    };

    const updateItem = (sectionIndex, itemIndex, patch) => {
        const section = sections[sectionIndex];
        const items = (section.items || []).map((item, index) =>
            index === itemIndex ? { ...item, ...patch } : item
        );

        updateSection(sectionIndex, { items });
    };

    const removeItem = (sectionIndex, itemIndex) => {
        const section = sections[sectionIndex];

        updateSection(sectionIndex, {
            items: (section.items || []).filter(
                (_, index) => index !== itemIndex
            ),
        });
    };

    const handleSave = async () => {
        setError('');
        setSuccess('');
        setSaving(true);

        try {
            await api.put(`/events/${event._id}/sections`, { sections });
            await reloadEvent();
            setSuccess('Landing page saved.');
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
                        Landing page builder
                    </h2>
                    <p className="text-sm text-slate-500">
                        Add, remove and reorder the sections visitors see on
                        the public page.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleSave}
                    disabled={disabled}
                    className={btnPrimary}
                >
                    {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                    {saving ? 'Saving...' : 'Save landing page'}
                </button>
            </div>

            <ErrorAlert message={error} />

            {success && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    {success}
                </div>
            )}

            {availableTypes.length > 0 && (
                <div className="flex flex-col gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-4 sm:flex-row sm:items-center">
                    <div className="flex-1">
                        <p className="text-sm font-medium text-slate-700">
                            Add a section
                        </p>
                        <p className="text-xs text-slate-500">
                            Each section type can appear once.
                        </p>
                    </div>

                    <select
                        value={addType}
                        onChange={(changeEvent) =>
                            setAddType(changeEvent.target.value)
                        }
                        disabled={disabled}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-56"
                    >
                        <option value="">Choose a section...</option>
                        {availableTypes.map((type) => (
                            <option key={type.value} value={type.value}>
                                {type.label}
                            </option>
                        ))}
                    </select>

                    <button
                        type="button"
                        onClick={addSection}
                        disabled={disabled || !addType}
                        className={btnSecondary}
                    >
                        <Plus className="h-4 w-4" />
                        Add
                    </button>
                </div>
            )}

            {sections.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                    <p className="text-sm font-medium text-slate-700">
                        No sections yet
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        Add an About section to start building the page.
                    </p>
                </div>
            ) : (
                <div className="space-y-5">
                    {sections.map((section, sectionIndex) => {
                        const labels = itemLabels[section.type] || {
                            title: 'Item title',
                            subtitle: 'Subtitle',
                        };
                        const showImage = [
                            'speakers',
                            'sponsors',
                            'about',
                        ].includes(section.type);

                        return (
                            <section
                                key={section._id || section.type}
                                className={cardClass}
                            >
                                <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                                            {sectionLabels[section.type] ||
                                                section.type}
                                        </span>
                                        <span className="text-xs text-slate-400">
                                            #{sectionIndex + 1}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                updateSection(sectionIndex, {
                                                    visible:
                                                        section.visible ===
                                                        false,
                                                })
                                            }
                                            disabled={disabled}
                                            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
                                            title={
                                                section.visible === false
                                                    ? 'Show section'
                                                    : 'Hide section'
                                            }
                                        >
                                            {section.visible === false ? (
                                                <EyeOff className="h-4 w-4" />
                                            ) : (
                                                <Eye className="h-4 w-4" />
                                            )}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                moveSection(sectionIndex, -1)
                                            }
                                            disabled={
                                                disabled || sectionIndex === 0
                                            }
                                            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30"
                                            title="Move up"
                                        >
                                            <ArrowUp className="h-4 w-4" />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                moveSection(sectionIndex, 1)
                                            }
                                            disabled={
                                                disabled ||
                                                sectionIndex ===
                                                    sections.length - 1
                                            }
                                            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30"
                                            title="Move down"
                                        >
                                            <ArrowDown className="h-4 w-4" />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeSection(sectionIndex)
                                            }
                                            disabled={disabled}
                                            className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                                            title="Remove section"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className="mt-5 space-y-4">
                                    <div>
                                        <label
                                            className={labelClass}
                                            htmlFor={`title-${sectionIndex}`}
                                        >
                                            Section title
                                        </label>
                                        <input
                                            id={`title-${sectionIndex}`}
                                            type="text"
                                            maxLength={200}
                                            value={section.title || ''}
                                            onChange={(changeEvent) =>
                                                updateSection(sectionIndex, {
                                                    title:
                                                        changeEvent.target
                                                            .value,
                                                })
                                            }
                                            disabled={disabled}
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label
                                            className={labelClass}
                                            htmlFor={`text-${sectionIndex}`}
                                        >
                                            Section text
                                        </label>
                                        <textarea
                                            id={`text-${sectionIndex}`}
                                            rows={4}
                                            maxLength={5000}
                                            value={section.text || ''}
                                            onChange={(changeEvent) =>
                                                updateSection(sectionIndex, {
                                                    text: changeEvent.target
                                                        .value,
                                                })
                                            }
                                            disabled={disabled}
                                            placeholder="Add a paragraph for this section."
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                <div className="mt-6">
                                    <div className="flex items-center justify-between gap-3">
                                        <h4 className="text-sm font-semibold text-slate-900">
                                            Items
                                        </h4>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                addItem(sectionIndex)
                                            }
                                            disabled={disabled}
                                            className={btnSecondary}
                                        >
                                            <Plus className="h-4 w-4" />
                                            Add item
                                        </button>
                                    </div>

                                    {(section.items || []).length === 0 ? (
                                        <p className="mt-2 text-sm text-slate-500">
                                            No items yet. Use Add item for
                                            sessions, speakers, sponsors, FAQs
                                            or contact details.
                                        </p>
                                    ) : (
                                        <div className="mt-3 space-y-4">
                                            {(section.items || []).map(
                                                (item, itemIndex) => (
                                                    <div
                                                        key={
                                                            item._id ||
                                                            itemIndex
                                                        }
                                                        className="rounded-lg border border-slate-200 bg-slate-50 p-4"
                                                    >
                                                        <div className="flex items-center justify-between gap-3">
                                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                                Item{' '}
                                                                {itemIndex + 1}
                                                            </p>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    removeItem(
                                                                        sectionIndex,
                                                                        itemIndex
                                                                    )
                                                                }
                                                                disabled={
                                                                    disabled
                                                                }
                                                                className="rounded p-1 text-red-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                                                                title="Remove item"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                        </div>

                                                        <div className="mt-3 grid gap-4 lg:grid-cols-2">
                                                            <div>
                                                                <label className={labelClass}>
                                                                    {
                                                                        labels.title
                                                                    }
                                                                </label>
                                                                <input
                                                                    type="text"
                                                                    maxLength={200}
                                                                    value={
                                                                        item.title ||
                                                                        ''
                                                                    }
                                                                    onChange={(
                                                                        changeEvent
                                                                    ) =>
                                                                        updateItem(
                                                                            sectionIndex,
                                                                            itemIndex,
                                                                            {
                                                                                title: changeEvent
                                                                                    .target
                                                                                    .value,
                                                                            }
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        disabled
                                                                    }
                                                                    className={
                                                                        inputClass
                                                                    }
                                                                />
                                                            </div>

                                                            {labels.subtitle && (
                                                                <div>
                                                                    <label className={labelClass}>
                                                                        {
                                                                            labels.subtitle
                                                                        }
                                                                    </label>
                                                                    <input
                                                                        type="text"
                                                                        maxLength={200}
                                                                        value={
                                                                            item.subtitle ||
                                                                            ''
                                                                        }
                                                                        onChange={(
                                                                            changeEvent
                                                                        ) =>
                                                                            updateItem(
                                                                                sectionIndex,
                                                                                itemIndex,
                                                                                {
                                                                                    subtitle:
                                                                                        changeEvent
                                                                                            .target
                                                                                            .value,
                                                                                }
                                                                            )
                                                                        }
                                                                        disabled={
                                                                            disabled
                                                                        }
                                                                        className={
                                                                            inputClass
                                                                        }
                                                                    />
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="mt-4">
                                                            <label className={labelClass}>
                                                                Description
                                                            </label>
                                                            <textarea
                                                                rows={3}
                                                                maxLength={1500}
                                                                value={
                                                                    item.description ||
                                                                    ''
                                                                }
                                                                onChange={(
                                                                    changeEvent
                                                                ) =>
                                                                    updateItem(
                                                                        sectionIndex,
                                                                        itemIndex,
                                                                        {
                                                                            description:
                                                                                changeEvent
                                                                                    .target
                                                                                    .value,
                                                                        }
                                                                    )
                                                                }
                                                                disabled={
                                                                    disabled
                                                                }
                                                                className={
                                                                    inputClass
                                                                }
                                                            />
                                                        </div>

                                                        <div className="mt-4 grid gap-4 lg:grid-cols-2">
                                                            <div>
                                                                <label className={labelClass}>
                                                                    Link
                                                                    (optional)
                                                                </label>
                                                                <input
                                                                    type="url"
                                                                    maxLength={500}
                                                                    value={
                                                                        item.link ||
                                                                        ''
                                                                    }
                                                                    onChange={(
                                                                        changeEvent
                                                                    ) =>
                                                                        updateItem(
                                                                            sectionIndex,
                                                                            itemIndex,
                                                                            {
                                                                                link: changeEvent
                                                                                    .target
                                                                                    .value,
                                                                            }
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        disabled
                                                                    }
                                                                    placeholder="https://..."
                                                                    className={
                                                                        inputClass
                                                                    }
                                                                />
                                                            </div>

                                                            {showImage && (
                                                                <ImageUpload
                                                                    label="Image (optional)"
                                                                    value={
                                                                        item.image ||
                                                                        ''
                                                                    }
                                                                    onChange={(
                                                                        image
                                                                    ) =>
                                                                        updateItem(
                                                                            sectionIndex,
                                                                            itemIndex,
                                                                            {
                                                                                image,
                                                                            }
                                                                        )
                                                                    }
                                                                    type="section"
                                                                    disabled={
                                                                        disabled
                                                                    }
                                                                    previewClassName="h-16 w-16"
                                                                />
                                                            )}
                                                        </div>
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    )}
                                </div>
                            </section>
                        );
                    })}
                </div>
            )}

            <div className="flex justify-end">
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={disabled}
                    className={btnPrimary}
                >
                    {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                    {saving ? 'Saving...' : 'Save landing page'}
                </button>
            </div>
        </div>
    );
}
