const styles = {
    draft: 'bg-amber-50 text-amber-700 ring-amber-200',
    published: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    unpublished: 'bg-slate-100 text-slate-600 ring-slate-200',
    cancelled: 'bg-red-50 text-red-700 ring-red-200',
};

const labels = {
    draft: 'Draft',
    published: 'Published',
    unpublished: 'Unpublished',
    cancelled: 'Cancelled',
};

export default function StatusBadge({ status, className = '' }) {
    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                styles[status] || styles.draft
            } ${className}`}
        >
            {labels[status] || 'Draft'}
        </span>
    );
}
