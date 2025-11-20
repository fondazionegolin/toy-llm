"use client";

import React, { useState } from 'react';
import { Send } from 'lucide-react';
import Knob from './Knob';

interface ModelPlaygroundProps {
    onActivationsUpdate?: (activations: number[][]) => void;
}

export default function ModelPlayground({ onActivationsUpdate }: ModelPlaygroundProps) {
    const [prompt, setPrompt] = useState('');
    const [output, setOutput] = useState('');
    const [loading, setLoading] = useState(false);
    const [temperature, setTemperature] = useState(0.8);
    const [maxTokens, setMaxTokens] = useState(50);

    const handlePromptChange = (value: string) => {
        setPrompt(value);
    };

    const handleGenerate = async () => {
        if (!prompt) return;
        setLoading(true);
        try {
            const res = await fetch('http://localhost:8000/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt, max_tokens: maxTokens, temperature }),
            });
            const data = await res.json();
            setOutput(data.text);
            if (data.activations && onActivationsUpdate) {
                onActivationsUpdate(data.activations);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border-2 border-gray-200">
            <h3 className="text-xs font-bold uppercase text-gray-400 mb-4">Model Playground</h3>

            <div className="flex gap-8 mb-6 justify-center bg-gray-50 p-4 rounded-lg border border-gray-100">
                <Knob
                    label="Temp"
                    value={temperature}
                    min={0.1}
                    max={2.0}
                    step={0.1}
                    onChange={setTemperature}
                />
                <Knob
                    label="Tokens"
                    value={maxTokens}
                    min={10}
                    max={100}
                    step={10}
                    onChange={setMaxTokens}
                />
            </div>

            <div className="flex gap-4 mb-4">
                <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Enter a prompt..."
                    className="flex-1 min-w-0 bg-gray-100 text-gray-900 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 border-2 border-transparent focus:border-orange-500 transition-all font-mono"
                />
                <button
                    onClick={handleGenerate}
                    disabled={loading}
                    className="flex-shrink-0 bg-gray-900 hover:bg-gray-800 text-white px-6 py-3 rounded-lg flex items-center gap-2 disabled:opacity-50 font-bold whitespace-nowrap"
                >
                    {loading ? '...' : <><Send size={18} /> GEN</>}
                </button>
            </div>
            {output && (
                <div className="bg-orange-50 p-4 rounded-lg border border-orange-100">
                    <p className="text-gray-800 font-mono whitespace-pre-wrap">{output}</p>
                </div>
            )}
        </div>
    );
}
