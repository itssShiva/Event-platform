import { CalendarDays, ExternalLink, MapPin, Users } from 'lucide-react';

function hasContent(section) {
    if (section.visible === false) return false;

    const hasText = String(section.text || '').trim().length > 0;

    const hasItems = (section.items || []).some(
        (item) =>
            String(item.title || '').trim() ||
            String(item.subtitle || '').trim() ||
            String(item.description || '').trim() ||
            item.image ||
            String(item.link || '').trim()
    );

    return hasText || hasItems;
}

function SectionHeading({ children, color }) {
    return (
        <h2
            className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            style={{ color }}
        >
            {children}
        </h2>
    );
}

function SectionText({ text }) {
    if (!String(text || '').trim()) return null;

    return (
        <p className="mt-4 whitespace-pre-line text-base leading-8 text-slate-600">
            {text}
        </p>
    );
}

function ItemLink({ href, children }) {
    if (!href) return children;

    return (
        <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700"
        >
            {children}
            <ExternalLink className="h-3.5 w-3.5" />
        </a>
    );
}

function SpeakersSection({ section, color }) {
    return (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(section.items || []).map((item, index) => (
                <article
                    key={item._id || index}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                >
                    {item.image ? (
                        <img
                            src={item.image}
                            alt={item.title || 'Speaker'}
                            className="h-52 w-full object-cover"
                        />
                    ) : (
                        <div
                            className="flex h-52 w-full items-center justify-center text-4xl font-bold text-white"
                            style={{ backgroundColor: color }}
                        >
                            {(item.title || 'S').charAt(0).toUpperCase()}
                        </div>
                    )}

                    <div className="p-5">
                        {item.title && (
                            <h3 className="text-lg font-semibold text-slate-900">
                                {item.title}
                            </h3>
                        )}
                        {item.subtitle && (
                            <p
                                className="mt-1 text-sm font-medium"
                                style={{ color }}
                            >
                                {item.subtitle}
                            </p>
                        )}
                        {item.description && (
                            <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">
                                {item.description}
                            </p>
                        )}
                        {item.link && (
                            <div className="mt-4 text-sm">
                                <ItemLink href={item.link}>View profile</ItemLink>
                            </div>
                        )}
                    </div>
                </article>
            ))}
        </div>
    );
}

function SponsorsSection({ section, color }) {
    return (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {(section.items || []).map((item, index) => (
                <div
                    key={item._id || index}
                    className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm"
                >
                    {item.image ? (
                        <img
                            src={item.image}
                            alt={item.title || 'Sponsor'}
                            className="max-h-16 w-auto max-w-full object-contain"
                        />
                    ) : (
                        <div
                            className="flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold text-white"
                            style={{ backgroundColor: color }}
                        >
                            {(item.title || 'S').charAt(0).toUpperCase()}
                        </div>
                    )}

                    {item.title && (
                        <p className="text-sm font-semibold text-slate-900">
                            {item.title}
                        </p>
                    )}
                    {item.subtitle && (
                        <p className="text-xs text-slate-500">
                            {item.subtitle}
                        </p>
                    )}
                    {item.link && (
                        <ItemLink href={item.link}>
                            <span className="text-xs">Visit</span>
                        </ItemLink>
                    )}
                </div>
            ))}
        </div>
    );
}

function ScheduleSection({ section, color }) {
    return (
        <div className="mt-8 space-y-3">
            {(section.items || []).map((item, index) => (
                <div
                    key={item._id || index}
                    className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                    <div
                        className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
                        style={{ backgroundColor: color }}
                    >
                        <CalendarDays className="h-5 w-5" />
                    </div>
                    <div>
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            {item.title && (
                                <h3 className="text-base font-semibold text-slate-900">
                                    {item.title}
                                </h3>
                            )}
                            {item.subtitle && (
                                <span
                                    className="text-sm font-medium"
                                    style={{ color }}
                                >
                                    {item.subtitle}
                                </span>
                            )}
                        </div>
                        {item.description && (
                            <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-600">
                                {item.description}
                            </p>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}

function FaqsSection({ section, color }) {
    return (
        <div className="mt-8 space-y-3">
            {(section.items || []).map((item, index) => (
                <details
                    key={item._id || index}
                    className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                    <summary className="cursor-pointer list-none text-base font-semibold text-slate-900">
                        <span className="flex items-center justify-between gap-4">
                            {item.title || 'Question'}
                            <span
                                className="text-xl leading-none transition group-open:rotate-45"
                                style={{ color }}
                            >
                                +
                            </span>
                        </span>
                    </summary>
                    {item.description && (
                        <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">
                            {item.description}
                        </p>
                    )}
                    {item.subtitle && !item.description && (
                        <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">
                            {item.subtitle}
                        </p>
                    )}
                </details>
            ))}
        </div>
    );
}

function ContactSection({ section, color }) {
    return (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {(section.items || []).map((item, index) => (
                <div
                    key={item._id || index}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                    <div
                        className="flex h-10 w-10 items-center justify-center rounded-full text-white"
                        style={{ backgroundColor: color }}
                    >
                        <Users className="h-5 w-5" />
                    </div>
                    {item.title && (
                        <h3 className="mt-3 text-base font-semibold text-slate-900">
                            {item.title}
                        </h3>
                    )}
                    {item.subtitle && (
                        <p className="mt-1 text-sm font-medium text-slate-600">
                            {item.subtitle}
                        </p>
                    )}
                    {item.description && (
                        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                            {item.description}
                        </p>
                    )}
                    {item.link && (
                        <div className="mt-3 text-sm">
                            <ItemLink href={item.link}>Open link</ItemLink>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}

function GenericItems({ section, color }) {
    return (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {(section.items || []).map((item, index) => (
                <div
                    key={item._id || index}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                    {item.image && (
                        <img
                            src={item.image}
                            alt={item.title || 'Event detail'}
                            className="mb-4 h-40 w-full rounded-lg object-cover"
                        />
                    )}
                    {item.title && (
                        <h3 className="text-base font-semibold text-slate-900">
                            {item.title}
                        </h3>
                    )}
                    {item.subtitle && (
                        <p
                            className="mt-1 text-sm font-medium"
                            style={{ color }}
                        >
                            {item.subtitle}
                        </p>
                    )}
                    {item.description && (
                        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                            {item.description}
                        </p>
                    )}
                    {item.link && (
                        <div className="mt-3 text-sm">
                            <ItemLink href={item.link}>Learn more</ItemLink>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}

export default function EventSections({ sections = [], theme = {} }) {
    const color = theme.primaryColor || '#4f46e5';
    const visibleSections = sections.filter(hasContent);

    if (visibleSections.length === 0) return null;

    return (
        <div className="space-y-14">
            {visibleSections.map((section) => {
                const key = section._id || section.type;

                return (
                    <section
                        key={key}
                        id={section.type}
                        className="scroll-mt-24"
                    >
                        {section.title && (
                            <SectionHeading color={color}>
                                {section.title}
                            </SectionHeading>
                        )}

                        {section.type === 'about' && (
                            <>
                                <SectionText text={section.text} />
                                {(section.items || []).length > 0 && (
                                    <GenericItems
                                        section={section}
                                        color={color}
                                    />
                                )}
                            </>
                        )}

                        {section.type === 'schedule' && (
                            <>
                                <SectionText text={section.text} />
                                <ScheduleSection
                                    section={section}
                                    color={color}
                                />
                            </>
                        )}

                        {section.type === 'speakers' && (
                            <>
                                <SectionText text={section.text} />
                                <SpeakersSection
                                    section={section}
                                    color={color}
                                />
                            </>
                        )}

                        {section.type === 'sponsors' && (
                            <>
                                <SectionText text={section.text} />
                                <SponsorsSection
                                    section={section}
                                    color={color}
                                />
                            </>
                        )}

                        {section.type === 'venue' && (
                            <>
                                <SectionText text={section.text} />
                                {(section.items || []).length > 0 ? (
                                    <div className="mt-8 space-y-3">
                                        {section.items.map((item, index) => (
                                            <div
                                                key={item._id || index}
                                                className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                                            >
                                                <MapPin
                                                    className="mt-0.5 h-5 w-5 shrink-0"
                                                    style={{ color }}
                                                />
                                                <div>
                                                    {item.title && (
                                                        <h3 className="text-base font-semibold text-slate-900">
                                                            {item.title}
                                                        </h3>
                                                    )}
                                                    {item.subtitle && (
                                                        <p className="text-sm text-slate-500">
                                                            {item.subtitle}
                                                        </p>
                                                    )}
                                                    {item.description && (
                                                        <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-600">
                                                            {item.description}
                                                        </p>
                                                    )}
                                                    {item.link && (
                                                        <div className="mt-2 text-sm">
                                                            <ItemLink
                                                                href={
                                                                    item.link
                                                                }
                                                            >
                                                                Open map
                                                            </ItemLink>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <GenericItems
                                        section={section}
                                        color={color}
                                    />
                                )}
                            </>
                        )}

                        {section.type === 'faqs' && (
                            <>
                                <SectionText text={section.text} />
                                <FaqsSection
                                    section={section}
                                    color={color}
                                />
                            </>
                        )}

                        {section.type === 'contact' && (
                            <>
                                <SectionText text={section.text} />
                                <ContactSection
                                    section={section}
                                    color={color}
                                />
                            </>
                        )}

                        {!['about', 'schedule', 'speakers', 'sponsors', 'venue', 'faqs', 'contact'].includes(
                            section.type
                        ) && (
                            <>
                                <SectionText text={section.text} />
                                <GenericItems
                                    section={section}
                                    color={color}
                                />
                            </>
                        )}
                    </section>
                );
            })}
        </div>
    );
}
