"use client";

import React, { useState, useEffect, useRef } from 'react';

interface KnobProps {
    value: number;
    min: number;
    max: number;
    step?: number;
    label: string;
    onChange: (value: number) => void;
}

export default function Knob({ value, min, max, step = 1, label, onChange }: KnobProps) {
    const [isDragging, setIsDragging] = useState(false);
    const startY = useRef<number>(0);
    const startValue = useRef<number>(0);

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        startY.current = e.clientY;
        startValue.current = value;
    };

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDragging) return;
            const deltaY = startY.current - e.clientY;
            const range = max - min;
            const deltaValue = (deltaY / 100) * range; // 100px drag = full range
            let newValue = startValue.current + deltaValue;
            newValue = Math.max(min, Math.min(max, newValue));
            newValue = Math.round(newValue / step) * step;
            onChange(newValue);
        };

        const handleMouseUp = () => {
            setIsDragging(false);
        };

        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, min, max, step, onChange]);

    // Calculate rotation angle
    const percentage = (value - min) / (max - min);
    const angle = -135 + (percentage * 270); // -135 to +135 degrees

    return (
        <div className="flex flex-col items-center gap-2">
            <div
                className="w-16 h-16 rounded-full bg-gray-200 border-4 border-gray-400 relative cursor-ns-resize shadow-lg active:scale-95 transition-transform"
                onMouseDown={handleMouseDown}
                style={{
                    background: 'conic-gradient(from 180deg at 50% 50%, #e5e7eb 0deg, #d1d5db 360deg)',
                    boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.5), 0 4px 6px rgba(0,0,0,0.3)'
                }}
            >
                <div
                    className="absolute w-1.5 h-6 bg-orange-500 rounded-full left-1/2 top-1 -translate-x-1/2 origin-bottom"
                    style={{ transform: `translateX(-50%) rotate(${angle}deg) translateY(2px)`, transformOrigin: '50% 28px' }}
                />
            </div>
            <div className="text-center">
                <div className="text-xs font-bold uppercase text-gray-500 tracking-wider">{label}</div>
                <div className="text-sm font-mono font-bold text-gray-800">{value}</div>
            </div>
        </div>
    );
}
