"use client";

import React from 'react';

interface FluidProgressProps {
    progress: number; // 0 to 1
    label?: string;
}

export default function FluidProgress({ progress, label }: FluidProgressProps) {
    // Clamp progress between 0 and 1
    const p = Math.min(1, Math.max(0, progress));
    const heightPercent = p * 100;

    return (
        <div className="flex flex-col items-center gap-2 w-full">
            <div className="relative w-full h-12 bg-gray-200 rounded-lg overflow-hidden border-2 border-gray-300 shadow-inner">
                {/* Fluid Background */}
                <div
                    className="absolute bottom-0 left-0 w-full bg-orange-500 transition-all duration-500 ease-in-out"
                    style={{ height: `${heightPercent}%` }}
                >
                    {/* Wave effect (simulated with CSS gradient or just simple fill for now) */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-white/20" />
                </div>

                {/* Percentage Text Overlay */}
                <div className="absolute inset-0 flex items-center justify-center z-10">
                    <span className={`font-mono font-bold text-sm ${p > 0.5 ? 'text-white' : 'text-gray-600'}`}>
                        {Math.round(p * 100)}%
                    </span>
                </div>
            </div>
            {label && <span className="text-xs font-bold uppercase text-gray-400">{label}</span>}
        </div>
    );
}
