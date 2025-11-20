"use client";

import React from 'react';

interface SwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label: string;
}

export default function Switch({ checked, onChange, label }: SwitchProps) {
    return (
        <div className="flex flex-col items-center gap-2">
            <button
                onClick={() => onChange(!checked)}
                className={`w-12 h-16 rounded-lg border-2 relative transition-all shadow-md active:scale-95 ${checked
                        ? 'bg-orange-500 border-orange-600'
                        : 'bg-gray-300 border-gray-400'
                    }`}
                style={{
                    boxShadow: checked
                        ? 'inset 0 2px 4px rgba(0,0,0,0.2)'
                        : '0 4px 0 #9ca3af, 0 5px 5px rgba(0,0,0,0.2)'
                }}
            >
                <div className={`absolute w-full h-1/2 bg-white/20 top-0 left-0 transition-transform ${checked ? 'translate-y-full' : ''}`} />
            </button>
            <span className="text-xs font-bold uppercase text-gray-500 tracking-wider">{label}</span>
        </div>
    );
}
