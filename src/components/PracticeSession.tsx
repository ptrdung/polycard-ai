import React, { useState, useEffect, useRef } from 'react';
import { X, CheckCircle2, RotateCcw, ArrowRight } from 'lucide-react';
import { Collection, Card } from '../types';
import { COLORS } from '../constants';
import { shuffleArray } from '../utils/helpers';

interface PracticeSessionProps {
  collection: Collection;
  cards: Card[];
  qIndex: number;
  aIndex: number;
  onExit: () => void;
}

const PracticeSession: React.FC<PracticeSessionProps> = ({ collection, cards, qIndex, aIndex, onExit }) => {
  const [shuffledCards, setShuffledCards] = useState<Card[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Shuffle cards on mount
    setShuffledCards(shuffleArray(cards));
  }, [cards]);

  useEffect(() => {
    // Focus input on new card
    if (feedback === 'idle' && !isFinished) {
      inputRef.current?.focus();
    }
  }, [currentIndex, feedback, isFinished]);

  const currentCard = shuffledCards[currentIndex];
  
  const checkAnswer = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!userInput.trim() || feedback !== 'idle') return;

    const correctAnswer = currentCard.content[aIndex].trim().toLowerCase();
    const userAnswer = userInput.trim().toLowerCase();

    if (userAnswer === correctAnswer) {
      setFeedback('correct');
      setScore(s => s + 1);
    } else {
      setFeedback('incorrect');
      setShowAnswer(true);
    }
  };

  const handleNext = () => {
    if (currentIndex < shuffledCards.length - 1) {
      setFeedback('idle');
      setUserInput('');
      setShowAnswer(false);
      setCurrentIndex(prev => prev + 1);
    } else {
      setIsFinished(true);
    }
  };

  if (!currentCard) return <div className="p-10 text-center">Loading...</div>;

  if (isFinished) {
    const percentage = Math.round((score / shuffledCards.length) * 100);
    const colorObj = COLORS.find(c => c.value === collection.themeColor) || COLORS[0];

    return (
      <div className="h-screen flex flex-col items-center justify-center p-6 bg-slate-50 animate-in zoom-in duration-300">
        <div className="bg-white p-8 md:p-10 rounded-3xl shadow-xl text-center max-w-md w-full border border-slate-100">
          <div className="relative inline-block mb-6">
            <svg className="w-24 h-24 transform -rotate-90">
               <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
               <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className={percentage > 70 ? 'text-emerald-500' : 'text-amber-500'} strokeDasharray={251.2} strokeDashoffset={251.2 - (251.2 * percentage / 100)} />
            </svg>
            <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center text-xl font-bold text-slate-800">
              {percentage}%
            </div>
          </div>
          
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">Practice Complete!</h2>
          <p className="text-slate-500 mb-8">You got {score} out of {shuffledCards.length} correct.</p>
          
          <div className="flex flex-col gap-3">
             <button 
              onClick={() => {
                setShuffledCards(shuffleArray(cards));
                setCurrentIndex(0);
                setScore(0);
                setIsFinished(false);
                setFeedback('idle');
                setUserInput('');
                setShowAnswer(false);
              }}
              className={`w-full py-3.5 rounded-xl ${colorObj.value} text-white font-bold hover:opacity-90 transition flex justify-center items-center gap-2`}
            >
              <RotateCcw size={20} /> Practice Again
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
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Bar */}
      <div className="px-4 md:px-6 py-4 bg-white border-b border-slate-200 flex justify-between items-center">
        <button onClick={onExit} className="text-slate-500 hover:text-slate-900 font-medium">
          <X size={24} />
        </button>
        <div className="flex flex-col items-center">
          <span className="font-bold text-slate-800 text-sm md:text-base">Practice: {collection.title}</span>
          <div className="flex gap-1 mt-1">
             {shuffledCards.map((_, i) => (
               <div key={i} className={`h-1 md:h-1.5 w-4 md:w-6 rounded-full transition-colors ${i < currentIndex ? 'bg-slate-300' : i === currentIndex ? 'bg-indigo-600' : 'bg-slate-200'}`} />
             ))}
          </div>
        </div>
        <div className="text-sm font-bold text-slate-500">
          Score: {score}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-6 max-w-2xl mx-auto w-full">
        
        {/* Question Card */}
        <div className={`w-full bg-white rounded-3xl shadow-xl border border-slate-100 p-6 md:p-10 text-center mb-6 md:mb-8 transition-transform duration-300 ${feedback === 'incorrect' ? 'animate-shake ring-2 ring-red-400' : ''} ${feedback === 'correct' ? 'ring-2 ring-emerald-400 animate-pop' : ''}`}>
          <span className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 block">
            {collection.sideLabels[qIndex]}
          </span>
          <h3 className="text-2xl md:text-3xl font-medium text-slate-900 leading-snug break-words">
            {currentCard.content[qIndex]}
          </h3>
        </div>

        {/* Input Area */}
        <form onSubmit={checkAnswer} className="w-full relative">
          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              disabled={feedback !== 'idle'}
              placeholder={`Type the ${collection.sideLabels[aIndex]}...`}
              className={`w-full pl-6 pr-14 py-4 text-lg rounded-2xl border-2 outline-none transition shadow-sm
                ${feedback === 'idle' ? 'border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-100' : ''}
                ${feedback === 'correct' ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : ''}
                ${feedback === 'incorrect' ? 'border-red-500 bg-red-50 text-red-800' : ''}
              `}
              autoComplete="off"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
               {feedback === 'correct' && <CheckCircle2 className="text-emerald-500 animate-pop" size={28} />}
               {feedback === 'incorrect' && <X className="text-red-500 animate-pop" size={28} />}
            </div>
          </div>
          
          {/* Feedback & Navigation */}
          {feedback === 'idle' && (
            <button 
              type="submit" 
              className="w-full mt-4 py-3.5 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition shadow-lg shadow-slate-200"
            >
              Check Answer
            </button>
          )}

          {feedback !== 'idle' && (
             <div className="mt-6 animate-fade-in-up">
               {feedback === 'incorrect' && (
                 <div className="bg-white border-l-4 border-red-500 p-4 rounded-r-xl shadow-sm mb-4">
                   <p className="text-xs font-bold text-red-500 uppercase mb-1">Correct Answer</p>
                   <p className="text-lg text-slate-800">{currentCard.content[aIndex]}</p>
                 </div>
               )}
               {feedback === 'correct' && (
                  <div className="text-center mb-6 text-emerald-600 font-bold text-lg animate-pop">
                    Excellent!
                  </div>
               )}
               <button
                 type="button"
                 onClick={handleNext}
                 className="w-full py-3.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 flex justify-center items-center gap-2 auto-focus"
                 ref={(btn) => btn?.focus()}
               >
                 {currentIndex < shuffledCards.length - 1 ? 'Next Card' : 'Finish Practice'} <ArrowRight size={20} />
               </button>
             </div>
          )}
        </form>

      </div>
    </div>
  );
};

export default PracticeSession;