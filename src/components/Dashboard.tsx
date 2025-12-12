import React, { useState } from 'react';
import { Plus, Layers, Play, Dumbbell, List, Settings, Trash2, HelpCircle, X, BookOpen, Pencil } from 'lucide-react';
import { Collection, ViewState } from '../types';
import { COLORS } from '../constants';

interface DashboardProps {
  collections: Collection[];
  onNavigate: (view: ViewState) => void;
  onDeleteCollection: (id: string) => void;
  onEditCollection: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ collections, onNavigate, onDeleteCollection, onEditCollection }) => {
  const [showGuide, setShowGuide] = useState(false);

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 pb-20">
      {/* Header - Optimized for Mobile & Desktop */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 mb-8 sm:mb-10 animate-fade-in-up relative">
        {/* Left Side: Title & Primary Action */}
        <div className="flex flex-col gap-4 w-full sm:w-auto z-10">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight pr-12 sm:pr-0">PolyCard</h1>
            <p className="text-sm md:text-base text-slate-500 mt-2 font-medium">Smart AI flashcards for learning anything.</p>
          </div>
          <button
            onClick={() => onNavigate({ type: 'COLLECTION_FORM' })}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-3.5 rounded-xl hover:bg-slate-800 transition shadow-lg shadow-slate-200 hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 font-bold"
          >
            <Plus size={20} />
            <span>New Collection</span>
          </button>
        </div>

        {/* Right Side: Guide Button (Absolute top-right on mobile, static on desktop) */}
        {/* FIX: Added z-20 to ensure button is clickable above the title container on mobile */}
        <div className="absolute top-0 right-0 sm:static z-20">
          <button
            onClick={() => setShowGuide(true)}
            className="flex items-center justify-center w-10 h-10 sm:w-auto sm:px-4 sm:py-2.5 bg-white text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-indigo-600 transition shadow-sm active:scale-95"
            title="App Guide"
          >
            <HelpCircle size={22} />
            <span className="hidden sm:inline sm:ml-2 font-bold text-sm">Guide</span>
          </button>
        </div>
      </div>

      {collections.length === 0 ? (
        <div className="text-center py-20 sm:py-24 bg-white rounded-3xl border-2 border-dashed border-slate-200 animate-fade-in-up flex flex-col items-center justify-center" style={{ animationDelay: '100ms' }}>
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
             <Layers size={32} className="text-slate-300" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">No collections yet</h3>
          <p className="text-slate-500 mb-8 max-w-xs mx-auto px-4 text-center leading-relaxed">
            Create your first deck to start learning with AI-generated cards.
          </p>
          <button
            onClick={() => onNavigate({ type: 'COLLECTION_FORM' })}
            className="px-6 py-2.5 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-sm hover:bg-indigo-100 transition"
          >
            Create Deck
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {collections.map((col, i) => {
            const colorObj = COLORS.find(c => c.value === col.themeColor) || COLORS[0];
            return (
              <div 
                key={col.id} 
                onClick={() => onNavigate({ type: 'STUDY', collectionId: col.id })}
                className="group bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 hover:border-indigo-200 hover:ring-2 hover:ring-indigo-50 hover:shadow-xl transition-all duration-300 relative animate-fade-in-up opacity-0 flex flex-col h-full cursor-pointer"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="flex justify-between items-start mb-4">
                    <div className={`w-12 h-12 rounded-xl ${colorObj.value} text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300`}>
                      <Layers size={24} />
                    </div>
                </div>
                
                {/* Title & Desc */}
                <div className="pr-16 mb-4">
                    <h3 className="text-xl font-bold text-slate-900 mb-2 leading-tight truncate">{col.title}</h3>
                    <p className="text-sm text-slate-500 line-clamp-2 min-h-[2.5em]">
                    {col.description || 'No description provided.'}
                    </p>
                </div>
                
                <div className="flex flex-wrap gap-2 mb-6">
                  {col.sideLabels.slice(0, 3).map((label, i) => (
                    <span key={i} className={`text-[10px] uppercase font-bold px-2 py-1 rounded-md ${colorObj.soft} ${colorObj.text}`}>
                      {label}
                    </span>
                  ))}
                  {col.sideLabels.length > 3 && <span className="text-[10px] text-slate-400 px-1 py-1">+{col.sideLabels.length - 3}</span>}
                </div>

                <div className="grid grid-cols-4 gap-2 mt-auto" onClick={(e) => e.stopPropagation()}>
                    <button
                        type="button"
                        onClick={() => onNavigate({ type: 'STUDY', collectionId: col.id })}
                        className={`col-span-2 flex items-center justify-center gap-2 py-2.5 rounded-lg ${colorObj.soft} ${colorObj.text} font-bold hover:opacity-80 transition active:scale-95 text-sm`}
                    >
                        <Play size={16} fill="currentColor" /> Study
                    </button>
                     <button
                        type="button"
                        onClick={() => onNavigate({ type: 'PRACTICE_SETUP', collectionId: col.id })}
                        className="flex items-center justify-center py-2.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition active:scale-95"
                        title="Practice Quiz"
                    >
                        <Dumbbell size={18} />
                    </button>
                    <button
                        type="button"
                        onClick={() => onNavigate({ type: 'MANAGE_CARDS', collectionId: col.id })}
                        className="flex items-center justify-center py-2.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition active:scale-95"
                        title="Manage Cards Content"
                    >
                        <Settings size={18} />
                    </button>
                </div>
                
                {/* Top Right Actions (Edit / Delete) */}
                {/* Mobile Friendly: Always visible or clearly accessible, not hidden behind hover */}
                <div className="absolute top-4 right-4 flex gap-1 bg-white/50 backdrop-blur-sm rounded-lg p-1">
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onEditCollection(col.id);
                        }}
                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                        title="Edit Collection Details"
                    >
                        <Pencil size={18} />
                    </button>
                    <button
                        type="button"
                        onClick={(e) => {
                           e.stopPropagation();
                           onDeleteCollection(col.id);
                        }}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                        title="Delete Collection"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Guide Modal */}
      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] sm:max-h-[90vh] animate-in slide-in-from-bottom-10 sm:zoom-in duration-300">
            
            {/* Handle bar */}
            <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mt-3 mb-1 sm:hidden" />

            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
              <div className="flex items-center gap-2 text-indigo-700">
                <BookOpen size={24} />
                <h2 className="text-xl font-bold">How to use PolyCard</h2>
              </div>
              <button 
                onClick={() => setShowGuide(false)}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Body - Scrollable */}
            <div className="p-6 overflow-y-auto">
              
              <div className="mb-8">
                <h3 className="font-bold text-slate-900 mb-3 text-lg">Quick Start</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  PolyCard allows you to create flashcards with multiple sides (e.g., Front, Back, Pronunciation). You can add cards manually or use AI to generate them automatically.
                </p>
              </div>

              <h3 className="font-bold text-slate-900 mb-4 text-lg">Collection Controls</h3>
              <div className="space-y-6">
                
                {/* Guide Item 1 */}
                <div className="flex gap-4 items-start">
                  <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Play size={24} fill="currentColor" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">Study Mode</h4>
                    <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                      Classic flashcard review. Swipe or tap to flip through cards. Great for memorization.
                    </p>
                  </div>
                </div>

                {/* Guide Item 2 */}
                <div className="flex gap-4 items-start">
                  <div className="flex-shrink-0 w-12 h-12 rounded-2xl border-2 border-slate-100 text-slate-600 flex items-center justify-center">
                    <Dumbbell size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">Practice Quiz</h4>
                    <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                      Active recall test. You configure which side is the "Question" and type the answer for another side.
                    </p>
                  </div>
                </div>

                {/* Guide Item 3 */}
                <div className="flex gap-4 items-start">
                  <div className="flex-shrink-0 w-12 h-12 rounded-2xl border border-slate-200 text-slate-600 flex items-center justify-center bg-white">
                    <Settings size={22} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">Manage & Settings</h4>
                    <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                      Edit cards content or click the <strong>Pencil Icon</strong> to change collection name/color.
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50">
              <button 
                onClick={() => setShowGuide(false)}
                className="w-full py-3.5 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition active:scale-95 shadow-lg shadow-slate-200"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;