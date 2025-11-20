"use client";

import React from 'react';

interface TokenPoint {
    token: string;
    x: number;
    y: number;
    z: number;
}

interface TokenListProps {
    data: TokenPoint[];
    onClick: () => void;
}

export default function TokenList({ data, onClick }: TokenListProps) {
    if (!data || data.length === 0) {
        return (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                Waiting for training data...
            </div>
        );
    }

    return (
        <div
            className="w-full h-full overflow-y-auto p-4 cursor-pointer hover:bg-gray-50 transition-colors"
            onClick={onClick}
        >
            <div className="grid grid-cols-8 gap-2">
                {data.map((point, idx) => (
                    <div
                        key={`${point.token}-${idx}`}
                        className="flex items-center justify-center p-2 bg-orange-50 rounded border border-orange-200 hover:bg-orange-100 transition-colors"
                    >
                        <span className="text-sm font-mono text-gray-700">
                            {point.token === ' ' ? '␣' : point.token}
                        </span>
                    </div>
                ))}
            </div>
            <div className="mt-4 text-center text-xs text-gray-400">
                Click to view in 3D space
            </div>
        </div>
    );
}
