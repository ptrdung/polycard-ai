import React, { useState } from 'react';
import { ArrowLeft, Dumbbell, ArrowRight } from 'lucide-react';
import { Collection, Card } from '../types';

interface PracticeSetupProps {
  collection: Collection;
  cards: Card[];
  onStart: (qIndex: number, aIndex: number) => void;
  onBack: () => void;
}

const PracticeSetup: React.FC<PracticeSetupProps> = ({ collection, cards, onStart, onBack }) => {
  const [qIndex, setQIndex] = useState(0);
  const [aIndex, setAIndex] = useState(1 % collection.sideLabels.length);

  const handleStart = () => {
    if (qIndex === aIndex) {
      alert("Question and Answer sides must be different.");
      return;
    }
    onStart(qIndex, aIndex);
  };

  if (cards.length === 0) {
    return (
      <div className="h-screen flex flex-col items-center justify-center p-6 bg-slate-50">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Empty Collection</h2>
        <button onClick={onBack} className="px-6 py-3 bg-slate-900 text-white rounded-xl">Go Back</button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto p-4 md:p-6 pt-10 md:pt-20 animate-fade-in-up">
      <button onClick={onBack} className="flex items-center text-slate-500 hover:text-slate-900 mb-6 transition">
        <ArrowLeft size={18} className="mr-2" /> Back to Dashboard
      </button>

      <div className="bg-white rounded-3xl shadow-xl p-6 md:p-8 border border-slate-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-indigo-100 text-indigo-600 rounded-xl">
            <Dumbbell size={24} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Practice Setup</h2>
        </div>

        <p className="text-slate-500 mb-8">
          Configure your quiz session for <strong>{collection.title}</strong>. 
          We'll shuffle all {cards.length} cards for you.
        </p>

        <div className="space-y-6 mb-8">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">I want to see (Question):</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {collection.sideLabels.map((label, idx) => (
                <button
                  key={idx}
                  onClick={() => setQIndex(idx)}
                  className={`px-4 py-3 rounded-xl border-2 font-medium transition ${
                    qIndex === idx 
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700' 
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">I will answer (Input):</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {collection.sideLabels.map((label, idx) => (
                <button
                  key={idx}
                  onClick={() => setAIndex(idx)}
                  className={`px-4 py-3 rounded-xl border-2 font-medium transition ${
                    aIndex === idx 
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700' 
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  } ${qIndex === idx ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={qIndex === idx}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={handleStart}
          disabled={qIndex === aIndex}
          className="w-full py-4 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition shadow-lg shadow-slate-200 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
        >
          Start Practice <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default PracticeSetup;