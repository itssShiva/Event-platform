import { CalendarDays, Clock, MapPin, Users } from 'lucide-react';
import { formatDate, formatTimeRange } from '../lib/format';
import EventSections from './EventSections';
import Modal from './Modal';

const fontFamilies = {
    sans: 'Inter, ui-sans-serif, system-ui, sans-serif',
    serif: 'Georgia, Cambria, "Times New Roman", serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
};

export default function EventPreviewModal({ open, onClose, event }) {
    if (!event) return null;

    const color = event.theme?.primaryColor || '#4f46e5';
    const fontFamily = fontFamilies[event.theme?.font] || fontFamilies.sans;

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Landing page preview"
            description="This is how visitors will see your event page once it is published."
            size="xl"
        >
            <div
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                style={{ fontFamily }}
            >
                <div className="relative overflow-hidden bg-slate-900 text-white">
                    {event.banner ? (
                        <>
                            <img
                                src={event.banner}
                                alt=""
                                className="absolute inset-0 h-full w-full object-cover opacity-40"
                            />
                            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 to-slate-900/40" />
                        </>
                    ) : (
                        <div
                            className="absolute inset-0"
                            style={{
                                background: `linear-gradient(135deg, ${color}, #0f172a)`,
                            }}
                        />
                    )}

                    <div className="relative px-6 py-10 sm:px-10 sm:py-14">
                        <div className="flex flex-wrap items-center gap-3">
                            {event.logo && (
                                <img
                                    src={event.logo}
                                    alt={event.name}
                                    className="h-14 w-14 rounded-xl border border-white/20 object-cover"
                                />
                            )}
                            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
                                {event.category || 'Event'}
                            </span>
                        </div>

                        <h1 className="mt-5 max-w-3xl text-3xl font-bold leading-tight sm:text-4xl">
                            {event.name}
                        </h1>

                        {event.description && (
                            <p className="mt-4 max-w-2xl whitespace-pre-line text-sm leading-7 text-slate-200">
                                {event.description}
                            </p>
                        )}

                        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-200">
                            <span className="inline-flex items-center gap-2">
                                <CalendarDays className="h-4 w-4" />
                                {formatDate(event.date)}
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <Clock className="h-4 w-4" />
                                {formatTimeRange(
                                    event.startTime,
                                    event.endTime
                                )}
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <MapPin className="h-4 w-4" />
                                {event.mode === 'online'
                                    ? 'Online event'
                                    : event.venue || 'Venue not set'}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="px-6 py-10 sm:px-10">
                    <EventSections
                        sections={event.sections || []}
                        theme={event.theme}
                    />

                    {(!event.sections || event.sections.length === 0) && (
                        <p className="text-sm text-slate-500">
                            Add sections to your landing page to see them here.
                        </p>
                    )}

                    <div className="mt-14 rounded-xl border border-indigo-100 bg-indigo-50 p-6">
                        <div className="flex items-center gap-2 text-sm font-semibold text-indigo-700">
                            <Users className="h-4 w-4" />
                            Registration form preview
                        </div>
                        <p className="mt-1 text-sm text-indigo-600">
                            The live page will show your ticket categories and{' '}
                            {event.fields?.length || 0} registration field
                            {event.fields?.length === 1 ? '' : 's'} here.
                        </p>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
