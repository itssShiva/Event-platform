export function formatDate(value, options = {}) {
    if (!value) return 'Date not set';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return 'Date not set';

    return date.toLocaleDateString(undefined, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        ...options,
    });
}

export function formatShortDate(value) {
    return formatDate(value, {
        weekday: undefined,
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

export function formatDateTime(value) {
    if (!value) return '';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '';

    return date.toLocaleString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
}

export function todayInputValue() {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);

    return local.toISOString().slice(0, 10);
}

export function toDateInput(value) {
    if (!value) return '';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '';

    return date.toISOString().slice(0, 10);
}

export function toDateTimeInput(value) {
    if (!value) return '';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '';

    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);

    return local.toISOString().slice(0, 16);
}

export function formatTime(value) {
    if (!value || !/^\d{2}:\d{2}$/.test(value)) return '';

    const [hours, minutes] = value.split(':').map(Number);
    const suffix = hours >= 12 ? 'PM' : 'AM';
    const hour = hours % 12 || 12;

    return `${hour}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

export function formatTimeRange(start, end) {
    if (start && end) return `${formatTime(start)} – ${formatTime(end)}`;
    return formatTime(start) || formatTime(end) || 'Time not set';
}

export function formatNumber(value) {
    return Number(value || 0).toLocaleString();
}
