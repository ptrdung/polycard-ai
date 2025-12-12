import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, RotateCcw, ArrowLeft } from 'lucide-react';
import { Collection, Card } from '../types';
import { COLORS } from '../constants';

interface StudyModeProps {
  collection: Collection;
  cards: Card[];
  onExit: () => void;
}

const StudyMode: React.FC<StudyModeProps> = ({ collection, cards, onExit }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentSideIndex, setCurrentSideIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isFlipping, setIsFlipping] = useState(false);
  const [isSliding, setIsSliding] = useState(false);
  
  const currentCard = cards[currentIndex];
  const colorObj = COLORS.find(c => c.value === collection.themeColor) || COLORS[0];

  const handleNextSide = () => {
    if (isFlipping || isSliding) return;
    
    // Start Flip Animation
    setIsFlipping(true);

    // Wait for card to be edge-on (90deg) before swapping content
    setTimeout(() => {
      const nextSide = (currentSideIndex + 1) % collection.sideLabels.length;
      setCurrentSideIndex(nextSide);
      
      // Allow card to rotate back
      setIsFlipping(false);
    }, 200); // Half of the 400ms duration
  };

  const handleNextCard = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSliding) return;
    
    if (currentIndex < cards.length - 1) {
      setIsSliding(true);
      setTimeout(() => {
        setCurrentIndex(prev => prev + 1);
        setCurrentSideIndex(0);
        setIsSliding(false);
      }, 300);
    } else {
      setIsFinished(true);
    }
  };

  const handlePrevCard = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSliding) return;

    if (currentIndex > 0) {
      setIsSliding(true);
      setTimeout(() => {
        setCurrentIndex(prev => prev - 1);
        setCurrentSideIndex(0);
        setIsSliding(false);
      }, 300);
    }
  };

  const restart = () => {
    setIsFinished(false);
    setCurrentIndex(0);
    setCurrentSideIndex(0);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isFinished) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        handleNextSide();
      } else if (e.code === 'ArrowRight') {
        if (currentIndex < cards.length - 1) {
            setCurrentIndex(prev => prev + 1);
            setCurrentSideIndex(0);
        } else {
            setIsFinished(true);
        }
      } else if (e.code === 'ArrowLeft') {
         if (currentIndex > 0) {
            setCurrentIndex(prev => prev - 1);
            setCurrentSideIndex(0);
         }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, currentSideIndex, cards.length, isFinished, isFlipping, isSliding]);

  if (cards.length === 0) {
    return (
      <div className="h-screen flex flex-col items-center justify-center p-6 bg-slate-50">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Empty Collection</h2>
        <button onClick={onExit} className="px-6 py-3 bg-slate-900 text-white rounded-xl">Go Back</button>
      </div>
    );
  }

  if (isFinished) {
    return (
      <div className="h-screen flex flex-col items-center justify-center p-6 bg-slate-50 animate-in zoom-in duration-300">
        <div className="bg-white p-8 md:p-10 rounded-3xl shadow-xl text-center max-w-md w-full border border-slate-100">
          <CheckCircle2 size={64} className={`mx-auto mb-6 ${colorObj.text}`} />
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">Session Complete!</h2>
          <p className="text-slate-500 mb-8">You've reviewed all {cards.length} cards in this collection.</p>
          <div className="flex flex-col gap-3">
            <button 
              onClick={restart}
              className={`w-full py-3.5 rounded-xl ${colorObj.value} text-white font-bold hover:opacity-90 transition flex justify-center items-center gap-2 transform hover:-translate-y-1 active:translate-y-0`}
            >
              <RotateCcw size={20} /> Study Again
            </button>
            <button 
              onClick={onExit}
              className="w-full py-3.5 rounded-xl border-2 border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-slate-100 overflow-hidden">
      {/* Top Bar */}
      <div className="px-4 md:px-6 py-4 flex justify-between items-center bg-white shadow-sm z-10">
        <button onClick={onExit} className="text-slate-500 hover:text-slate-900 font-medium flex items-center gap-2 transition hover:scale-105">
          <X size={20} /> <span className="hidden sm:inline">Exit Study</span>
        </button>
        <div className="flex flex-col items-center">
          <span className="font-bold text-slate-800 truncate max-w-[150px] sm:max-w-xs">{collection.title}</span>
          <span className="text-xs text-slate-400 font-mono">
            {currentIndex + 1} / {cards.length}
          </span>
        </div>
        <div className="w-10"></div> {/* Spacer */}
      </div>

      {/* Card Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-6 relative perspective-1000">
        
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 w-full h-1 bg-slate-200">
          <div 
            className={`h-full ${colorObj.value} transition-all duration-300`} 
            style={{ width: `${((currentIndex) / cards.length) * 100}%` }}
          />
        </div>

        {/* The Card */}
        <div 
          onClick={handleNextSide}
          className={`w-full max-w-2xl aspect-[3/4] sm:aspect-[3/2] md:aspect-[16/9] cursor-pointer group 
            ${isSliding ? 'opacity-0 translate-y-4 scale-95' : 'opacity-100 translate-y-0 scale-100'}
            transition-all duration-300 ease-out`}
        >
          <div className={`relative w-full h-full preserve-3d transition-all duration-400 ease-in-out
            ${isFlipping ? 'rotate-y-90 scale-95' : 'rotate-y-0 scale-100 hover:-translate-y-2 hover:shadow-2xl animate-float'}
          `}>
            
            <div className={`absolute inset-0 bg-white rounded-3xl shadow-xl shadow-slate-200 border border-slate-100 flex flex-col items-center justify-center p-6 md:p-12 text-center select-none backface-hidden`}>
              
              {/* Label Indicator */}
              <div className="absolute top-4 md:top-6 left-4 md:left-6 right-4 md:right-6 flex justify-between items-center">
                 <span className={`text-[10px] md:text-xs font-bold uppercase tracking-widest ${colorObj.text} bg-slate-50 px-3 py-1 rounded-full transition-all duration-300`}>
                   {collection.sideLabels[currentSideIndex]}
                 </span>
                 <div className="flex gap-1">
                   {collection.sideLabels.map((_, i) => (
                     <div 
                        key={i} 
                        className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${i === currentSideIndex ? colorObj.value : 'bg-slate-200'}`}
                     />
                   ))}
                 </div>
              </div>

              {/* Content */}
              <div className="flex-1 flex items-center justify-center w-full overflow-y-auto no-scrollbar py-4">
                 <p className="text-2xl md:text-4xl font-medium text-slate-800 leading-snug break-words max-w-full">
                   {currentCard.content[currentSideIndex]}
                 </p>
              </div>
              
              <p className="text-slate-300 text-xs mt-2 md:mt-4 font-medium uppercase tracking-widest group-hover:text-slate-400 transition-colors">
                Tap to flip
              </p>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-4 md:gap-6 mt-6 md:mt-10 items-center">
          <button 
            onClick={handlePrevCard}
            disabled={currentIndex === 0}
            className="p-4 rounded-full bg-white text-slate-900 shadow-lg disabled:opacity-30 disabled:shadow-none hover:bg-slate-50 transition transform hover:scale-110 active:scale-95"
          >
            <ArrowLeft size={24} />
          </button>
          
          <div className="text-slate-400 text-sm font-medium animate-pulse hidden sm:block">
             Space to flip
          </div>

          <button 
             onClick={handleNextCard}
             className={`p-4 rounded-full ${colorObj.value} text-white shadow-lg hover:opacity-90 transition transform hover:scale-110 active:scale-95 shadow-indigo-200`}
          >
            {currentIndex === cards.length - 1 ? <CheckCircle2 size={24} /> : <ArrowLeft className="rotate-180" size={24} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudyMode;