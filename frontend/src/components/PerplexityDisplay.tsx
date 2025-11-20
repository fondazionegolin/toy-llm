"use client";

import React from 'react';

interface PerplexityDisplayProps {
    perplexity: number;
}

export default function PerplexityDisplay({ perplexity }: PerplexityDisplayProps) {
    const displayValue = perplexity === Infinity ? '∞' : perplexity.toFixed(2);

    // Calculate color based on perplexity (lower is better)
    // Scale: 0-10 (Green to Red)
    const getBackgroundColor = () => {
        if (perplexity < 2) return 'bg-gradient-to-br from-green-400 to-green-600';
        if (perplexity < 4) return 'bg-gradient-to-br from-lime-400 to-green-500';
        if (perplexity < 6) return 'bg-gradient-to-br from-yellow-400 to-orange-500';
        if (perplexity < 8) return 'bg-gradient-to-br from-orange-500 to-red-500';
        return 'bg-gradient-to-br from-red-500 to-red-700';
    };

    const quality = perplexity < 2 ? 'Excellent' : perplexity < 4 ? 'Very Good' : perplexity < 6 ? 'Good' : perplexity < 8 ? 'Fair' : 'Poor';

    return (
        <div className={`${getBackgroundColor()} p-3 rounded-lg shadow-sm border border-white/20 flex items-center justify-between gap-3`}>
            <div>
                <div className="text-xs uppercase text-white/70 font-bold mb-0.5">Perplexity</div>
                <div className="text-2xl font-black text-white">{displayValue}</div>
            </div>
            <div className="text-right">
                <div className="text-xs text-white/90 font-bold uppercase">{quality}</div>
                <div className="text-xs text-white/60">Lower is better</div>
            </div>
        </div>
    );
}
