"use client";

import React, { useEffect, useState, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import FluidProgress from './FluidProgress';
import PerplexityDisplay from './PerplexityDisplay';

interface TrainingMonitorProps {
  wsUrl: string;
  activations?: number[][];
  onPerplexityUpdate?: (perplexity: number) => void;
}

export default function TrainingMonitor({ wsUrl, activations, onPerplexityUpdate }: TrainingMonitorProps) {
  const [lossData, setLossData] = useState<any[]>([]);
  const [progress, setProgress] = useState(0);
  const [perplexity, setPerplexity] = useState(0);
  const [stepInfo, setStepInfo] = useState({ step: 0, epoch: 0, total_steps: 0 });
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    ws.current = new WebSocket(wsUrl);

    ws.current.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'metrics') {
        setLossData(prev => [...prev, message.data]);
        if (message.data.progress !== undefined) {
          setProgress(message.data.progress);
          const newPerplexity = message.data.perplexity || 0;
          setPerplexity(newPerplexity);
          if (onPerplexityUpdate) {
            onPerplexityUpdate(newPerplexity);
          }
          setStepInfo({
            step: message.data.step,
            epoch: message.data.epoch,
            total_steps: message.data.total_steps
          });
        }
      }
    };

    return () => {
      ws.current?.close();
    };
  }, [wsUrl]);

  return (
    <div className="bg-white rounded-xl shadow-sm border-2 border-gray-200">
      {/* Training Progress */}
      <div className="p-4 pb-3 border-b border-gray-200">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-xs font-bold uppercase text-gray-400">Training Progress</h3>
          <div className="text-xs font-mono text-gray-600">
            <span className="font-bold">EPOCH {stepInfo.epoch}</span> | STEP {stepInfo.step} / {stepInfo.total_steps}
          </div>
        </div>
        <FluidProgress progress={progress} />
      </div>

      {/* Training Loss */}
      <div className="p-4 pt-3">
        <h3 className="text-xs font-bold uppercase text-gray-400 mb-2">Training Loss</h3>
        <div style={{ height: '200px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lossData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="step"
                stroke="#9ca3af"
                tick={{ fontSize: 10 }}
                tickFormatter={(value) => value.toString()}
              />
              <YAxis
                stroke="#9ca3af"
                tick={{ fontSize: 10 }}
                domain={['auto', 'auto']}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
              />
              <Line type="monotone" dataKey="loss" stroke="#f97316" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#f97316' }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
