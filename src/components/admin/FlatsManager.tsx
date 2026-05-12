'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatAmount } from '@/lib/currency';

interface Flat {
    id: string;
    flatNumber: string;
    phone: string;
    tenantName: string | null;
    balance: number;
}

export default function FlatsManager() {
    const router = useRouter();
    const [flats, setFlats] = useState<Flat[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    // Edit form state
    const [editName, setEditName] = useState('');
    const [editPhone, setEditPhone] = useState('');

    useEffect(() => {
        fetch('/api/flats')
            .then((r) => r.json())
            .then((data) => {
                setFlats(data);
                setLoading(false);
            });
    }, []);

    function startEdit(flat: Flat) {
        setEditingId(flat.id);
        setEditName(flat.tenantName ?? '');
        setEditPhone(flat.phone);
        setError('');
    }

    function cancelEdit() {
        setEditingId(null);
        setError('');
    }

    async function saveEdit(flatId: string) {
        setSaving(true);
        setError('');

        try {
            const res = await fetch('/api/flats', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: flatId,
                    tenantName: editName,
                    phone: editPhone,
                }),
            });

            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'Failed to update flat');
                return;
            }

            setFlats((prev) =>
                prev.map((f) => (f.id === flatId ? { ...f, ...data } : f))
            );
            setEditingId(null);
        } catch {
            setError('Something went wrong.');
        } finally {
            setSaving(false);
        }
    }

    const filtered = flats.filter(
        (f) =>
            f.flatNumber.toLowerCase().includes(search.toLowerCase()) ||
            f.tenantName?.toLowerCase().includes(search.toLowerCase()) ||
            f.phone.includes(search)
    );

    return (
        <main className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-100 px-4 py-4 flex items-center gap-3 sticky top-0 z-10">
                <button
                    onClick={() => router.back()}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                    ← Back
                </button>
                <div>
                    <h1 className="text-lg font-semibold text-gray-900">Manage Flats</h1>
                    <p className="text-xs text-gray-400">{flats.length} flats total</p>
                </div>
            </header>

            <div className="max-w-lg mx-auto px-4 py-6 space-y-4">
                {/* Search */}
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by flat, name or phone..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm bg-white"
                />

                {/* Error banner */}
                {error && (
                    <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl">
                        {error}
                    </div>
                )}

                {loading ? (
                    <p className="text-sm text-gray-400 text-center py-8">Loading...</p>
                ) : (
                    <div className="space-y-3">
                        {filtered.map((flat) => {
                            const isEditing = editingId === flat.id;

                            return (
                                <div
                                    key={flat.id}
                                    className="bg-white rounded-2xl border border-gray-100 px-5 py-4"
                                >
                                    {isEditing ? (
                                        /* Edit mode */
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-sm font-semibold text-gray-900">
                                                    Flat {flat.flatNumber}
                                                </span>
                                                <button
                                                    onClick={cancelEdit}
                                                    className="text-xs text-gray-400 hover:text-gray-600"
                                                >
                                                    Cancel
                                                </button>
                                            </div>

                                            <div>
                                                <label className="block text-xs font-medium text-gray-500 mb-1">
                                                    Tenant name
                                                </label>
                                                <input
                                                    type="text"
                                                    value={editName}
                                                    onChange={(e) => setEditName(e.target.value)}
                                                    placeholder="Optional"
                                                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-xs font-medium text-gray-500 mb-1">
                                                    Phone number
                                                </label>
                                                <input
                                                    type="tel"
                                                    value={editPhone}
                                                    onChange={(e) => setEditPhone(e.target.value)}
                                                    required
                                                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                                                />
                                            </div>

                                            <button
                                                onClick={() => saveEdit(flat.id)}
                                                disabled={saving || !editPhone}
                                                className="w-full bg-gray-900 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-gray-700 transition-colors disabled:opacity-50"
                                            >
                                                {saving ? 'Saving...' : 'Save changes'}
                                            </button>
                                        </div>
                                    ) : (
                                        /* View mode */
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                                                    <span className="text-xs font-bold text-gray-600">
                                                        {flat.flatNumber}
                                                    </span>
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">
                                                        {flat.tenantName ?? (
                                                            <span className="text-gray-400 font-normal italic">
                                                                No name set
                                                            </span>
                                                        )}
                                                    </p>
                                                    <p className="text-xs text-gray-400 mt-0.5">{flat.phone}</p>
                                                    {flat.balance > 0 && (
                                                        <p className="text-xs text-blue-500 mt-0.5">
                                                            Credit: {formatAmount(flat.balance)}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => startEdit(flat)}
                                                className="text-xs text-gray-400 hover:text-gray-700 border border-gray-200 px-3 py-1.5 rounded-lg transition-colors"
                                            >
                                                Edit
                                            </button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}

                        {filtered.length === 0 && (
                            <p className="text-sm text-gray-400 text-center py-8">
                                No flats match your search
                            </p>
                        )}
                    </div>
                )}
            </div>
        </main>
    );
}