"use client";

import React, { useState } from 'react';
import TrainingMonitor from '@/components/TrainingMonitor';
import ModelPlayground from '@/components/ModelPlayground';
import ModelManager from '@/components/ModelManager';
import HardwareBadge from '@/components/HardwareBadge';
import PerplexityDisplay from '@/components/PerplexityDisplay';
import Knob from '@/components/Knob';
import Switch from '@/components/Switch';
import { Upload, Play, Square, Activity, Database, FileText, AlertCircle } from 'lucide-react';

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<string>('IDLE');
  const [vocabSize, setVocabSize] = useState<number>(0);
  const [sourceType, setSourceType] = useState<'upload' | 'dataset'>('upload');
  const [selectedDataset, setSelectedDataset] = useState<string>('wikipedia-it');
  const [epochs, setEpochs] = useState<number>(10);
  const [batchSize, setBatchSize] = useState<number>(32);
  const [error, setError] = useState<string | null>(null);
  const [activations, setActivations] = useState<number[][]>([]);
  const [perplexity, setPerplexity] = useState<number>(0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);

    try {
      setStatus('UPLOADING');
      setError(null);
      const res = await fetch('http://localhost:8000/upload', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setVocabSize(data.vocab_size);
      setStatus('READY');
    } catch (e: any) {
      console.error(e);
      setStatus('ERROR');
      setError(e.message || "Upload failed");
    }
  };

  const loadDataset = async () => {
    try {
      setStatus('LOADING DATASET');
      setError(null);
      const res = await fetch('http://localhost:8000/datasets/load', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: selectedDataset }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setVocabSize(data.vocab_size);
      setStatus('READY');
    } catch (e: any) {
      console.error(e);
      setStatus('ERROR');
      setError(e.message || "Dataset load failed");
    }
  };

  const startTraining = async () => {
    try {
      setError(null);
      const res = await fetch('http://localhost:8000/train/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ epochs, batch_size: batchSize }),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Failed to start training");
      }
      setStatus('TRAINING');
    } catch (e: any) {
      console.error(e);
      setStatus('ERROR');
      setError(e.message);
    }
  };

  const stopTraining = async () => {
    try {
      await fetch('http://localhost:8000/train/stop', { method: 'POST' });
      setStatus('STOPPED');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <main className="min-h-screen bg-[#e5e7eb] text-gray-800 font-sans selection:bg-orange-200">
      {/* Header / Status Bar */}
      <header className="bg-white border-b-4 border-gray-300 p-4 flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-orange-500 rounded-sm animate-pulse" />
          <h1 className="text-2xl font-black tracking-tighter uppercase text-gray-900">
            Toy LLM <span className="text-gray-400">OP-1</span>
          </h1>
        </div>
        <div className="flex items-center gap-6">
          <HardwareBadge />
          <div className="font-mono font-bold flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="text-xs text-gray-400 uppercase">Status</span>
              <span className={`text-lg ${status === 'ERROR' ? 'text-red-600' : 'text-gray-800'}`}>{status}</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-xs text-gray-400 uppercase">Vocab</span>
              <span className="text-lg text-gray-800">{vocabSize > 0 ? vocabSize : '---'}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="p-6 max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Left Column: Controls (3 cols) */}
        <div className="lg:col-span-3 space-y-6">

          {/* Source Section */}
          <section className="bg-white p-6 rounded-xl shadow-sm border-2 border-gray-200">
            <h2 className="text-xs font-bold uppercase text-gray-400 mb-4 flex items-center gap-2">
              <Database size={14} /> Data Source
            </h2>

            <div className="flex gap-2 mb-6 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => setSourceType('upload')}
                className={`flex-1 py-2 text-sm font-bold rounded-md transition-colors ${sourceType === 'upload' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-400 hover:text-gray-600'}`}
              >
                Upload
              </button>
              <button
                onClick={() => setSourceType('dataset')}
                className={`flex-1 py-2 text-sm font-bold rounded-md transition-colors ${sourceType === 'dataset' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-400 hover:text-gray-600'}`}
              >
                Dataset
              </button>
            </div>

            {sourceType === 'upload' ? (
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <FileText className="mx-auto text-gray-400 mb-2" />
                  <p className="text-sm font-bold text-gray-500">{file ? file.name : "Drop text file here"}</p>
                </div>
                <button
                  onClick={handleUpload}
                  disabled={!file}
                  className="w-full bg-gray-900 text-white font-bold py-3 rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                >
                  <Upload size={16} /> LOAD FILE
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <select
                  value={selectedDataset}
                  onChange={(e) => setSelectedDataset(e.target.value)}
                  className="w-full bg-gray-100 border-2 border-gray-200 text-gray-900 font-bold py-3 px-4 rounded-lg focus:outline-none focus:border-orange-500 appearance-none"
                >
                  <option value="wikipedia-it">Wikipedia IT (Subset)</option>
                  {/* Add more datasets here */}
                </select>
                <button
                  onClick={loadDataset}
                  className="w-full bg-gray-900 text-white font-bold py-3 rounded-lg hover:bg-gray-800 flex justify-center items-center gap-2"
                >
                  <Database size={16} /> LOAD DATASET
                </button>
              </div>
            )}
          </section>

          {/* Training Controls */}
          <section className="bg-white p-6 rounded-xl shadow-sm border-2 border-gray-200">
            <h2 className="text-xs font-bold uppercase text-gray-400 mb-6 flex items-center gap-2">
              <Activity size={14} /> Training Parameters
            </h2>

            <div className="flex justify-around mb-8">
              <Knob
                label="Epochs"
                value={epochs}
                min={1}
                max={100}
                onChange={setEpochs}
              />
              <Knob
                label="Batch Size"
                value={batchSize}
                min={8}
                max={128}
                step={8}
                onChange={setBatchSize}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={startTraining}
                disabled={status !== 'READY' && status !== 'STOPPED'}
                className="bg-orange-500 hover:bg-orange-600 text-white font-black py-4 rounded-xl shadow-[0_4px_0_rgb(194,65,12)] active:shadow-none active:translate-y-[4px] transition-all flex flex-col items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-[4px]"
              >
                <Play size={24} />
                <span className="text-xs tracking-widest">START</span>
              </button>
              <button
                onClick={stopTraining}
                className="bg-gray-200 hover:bg-gray-300 text-gray-600 font-black py-4 rounded-xl shadow-[0_4px_0_rgb(156,163,175)] active:shadow-none active:translate-y-[4px] transition-all flex flex-col items-center justify-center gap-1"
              >
                <Square size={24} />
                <span className="text-xs tracking-widest">STOP</span>
              </button>
            </div>
          </section>

          {error && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-r shadow-sm flex items-start gap-3">
              <AlertCircle size={20} className="mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-bold text-sm">Error</p>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          )}

          <ModelManager />
        </div>

        {/* Center Column: Visualization (6 cols) */}
        <div className="lg:col-span-6 space-y-6 h-full">
          <TrainingMonitor wsUrl="ws://localhost:8000/ws" activations={activations} onPerplexityUpdate={setPerplexity} />

          {/* Perplexity - full width */}
          <PerplexityDisplay perplexity={perplexity} />
        </div>

        {/* Right Column: Playground (3 cols) */}
        <div className="lg:col-span-3 space-y-6">
          <ModelPlayground onActivationsUpdate={setActivations} />
        </div>
      </div>
    </main>
  );
}
