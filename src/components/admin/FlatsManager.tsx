'use client';

import { useEffect, useState } from 'react';
import { Search, Pencil, X, Check } from 'lucide-react';
import { formatAmount } from '@/lib/currency';
import PageHeader from '@/components/shared/PageHeader';
import BottomNav from '@/components/shared/BottomNav';

interface Flat {
    id: string; flatNumber: string; phone: string;
    tenantName: string | null; balance: number;
}

export default function FlatsManager() {
    const [flats, setFlats] = useState<Flat[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [editName, setEditName] = useState('');
    const [editPhone, setEditPhone] = useState('');

    useEffect(() => {
        fetch('/api/flats').then((r) => r.json()).then((data) => {
            setFlats(data); setLoading(false);
        });
    }, []);

    function startEdit(flat: Flat) {
        setEditingId(flat.id);
        setEditName(flat.tenantName ?? '');
        setEditPhone(flat.phone);
        setError('');
    }

    async function saveEdit(flatId: string) {
        setSaving(true); setError('');
        try {
            const res = await fetch('/api/flats', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: flatId, tenantName: editName, phone: editPhone }),
            });
            const data = await res.json();
            if (!res.ok) { setError(data.error || 'Failed to update'); return; }
            setFlats((prev) => prev.map((f) => f.id === flatId ? { ...f, ...data } : f));
            setEditingId(null);
        } catch {
            setError('Something went wrong.');
        } finally {
            setSaving(false);
        }
    }

    const filtered = flats.filter((f) =>
        f.flatNumber.toLowerCase().includes(search.toLowerCase()) ||
        f.tenantName?.toLowerCase().includes(search.toLowerCase()) ||
        f.phone.includes(search)
    );

    return (
        <main style={{ background: 'var(--color-page)', minHeight: '100vh' }}>
            <PageHeader
                title="Manage Flats"
                subtitle={`${flats.length} flats total`}
                backHref="/admin"
            />

            <div className="max-w-lg mx-auto px-4 py-4 space-y-3 bottom-safe">
                {/* Search */}
                <div className="relative">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2"
                        style={{ color: 'var(--color-text-hint)' }} />
                    <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by flat, name or phone..."
                        className="w-full pl-10 pr-4 py-3.5 rounded-xl text-sm outline-none"
                        style={{
                            background: 'var(--color-surface)',
                            border: '1px solid var(--color-border)',
                            color: 'var(--color-text-base)',
                        }} />
                </div>

                {error && (
                    <div className="px-4 py-3 rounded-xl text-sm"
                        style={{ background: 'var(--color-outflow-bg)', color: 'var(--color-outflow-text)' }}>
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="space-y-3">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-20 rounded-xl animate-pulse"
                                style={{ background: 'var(--color-border)' }} />
                        ))}
                    </div>
                ) : (
                    <div className="space-y-2">
                        {filtered.map((flat) => {
                            const isEditing = editingId === flat.id;
                            return (
                                <div key={flat.id} className="surface rounded-xl px-4 py-4">
                                    {isEditing ? (
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-bold"
                                                    style={{ color: 'var(--color-text-base)' }}>
                                                    Flat {flat.flatNumber}
                                                </span>
                                                <button onClick={() => setEditingId(null)}>
                                                    <X size={16} style={{ color: 'var(--color-text-muted)' }} />
                                                </button>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-semibold mb-1.5"
                                                    style={{ color: 'var(--color-text-secondary)' }}>
                                                    Tenant name
                                                </label>
                                                <input type="text" value={editName}
                                                    onChange={(e) => setEditName(e.target.value)}
                                                    placeholder="Optional"
                                                    className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                                                    style={{
                                                        background: 'var(--color-page)',
                                                        border: '1px solid var(--color-border)',
                                                        color: 'var(--color-text-base)',
                                                    }} />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-semibold mb-1.5"
                                                    style={{ color: 'var(--color-text-secondary)' }}>
                                                    Phone number
                                                </label>
                                                <input type="tel" value={editPhone}
                                                    onChange={(e) => setEditPhone(e.target.value)} required
                                                    className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                                                    style={{
                                                        background: 'var(--color-page)',
                                                        border: '1px solid var(--color-border)',
                                                        color: 'var(--color-text-base)',
                                                    }} />
                                            </div>
                                            <button onClick={() => saveEdit(flat.id)}
                                                disabled={saving || !editPhone}
                                                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold disabled:opacity-50"
                                                style={{ background: 'var(--color-brand-bg)', color: 'var(--color-brand-text)' }}>
                                                <Check size={16} />
                                                {saving ? 'Saving...' : 'Save changes'}
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                                                    style={{ background: 'var(--color-page)' }}>
                                                    <span className="text-xs font-bold"
                                                        style={{ color: 'var(--color-text-secondary)' }}>
                                                        {flat.flatNumber}
                                                    </span>
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium"
                                                        style={{ color: 'var(--color-text-base)' }}>
                                                        {flat.tenantName ?? (
                                                            <span style={{ color: 'var(--color-text-hint)', fontStyle: 'italic' }}>
                                                                No name set
                                                            </span>
                                                        )}
                                                    </p>
                                                    <p className="text-xs mt-0.5"
                                                        style={{ color: 'var(--color-text-muted)' }}>
                                                        {flat.phone}
                                                    </p>
                                                    {flat.balance > 0 && (
                                                        <p className="text-xs mt-0.5"
                                                            style={{ color: 'var(--color-info-strong)' }}>
                                                            Credit: {formatAmount(flat.balance)}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                            <button onClick={() => startEdit(flat)}
                                                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors"
                                                style={{
                                                    background: 'var(--color-page)',
                                                    color: 'var(--color-text-muted)',
                                                    border: '1px solid var(--color-border)',
                                                }}>
                                                <Pencil size={12} /> Edit
                                            </button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                        {filtered.length === 0 && (
                            <p className="text-sm text-center py-8"
                                style={{ color: 'var(--color-text-muted)' }}>
                                No flats match your search
                            </p>
                        )}
                    </div>
                )}
            </div>

            <BottomNav role="admin" active="/admin/flats" />
        </main>
    );
}