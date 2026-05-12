interface StatCardProps {
    label: string;
    value: string;
    variant?: 'default' | 'inflow' | 'outflow' | 'warning';
    sub?: string;
}

const variants = {
    default: {
        bg: 'var(--color-surface)',
        label: 'var(--color-text-muted)',
        value: 'var(--color-text-primary)',
    },
    inflow: {
        bg: 'var(--color-inflow-bg)',
        label: 'var(--color-inflow-strong)',
        value: 'var(--color-inflow-strong)',
    },
    outflow: {
        bg: 'var(--color-outflow-bg)',
        label: 'var(--color-outflow-strong)',
        value: 'var(--color-outflow-strong)',
    },
    warning: {
        bg: 'var(--color-warning-bg)',
        label: 'var(--color-warning-strong)',
        value: 'var(--color-warning-strong)',
    },
};

export default function StatCard({ label, value, variant = 'default', sub }: StatCardProps) {
    const v = variants[variant];
    return (
        <div
            className="rounded-lg p-4"
            style={{ background: v.bg, border: '1px solid var(--color-border)' }}
        >
            <p className="text-xs font-medium" style={{ color: v.label }}>{label}</p>
            <p className="text-lg font-bold mt-1 leading-tight" style={{ color: v.value }}>{value}</p>
            {sub && <p className="text-xs mt-1" style={{ color: v.label }}>{sub}</p>}
        </div>
    );
}