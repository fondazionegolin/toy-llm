"use client";

import React, { useEffect, useState } from 'react';
import { Cpu, Zap } from 'lucide-react';

interface HardwareInfo {
    device: string;
    name: string;
    optimized: boolean;
}

export default function HardwareBadge() {
    const [hardware, setHardware] = useState<HardwareInfo | null>(null);

    useEffect(() => {
        const fetchHardware = async () => {
            try {
                const res = await fetch('http://localhost:8000/system/hardware');
                const data = await res.json();
                setHardware(data);
            } catch (e) {
                console.error('Failed to fetch hardware info:', e);
            }
        };
        fetchHardware();
    }, []);

    if (!hardware) return null;

    const bgColor = hardware.optimized ? 'bg-green-100' : 'bg-gray-100';
    const textColor = hardware.optimized ? 'text-green-700' : 'text-gray-700';
    const Icon = hardware.optimized ? Zap : Cpu;

    return (
        <div className={`${bgColor} ${textColor} px-3 py-2 rounded-lg flex items-center gap-2 text-sm font-medium`}>
            <Icon size={16} />
            <span>{hardware.name}</span>
            {hardware.optimized && (
                <span className="text-xs bg-green-200 text-green-800 px-2 py-0.5 rounded-full font-bold">
                    OPTIMIZED
                </span>
            )}
        </div>
    );
}
