import React, { useState, useEffect } from 'react';
import { ArrowLeft, BrainCircuit, X, Plus, Loader2, Edit3, Trash2, Layers, Key, Eye, EyeOff, Sparkles } from 'lucide-react';
import { Collection, Card } from '../types';
import { COLORS, STORAGE_API_KEY } from '../constants';
import { generateFlashcards } from '../services/geminiService';

interface CardManagerProps {
  collection: Collection;
  cards: Card[];
  onBack: () => void;
  onAddCard: (content: string[]) => void;
  onDeleteCard: (id: string) => void;
  onUpdateCard: (id: string, content: string[]) => void;
  onBulkAdd: (cardsContent: string[][]) => void;
}

const CardManager: React.FC<CardManagerProps> = ({ collection, cards, onBack, onAddCard, onDeleteCard, onUpdateCard, onBulkAdd }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempContent, setTempContent] = useState<string[]>(Array(collection.sideLabels.length).fill(''));
  
  // AI State
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [showAiModal, setShowAiModal] = useState(false);
  
  // API Key State
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showKeyText, setShowKeyText] = useState(false);

  // Sync tempContent length with collection structure if collection updates while editing
  useEffect(() => {
     setTempContent(prev => {
         if (prev.length === collection.sideLabels.length) return prev;
         const newContent = [...prev];
         if (prev.length < collection.sideLabels.length) {
             return [...newContent, ...Array(collection.sideLabels.length - prev.length).fill('')];
         } else {
             return newContent.slice(0, collection.sideLabels.length);
         }
     });
  }, [collection.sideLabels.length]);

  const resetForm = () => {
    setTempContent(Array(collection.sideLabels.length).fill(''));
    setIsAdding(false);
    setEditingId(null);
  };

  const handleSave = () => {
    if (tempContent.some(c => !c.trim())) {
      alert("Please fill in all sides");
      return;
    }
    if (editingId) {
      onUpdateCard(editingId, tempContent);
    } else {
      onAddCard(tempContent);
    }
    resetForm();
  };

  const handleEditStart = (card: Card) => {
    setTempContent([...card.content]);
    setEditingId(card.id);
    setIsAdding(true);
    // Scroll to top or form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- API Key Logic ---

  const checkApiKeyAndOpenModal = () => {
    const storedKey = localStorage.getItem(STORAGE_API_KEY);
    if (storedKey) {
      // Key exists, open AI modal
      setShowAiModal(true);
    } else {
      // Key missing, open Key modal
      setApiKeyInput('');
      setShowKeyModal(true);
    }
  };

  const saveApiKey = () => {
    if (!apiKeyInput.trim()) {
      alert("Please enter a valid API Key.");
      return;
    }
    localStorage.setItem(STORAGE_API_KEY, apiKeyInput.trim());
    setShowKeyModal(false);
    setShowAiModal(true); // Proceed to AI modal after saving
  };

  // --- Generation Logic ---

  const handleAiGenerate = async () => {
    if (!aiTopic.trim()) return;
    
    // Retrieve key again to be sure
    const storedKey = localStorage.getItem(STORAGE_API_KEY);
    if (!storedKey) {
      alert("API Key not found. Please enter it again.");
      setShowAiModal(false);
      setShowKeyModal(true);
      return;
    }

    setIsGenerating(true);
    try {
      const generatedCards = await generateFlashcards(aiTopic, collection.sideLabels, 5, storedKey);
      onBulkAdd(generatedCards);
      setShowAiModal(false);
      setAiTopic('');
    } catch (error: any) {
      console.error(error);
      let msg = "Failed to generate cards.";
      if (error.message && (error.message.includes('401') || error.message.includes('API Key'))) {
         msg = "Invalid API Key. Please check your key and try again.";
         // Optional: Clear invalid key so user is prompted again next time
         localStorage.removeItem(STORAGE_API_KEY);
         setShowAiModal(false);
      }
      alert(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto min-h-screen bg-slate-50 pb-32">
      {/* 
        Top Header 
        - Simplified for Mobile
      */}
      <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-3 md:py-4 md:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3 overflow-hidden">
          <button onClick={onBack} className="p-2 -ml-2 text-slate-500 hover:text-slate-900 rounded-full hover:bg-slate-100 transition">
            <ArrowLeft size={20} />
          </button>
          <div className="flex flex-col">
             <h1 className="text-lg md:text-2xl font-bold text-slate-900 truncate flex items-center gap-2">
                 <span className={`w-2.5 h-2.5 md:w-3 md:h-3 rounded-full flex-shrink-0 ${collection.themeColor}`}></span>
                 <span className="truncate">{collection.title}</span>
             </h1>
             <span className="text-xs text-slate-400 font-medium">
              {cards.length} cards
             </span>
          </div>
        </div>

        {/* Desktop Actions (Hidden on Mobile) */}
        <div className="hidden md:flex items-center gap-2">
           <button
            onClick={checkApiKeyAndOpenModal}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-lg hover:shadow-lg hover:shadow-indigo-200 transition font-medium transform hover:-translate-y-0.5 active:translate-y-0 text-sm"
          >
            <BrainCircuit size={16} />
            AI Generate
          </button>
          <button
            onClick={() => { resetForm(); setIsAdding(!isAdding); }}
            className={`flex items-center gap-2 px-4 py-2 ${isAdding ? 'bg-slate-100 text-slate-700' : 'bg-slate-900 text-white'} rounded-lg transition font-medium text-sm`}
          >
            {isAdding ? <X size={16} /> : <Plus size={16} />}
            {isAdding ? 'Cancel' : 'Add Card'}
          </button>
        </div>
      </div>

      <div className="p-4 md:p-6">
        {/* Add/Edit Form */}
        {isAdding && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 md:p-6 mb-6 shadow-xl shadow-slate-200/50 animate-in slide-in-from-top-4 fade-in duration-300">
            <h3 className="font-bold text-lg mb-4 flex justify-between items-center">
              <span>{editingId ? 'Edit Card' : 'New Card'}</span>
              <button onClick={() => {resetForm(); setIsAdding(false)}} className="md:hidden text-slate-400"><X size={20}/></button>
            </h3>
            <div className="grid gap-4 mb-6">
              {collection.sideLabels.map((label, idx) => (
                <div key={idx}>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5 block ml-1">{label}</label>
                  <textarea
                    value={tempContent[idx] || ''}
                    onChange={(e) => {
                      const newC = [...tempContent];
                      newC[idx] = e.target.value;
                      setTempContent(newC);
                    }}
                    rows={2}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none transition text-base" // text-base prevents iOS zoom
                    placeholder={`Enter content...`}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3">
              <button onClick={resetForm} className="px-5 py-3 text-slate-600 hover:bg-slate-100 rounded-xl transition font-medium text-sm">Cancel</button>
              <button onClick={handleSave} className="px-6 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition shadow-lg shadow-slate-200 text-sm">Save Card</button>
            </div>
          </div>
        )}

        {/* Card List */}
        <div className="space-y-3 md:space-y-4">
          {cards.length === 0 && !isAdding && (
            <div className="text-center py-20 text-slate-400">
              <Layers size={56} className="mx-auto mb-4 opacity-20" />
              <p className="font-medium">Collection is empty</p>
              <p className="text-sm mt-1">Add a card manually or use AI generation.</p>
            </div>
          )}
          {cards.map((card, idx) => (
            <div 
              key={card.id} 
              className="bg-white border border-slate-100 rounded-2xl p-4 md:p-5 flex flex-col md:flex-row gap-4 hover:border-slate-300 hover:shadow-md transition group animate-fade-in-up"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <div className="flex-1 grid grid-cols-1 gap-3">
                {card.content.map((side, i) => (
                  <div key={i} className="min-w-0 border-l-2 border-slate-100 pl-3 py-0.5">
                    <span className={`text-[10px] uppercase font-bold text-slate-400 block mb-0.5`}>{collection.sideLabels[i]}</span>
                    <p className="text-slate-800 text-sm md:text-base break-words font-medium leading-relaxed">{side}</p>
                  </div>
                ))}
              </div>
              
              {/* Card Actions */}
              <div className="flex md:flex-col gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-slate-50 md:justify-start justify-end mt-1 md:mt-0">
                <button onClick={() => handleEditStart(card)} className="flex items-center justify-center gap-1.5 text-slate-500 hover:text-indigo-600 px-3 py-2 md:p-2 rounded-lg bg-slate-50 hover:bg-indigo-50 transition">
                  <Edit3 size={16} /> <span className="md:hidden text-xs font-bold">Edit</span>
                </button>
                <button onClick={() => onDeleteCard(card.id)} className="flex items-center justify-center gap-1.5 text-slate-500 hover:text-red-600 px-3 py-2 md:p-2 rounded-lg bg-slate-50 hover:bg-red-50 transition">
                  <Trash2 size={16} /> <span className="md:hidden text-xs font-bold">Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 
         MOBILE BOTTOM ACTION BAR 
         Visible only on small screens
      */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-white/95 backdrop-blur-lg border-t border-slate-200 z-40 pb-safe">
        <div className="flex gap-3">
          <button
            onClick={checkApiKeyAndOpenModal}
            className="flex-1 flex flex-col items-center justify-center gap-1 py-2.5 bg-indigo-50 text-indigo-700 rounded-xl font-bold active:scale-95 transition"
          >
             <Sparkles size={20} />
             <span className="text-xs">AI Generate</span>
          </button>
          <button
            onClick={() => {
              resetForm();
              setIsAdding(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex-[2] flex items-center justify-center gap-2 py-3 bg-slate-900 text-white rounded-xl font-bold shadow-lg shadow-slate-200 active:scale-95 transition"
          >
            <Plus size={20} />
            <span>Add Card</span>
          </button>
        </div>
      </div>

      {/* 
        API Key Modal - Responsive Bottom Sheet 
        Slide up from bottom on mobile, Center on desktop
      */}
      {showKeyModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center sm:p-4 animate-in fade-in duration-200">
           <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-6 md:p-8 shadow-2xl animate-in slide-in-from-bottom-10 sm:zoom-in duration-300">
             
             {/* Handle bar for mobile sheet feel */}
             <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-6 sm:hidden" />

             <div className="flex justify-between items-center mb-5">
                <h3 className="text-xl font-bold flex items-center gap-2 text-slate-900">
                  <Key size={22} className="text-indigo-600" />
                  API Access
                </h3>
                <button onClick={() => setShowKeyModal(false)} className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-slate-700">
                  <X size={20} />
                </button>
              </div>
              
              <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                Paste your Google Gemini API Key below. This key is stored locally on your device.
              </p>
              
              <div className="relative mb-6">
                <input
                  type={showKeyText ? "text" : "password"}
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder="Paste sk-..."
                  className="w-full pl-4 pr-12 py-4 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none text-slate-800 text-base font-mono bg-slate-50 focus:bg-white transition"
                  autoFocus
                />
                <button 
                  type="button"
                  onClick={() => setShowKeyText(!showKeyText)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-2"
                >
                  {showKeyText ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              <button
                onClick={saveApiKey}
                className="w-full py-4 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition shadow-lg shadow-slate-200 active:scale-98"
              >
                Save Key
              </button>
              
              <div className="mt-4 text-center">
                 <a 
                  href="https://aistudio.google.com/app/apikey" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-indigo-600 hover:underline"
                >
                  Get a free API Key →
                </a>
              </div>
           </div>
        </div>
      )}

      {/* 
        AI Prompt Modal - Responsive Bottom Sheet 
      */}
      {showAiModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center sm:p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-6 md:p-8 shadow-2xl animate-in slide-in-from-bottom-10 sm:zoom-in duration-300">
            
            {/* Handle bar */}
            <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-6 sm:hidden" />

            <div className="flex justify-between items-center mb-5">
              <h3 className="text-xl font-bold flex items-center gap-2 text-indigo-700">
                <BrainCircuit size={22} />
                Generate Cards
              </h3>
              <button onClick={() => setShowAiModal(false)} className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-slate-700">
                <X size={20} />
              </button>
            </div>

            <div className="mb-6 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
              <p className="text-xs font-bold text-indigo-800 uppercase tracking-wide mb-1">Structure</p>
              <div className="flex flex-wrap gap-2">
                 {collection.sideLabels.map((l, i) => (
                   <span key={i} className="text-xs px-2 py-1 bg-white rounded border border-indigo-100 text-indigo-600 font-medium">{l}</span>
                 ))}
              </div>
            </div>
            
            <label className="block text-sm font-bold text-slate-700 mb-2">Topic or Concept</label>
            <input
              type="text"
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder="e.g., Solar System, French Greetings"
              className="w-full px-4 py-4 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none mb-6 text-base bg-slate-50 focus:bg-white transition"
              autoFocus
            />
            
            <button
              onClick={handleAiGenerate}
              disabled={isGenerating || !aiTopic.trim()}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold hover:shadow-lg hover:shadow-indigo-200 transition disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 active:scale-98"
            >
              {isGenerating ? <><Loader2 className="animate-spin" size={22} /> Creating...</> : <><Sparkles size={20}/> Generate 5 Cards</>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CardManager;