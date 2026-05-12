import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    backHref?: string;
    action?: React.ReactNode;
    dark?: boolean;
}

export default function PageHeader({
    title,
    subtitle,
    backHref,
    action,
    dark = false,
}: PageHeaderProps) {
    return (
        <header
            className="sticky top-0 z-40 px-4 py-4"
            style={{
                background: dark ? 'var(--color-brand-bg)' : 'var(--color-surface)',
                borderBottom: dark ? 'none' : '1px solid var(--color-border)',
            }}
        >
            <div className="flex items-center justify-between max-w-lg mx-auto">
                <div className="flex items-center gap-3">
                    {backHref && (
                        <Link
                            href={backHref}
                            className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
                            style={{
                                background: dark ? 'rgba(255,255,255,0.12)' : 'var(--color-page-bg)',
                                color: dark ? 'var(--color-brand-text)' : 'var(--color-text-secondary)',
                            }}
                        >
                            <ArrowLeft size={16} />
                        </Link>
                    )}
                    <div>
                        <h1
                            className="text-base font-semibold leading-tight"
                            style={{ color: dark ? 'var(--color-brand-text)' : 'var(--color-text-primary)' }}
                        >
                            {title}
                        </h1>
                        {subtitle && (
                            <p
                                className="text-xs mt-0.5"
                                style={{ color: dark ? 'var(--color-brand-muted)' : 'var(--color-text-muted)' }}
                            >
                                {subtitle}
                            </p>
                        )}
                    </div>
                </div>
                {action && <div>{action}</div>}
            </div>
        </header>
    );
}