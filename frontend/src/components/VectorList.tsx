"use client";

import React from 'react';

interface VectorListProps {
    data: { token: string; vector: number[] }[];
}

export default function VectorList({ data }: VectorListProps) {
    return (
        <div className="w-full h-full overflow-y-auto pr-2">
            <div className="grid grid-cols-1 gap-2">
                {data.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-4 bg-gray-800 p-2 rounded-md border border-gray-700">
                        <div className="w-12 text-right font-mono font-bold text-white text-sm shrink-0">
                            {item.token}
                        </div>
                        <div className="flex-1 flex gap-1 h-6">
                            {item.vector.map((val, vIdx) => {
                                // Normalize value for color (assuming roughly -1 to 1 range for embeddings initially, but can grow)
                                // Let's map -1..1 to 0..255 roughly
                                const intensity = Math.min(255, Math.max(0, Math.floor((val + 1) * 128)));
                                const color = `rgb(${intensity}, ${255 - intensity}, 150)`;
                                return (
                                    <div
                                        key={vIdx}
                                        className="flex-1 rounded-sm transition-colors duration-300"
                                        style={{ backgroundColor: color, opacity: 0.8 }}
                                        title={val.toFixed(3)}
                                    />
                                );
                            })}
                        </div>
                    </div>
                ))}
                {data.length === 0 && (
                    <div className="text-gray-500 text-center text-xs mt-10">Waiting for training data...</div>
                )}
            </div>
        </div>
    );
}
