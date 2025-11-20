"use client";

import React, { useEffect, useState } from 'react';

interface NetworkVisualizationProps {
    activations?: number[][];
}

export default function NetworkVisualization({ activations }: NetworkVisualizationProps) {
    const [animatedActivations, setAnimatedActivations] = useState<number[][]>([]);

    useEffect(() => {
        if (activations && activations.length > 0) {
            setAnimatedActivations(activations);
            // Reset after animation
            const timer = setTimeout(() => setAnimatedActivations([]), 2000);
            return () => clearTimeout(timer);
        }
    }, [activations]);

    // Layer configuration for ToyGPT
    const layers = [
        { name: 'Input', neurons: 8, x: 50 },
        { name: 'Transformer 1', neurons: 8, x: 200 },
        { name: 'Transformer 2', neurons: 8, x: 350 },
        { name: 'Transformer 3', neurons: 8, x: 500 },
        { name: 'Transformer 4', neurons: 8, x: 650 },
        { name: 'Output', neurons: 8, x: 800 },
    ];

    const neuronRadius = 10;
    const svgHeight = 400;
    const neuronSpacing = 35;

    const getActivationIntensity = (layerIdx: number, neuronIdx: number): number => {
        if (!animatedActivations || !animatedActivations[layerIdx]) return 0;
        const value = animatedActivations[layerIdx][neuronIdx] || 0;
        return Math.min(Math.max(Math.abs(value) * 2, 0), 1);
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border-2 border-gray-200 flex flex-col">
            <h3 className="text-xs font-bold uppercase text-gray-400 mb-4">Neural Network - Live Inference</h3>
            <div className="flex-1 flex items-center justify-center">
                <svg width="100%" height={svgHeight} viewBox="0 0 900 400" className="overflow-visible">
                    {/* Draw connections */}
                    {layers.map((layer, layerIdx) => {
                        if (layerIdx === layers.length - 1) return null;
                        const nextLayer = layers[layerIdx + 1];
                        const startY = (svgHeight - (layer.neurons - 1) * neuronSpacing) / 2;
                        const endY = (svgHeight - (nextLayer.neurons - 1) * neuronSpacing) / 2;

                        return (
                            <g key={`connections-${layerIdx}`}>
                                {Array.from({ length: layer.neurons }).map((_, i) => (
                                    Array.from({ length: nextLayer.neurons }).map((_, j) => {
                                        const intensity = (getActivationIntensity(layerIdx, i) + getActivationIntensity(layerIdx + 1, j)) / 2;
                                        return (
                                            <line
                                                key={`${i}-${j}`}
                                                x1={layer.x + neuronRadius}
                                                y1={startY + i * neuronSpacing}
                                                x2={nextLayer.x - neuronRadius}
                                                y2={endY + j * neuronSpacing}
                                                stroke={intensity > 0.3 ? '#f97316' : '#cbd5e1'}
                                                strokeWidth={intensity > 0.3 ? 2 : 1}
                                                opacity={intensity > 0.3 ? 0.8 : 0.2}
                                                className="transition-all duration-300"
                                            />
                                        );
                                    })
                                ))}
                            </g>
                        );
                    })}

                    {/* Draw neurons */}
                    {layers.map((layer, layerIdx) => {
                        const startY = (svgHeight - (layer.neurons - 1) * neuronSpacing) / 2;
                        return (
                            <g key={`layer-${layerIdx}`}>
                                {/* Layer label */}
                                <text
                                    x={layer.x}
                                    y={20}
                                    textAnchor="middle"
                                    className="text-xs font-bold fill-gray-600"
                                >
                                    {layer.name}
                                </text>
                                {/* Neurons */}
                                {Array.from({ length: layer.neurons }).map((_, i) => {
                                    const intensity = getActivationIntensity(layerIdx, i);
                                    const isActive = intensity > 0.3;

                                    return (
                                        <g key={i}>
                                            <circle
                                                cx={layer.x}
                                                cy={startY + i * neuronSpacing}
                                                r={neuronRadius}
                                                fill={isActive ? '#f97316' : '#3b82f6'}
                                                stroke="#fff"
                                                strokeWidth="2"
                                                className="drop-shadow-md transition-all duration-300"
                                                opacity={isActive ? 1 : 0.4}
                                            />
                                            {isActive && (
                                                <circle
                                                    cx={layer.x}
                                                    cy={startY + i * neuronSpacing}
                                                    r={neuronRadius * 1.5}
                                                    fill="#f97316"
                                                    opacity="0.3"
                                                    className="animate-ping"
                                                />
                                            )}
                                        </g>
                                    );
                                })}
                            </g>
                        );
                    })}
                </svg>
            </div>
            <div className="mt-2 text-xs text-gray-400 text-center">
                {animatedActivations.length > 0 ? 'Processing...' : 'Generate text to see activations'}
            </div>
        </div>
    );
}
