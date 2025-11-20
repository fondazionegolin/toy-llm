"use client";

import React, { useState, useEffect } from 'react';
import { Save, Download, Trash2, Database } from 'lucide-react';

interface SavedModel {
    id: number;
    name: string;
    vocab_size: number;
    created_at: string;
}

export default function ModelManager() {
    const [models, setModels] = useState<SavedModel[]>([]);
    const [modelName, setModelName] = useState('');
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(false);

    const fetchModels = async () => {
        try {
            const res = await fetch('http://localhost:8000/models/list');
            const data = await res.json();
            setModels(data.models);
        } catch (e) {
            console.error('Failed to fetch models:', e);
        }
    };

    useEffect(() => {
        fetchModels();
    }, []);

    const handleSave = async () => {
        if (!modelName.trim()) return;
        setSaving(true);
        try {
            const res = await fetch('http://localhost:8000/models/save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: modelName }),
            });
            if (!res.ok) throw new Error(await res.text());
            setModelName('');
            await fetchModels();
        } catch (e: any) {
            alert(e.message || 'Failed to save model');
        } finally {
            setSaving(false);
        }
    };

    const handleLoad = async (id: number) => {
        setLoading(true);
        try {
            const res = await fetch('http://localhost:8000/models/load', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id }),
            });
            if (!res.ok) throw new Error(await res.text());
            alert('Model loaded successfully!');
        } catch (e: any) {
            alert(e.message || 'Failed to load model');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this model?')) return;
        try {
            const res = await fetch('http://localhost:8000/models/delete', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id }),
            });
            if (!res.ok) throw new Error(await res.text());
            await fetchModels();
        } catch (e: any) {
            alert(e.message || 'Failed to delete model');
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border-2 border-gray-200">
            <h3 className="text-xs font-bold uppercase text-gray-400 mb-4 flex items-center gap-2">
                <Database size={16} />
                Saved Models
            </h3>

            {/* Save current model */}
            <div className="mb-4 flex gap-2">
                <input
                    type="text"
                    value={modelName}
                    onChange={(e) => setModelName(e.target.value)}
                    placeholder="Model name..."
                    className="flex-1 min-w-0 bg-gray-100 text-gray-900 px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 border-2 border-transparent focus:border-orange-500 transition-all"
                />
                <button
                    onClick={handleSave}
                    disabled={saving || !modelName.trim()}
                    className="flex-shrink-0 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50 font-bold text-sm whitespace-nowrap"
                >
                    <Save size={16} />
                    {saving ? '...' : 'SAVE'}
                </button>
            </div>

            {/* List of saved models */}
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {models.length === 0 ? (
                    <div className="text-center text-gray-400 text-sm py-8">
                        No saved models yet
                    </div>
                ) : (
                    models.map((model) => (
                        <div
                            key={model.id}
                            className="bg-gray-50 p-3 rounded-lg border border-gray-200 hover:border-orange-300 transition-colors"
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1 min-w-0">
                                    <div className="font-bold text-gray-900 text-sm truncate">
                                        {model.name}
                                    </div>
                                    <div className="text-xs text-gray-500 mt-1">
                                        Vocab: {model.vocab_size} • {new Date(model.created_at).toLocaleDateString()}
                                    </div>
                                </div>
                                <div className="flex gap-1 ml-2">
                                    <button
                                        onClick={() => handleLoad(model.id)}
                                        disabled={loading}
                                        className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
                                        title="Load model"
                                    >
                                        <Download size={16} className="text-blue-600" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(model.id)}
                                        className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                                        title="Delete model"
                                    >
                                        <Trash2 size={16} className="text-red-600" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
