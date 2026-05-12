'use client';

import { useState } from 'react';
import { ArrowUpRight, ArrowDownLeft, X, ExternalLink, Receipt } from 'lucide-react';
import { formatAmount } from '@/lib/currency';

interface Transaction {
    id: string;
    type: 'inflow' | 'outflow';
    amount: number;
    description: string;
    source: string;
    date: string;
    receiptUrl?: string | null;
    category?: string | null;
}

interface TransactionRowProps {
    transaction: Transaction;
}

export default function TransactionRow({ transaction }: TransactionRowProps) {
    const [open, setOpen] = useState(false);
    const isInflow = transaction.type === 'inflow';

    return (
        <>
            <button
                onClick={() => setOpen(true)}
                className="w-full surface surface-hover flex items-center gap-3 px-4 py-3 text-left transition-colors"
            >
                <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: isInflow ? 'var(--color-inflow-bg)' : 'var(--color-outflow-bg)' }}
                >
                    {isInflow
                        ? <ArrowUpRight size={16} style={{ color: 'var(--color-inflow-strong)' }} />
                        : <ArrowDownLeft size={16} style={{ color: 'var(--color-outflow-strong)' }} />
                    }
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: 'var(--color-text-primary)' }}>
                        {transaction.description}
                    </p>
                    <p className="text-xs mt-0.5 capitalize" style={{ color: 'var(--color-text-muted)' }}>
                        {transaction.source} · {new Date(transaction.date).toLocaleDateString('en-NG', {
                            day: 'numeric', month: 'short', year: 'numeric'
                        })}
                    </p>
                </div>
                <p className="text-sm font-bold shrink-0"
                    style={{ color: isInflow ? 'var(--color-inflow-strong)' : 'var(--color-outflow-strong)' }}>
                    {isInflow ? '+' : '-'}{formatAmount(transaction.amount)}
                </p>
            </button>

            {/* Detail sheet */}
            {open && (
                <div
                    className="fixed inset-0 z-50 flex items-end"
                    style={{ background: 'rgba(0,0,0,0.5)' }}
                    onClick={() => setOpen(false)}
                >
                    <div
                        className="w-full rounded-t-2xl p-6 space-y-5"
                        style={{ background: 'var(--color-surface)', maxHeight: '85vh', overflowY: 'auto' }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Handle bar */}
                        <div className="w-10 h-1 rounded-full mx-auto"
                            style={{ background: 'var(--color-border-strong)' }} />

                        {/* Header */}
                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                                <div
                                    className="w-12 h-12 rounded-2xl flex items-center justify-center"
                                    style={{ background: isInflow ? 'var(--color-inflow-bg)' : 'var(--color-outflow-bg)' }}
                                >
                                    {isInflow
                                        ? <ArrowUpRight size={22} style={{ color: 'var(--color-inflow-strong)' }} />
                                        : <ArrowDownLeft size={22} style={{ color: 'var(--color-outflow-strong)' }} />
                                    }
                                </div>
                                <div>
                                    <p className="text-xs font-medium capitalize"
                                        style={{ color: 'var(--color-text-muted)' }}>
                                        {transaction.type} · {transaction.source}
                                    </p>
                                    <p className="text-xl font-bold mt-0.5"
                                        style={{ color: isInflow ? 'var(--color-inflow-strong)' : 'var(--color-outflow-strong)' }}>
                                        {isInflow ? '+' : '-'}{formatAmount(transaction.amount)}
                                    </p>
                                </div>
                            </div>
                            <button onClick={() => setOpen(false)}
                                className="w-8 h-8 rounded-full flex items-center justify-center"
                                style={{ background: 'var(--color-page-bg)', color: 'var(--color-text-muted)' }}>
                                <X size={16} />
                            </button>
                        </div>

                        {/* Details */}
                        <div className="space-y-3 rounded-xl p-4"
                            style={{ background: 'var(--color-page-bg)' }}>
                            {[
                                { label: 'Description', value: transaction.description },
                                {
                                    label: 'Date', value: new Date(transaction.date).toLocaleDateString('en-NG', {
                                        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
                                    })
                                },
                                { label: 'Source', value: transaction.source, capitalize: true },
                                ...(transaction.category ? [{ label: 'Category', value: transaction.category }] : []),
                                { label: 'Reference', value: transaction.id.slice(0, 8).toUpperCase() },
                            ].map((row) => (
                                <div key={row.label} className="flex justify-between items-start gap-4">
                                    <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                                        {row.label}
                                    </span>
                                    <span className="text-sm font-medium text-right capitalize"
                                        style={{ color: 'var(--color-text-primary)' }}>
                                        {row.value}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Receipt viewer */}
                        {transaction.receiptUrl && (
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <Receipt size={14} style={{ color: 'var(--color-text-muted)' }} />
                                    <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                                        Receipt
                                    </p>
                                </div>
                                {transaction.receiptUrl.match(/\.(jpg|jpeg|png|webp)$/i) ? (
                                    <img
                                        src={transaction.receiptUrl}
                                        alt="Receipt"
                                        className="w-full rounded-xl object-contain"
                                        style={{ maxHeight: 300, background: 'var(--color-page-bg)' }}
                                    />
                                ) : (
                                    <a
                                        href={transaction.receiptUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-between p-4 rounded-xl"
                                        style={{ background: 'var(--color-info-bg)', color: 'var(--color-info-text)' }}
                                    >
                                        <span className="text-sm font-medium">View PDF receipt</span>
                                        <ExternalLink size={16} />
                                    </a>
                                )}
                            </div>
                        )}
                    </div>
                </div >
            )
            }
        </>
    );
}