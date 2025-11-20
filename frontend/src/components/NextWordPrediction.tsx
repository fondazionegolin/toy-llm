"use client";

import React, { useState, useEffect } from 'react';
import { TrendingUp } from 'lucide-react';

interface Prediction {
    token: string;
    probability: number;
}

interface NextWordPredictionProps {
    prompt?: string;
}

export default function NextWordPrediction({ prompt }: NextWordPredictionProps) {
    const [predictions, setPredictions] = useState<Prediction[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!prompt || prompt.trim().length === 0) {
            setPredictions([]);
            return;
        }

        const fetchPredictions = async () => {
            setLoading(true);
            try {
                const res = await fetch('http://localhost:8000/predict', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ prompt, top_k: 10 }),
                });
                const data = await res.json();
                setPredictions(data.predictions || []);
            } catch (e) {
                console.error('Failed to fetch predictions:', e);
                setPredictions([]);
            } finally {
                setLoading(false);
            }
        };

        const debounce = setTimeout(fetchPredictions, 300);
        return () => clearTimeout(debounce);
    }, [prompt]);

    return (
        <div className="bg-white p-3 rounded-lg shadow-sm border-2 border-gray-200">
            <h3 className="text-xs font-bold uppercase text-gray-400 mb-2 flex items-center gap-1.5">
                <TrendingUp size={12} />
                Next Word
            </h3>

            {loading ? (
                <div className="text-gray-400 text-xs py-2">Loading...</div>
            ) : predictions.length === 0 ? (
                <div className="text-gray-400 text-xs py-2">Type to predict</div>
            ) : (
                <div className="space-y-1 max-h-[280px] overflow-y-auto">
                    {predictions.slice(0, 10).map((pred, idx) => (
                        <div key={idx} className="flex items-center gap-1.5">
                            <div className="flex-1 bg-gray-100 rounded overflow-hidden h-5">
                                <div
                                    className="bg-gradient-to-r from-orange-400 to-orange-600 h-full flex items-center px-1.5"
                                    style={{ width: `${pred.probability * 100}%`, minWidth: '50px' }}
                                >
                                    <span className="text-white font-bold text-xs truncate">
                                        {pred.token}
                                    </span>
                                </div>
                            </div>
                            <span className="text-xs font-mono text-gray-600 w-8 text-right">
                                {(pred.probability * 100).toFixed(0)}%
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
