import React, { useState, useRef } from 'react';
import { Collection, Card, ViewState } from './types';
import { APP_STORAGE_KEY } from './constants';
import { Undo } from 'lucide-react';

// Hooks
import { useLocalStorage } from './hooks/useLocalStorage';

// Components
import Dashboard from './components/Dashboard';
import CollectionForm from './components/CollectionForm';
import CardManager from './components/CardManager';
import StudyMode from './components/StudyMode';
import PracticeSetup from './components/PracticeSetup';
import PracticeSession from './components/PracticeSession';

// --- Main App Component ---

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>({ type: 'DASHBOARD' });
  
  // Storage
  const [collections, setCollections] = useLocalStorage<Collection[]>(`${APP_STORAGE_KEY}_collections`, []);
  const [allCards, setAllCards] = useLocalStorage<Card[]>(`${APP_STORAGE_KEY}_cards`, []);

  // Undo State
  const [deletedCardData, setDeletedCardData] = useState<{ card: Card; index: number } | null>(null);
  const [deletedCollectionData, setDeletedCollectionData] = useState<{ collection: Collection; cards: Card[]; index: number } | null>(null);
  
  const undoTimeoutRef = useRef<number | null>(null);

  // -- Actions --

  const createCollection = (data: Omit<Collection, 'id' | 'createdAt'>) => {
    const newCollection: Collection = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    setCollections((prev) => [...prev, newCollection]);
    setView({ type: 'DASHBOARD' });
  };

  const updateCollection = (id: string, data: Omit<Collection, 'id' | 'createdAt'>) => {
    setCollections((prev) => prev.map(c => c.id === id ? { ...c, ...data } : c));
    
    // Check if side count changed and update cards accordingly
    const newSideCount = data.sideLabels.length;
    setAllCards((prev) => prev.map(card => {
        if (card.collectionId !== id) return card;
        
        const currentLen = card.content.length;
        if (currentLen === newSideCount) return card;
        
        let newContent = [...card.content];
        if (currentLen < newSideCount) {
             // Pad with empty strings
             for(let i=0; i < newSideCount - currentLen; i++) newContent.push('');
        } else {
             // Truncate
             newContent = newContent.slice(0, newSideCount);
        }
        return { ...card, content: newContent };
    }));
    
    setView({ type: 'DASHBOARD' });
  };

  const deleteCollection = (id: string) => {
    // 1. Find data to backup
    const colIndex = collections.findIndex(c => c.id === id);
    if (colIndex === -1) return;
    const colToDelete = collections[colIndex];
    const cardsToDelete = allCards.filter(c => c.collectionId === id);

    // 2. Clear any existing undo timers (commit previous deletes)
    if (undoTimeoutRef.current) {
      clearTimeout(undoTimeoutRef.current);
      undoTimeoutRef.current = null;
    }
    setDeletedCardData(null); // Force commit any pending card delete
    setDeletedCollectionData(null); // Force commit any pending col delete (though unlikely to overlap)

    // 3. Optimistic Update (Remove from UI immediately)
    setCollections((prev) => prev.filter(c => c.id !== id));
    setAllCards((prev) => prev.filter(c => c.collectionId !== id));

    // 4. Save for Undo
    setDeletedCollectionData({ 
      collection: colToDelete, 
      cards: cardsToDelete, 
      index: colIndex 
    });

    // 5. Start Timer
    undoTimeoutRef.current = window.setTimeout(() => {
      setDeletedCollectionData(null);
      undoTimeoutRef.current = null;
    }, 3000);
  };

  const handleUndoCollection = () => {
    if (!deletedCollectionData) return;
    if (undoTimeoutRef.current) {
      clearTimeout(undoTimeoutRef.current);
      undoTimeoutRef.current = null;
    }

    setCollections((prev) => {
      const newArr = [...prev];
      // Restore to original index if possible, otherwise append
      if (deletedCollectionData.index >= 0 && deletedCollectionData.index <= newArr.length) {
        newArr.splice(deletedCollectionData.index, 0, deletedCollectionData.collection);
      } else {
        newArr.push(deletedCollectionData.collection);
      }
      return newArr;
    });

    setAllCards((prev) => [...prev, ...deletedCollectionData.cards]);
    setDeletedCollectionData(null);
  };

  // Card Actions for the currently managed collection
  const addCard = (collectionId: string, content: string[]) => {
    const newCard: Card = {
      id: crypto.randomUUID(),
      collectionId,
      content,
      createdAt: Date.now()
    };
    setAllCards((prev) => [newCard, ...prev]);
  };

  const bulkAddCards = (collectionId: string, cardsContent: string[][]) => {
    const newCards: Card[] = cardsContent.map(content => ({
      id: crypto.randomUUID(),
      collectionId,
      content,
      createdAt: Date.now()
    }));
    setAllCards((prev) => [...newCards, ...prev]);
  };

  const updateCard = (cardId: string, content: string[]) => {
    setAllCards((prev) => prev.map(c => c.id === cardId ? { ...c, content } : c));
  };

  const deleteCard = (cardId: string) => {
    const originalIndex = allCards.findIndex(c => c.id === cardId);
    if (originalIndex === -1) return;
    
    const cardToDelete = allCards[originalIndex];

    // Clear previous timeout/state to prevent conflicts
    if (undoTimeoutRef.current) {
      clearTimeout(undoTimeoutRef.current);
      undoTimeoutRef.current = null;
    }
    setDeletedCollectionData(null); // Commit any pending collection delete

    // Perform optimistic delete
    setAllCards((prev) => prev.filter((c) => c.id !== cardId));

    // Save for undo
    setDeletedCardData({ card: cardToDelete, index: originalIndex });

    // Set timer to clear undo capability
    undoTimeoutRef.current = window.setTimeout(() => {
      setDeletedCardData(null);
      undoTimeoutRef.current = null;
    }, 3000);
  };

  const handleUndoCard = () => {
    if (!deletedCardData) return;

    // Clear timeout so we don't clear the state while restoring
    if (undoTimeoutRef.current) {
      clearTimeout(undoTimeoutRef.current);
      undoTimeoutRef.current = null;
    }

    setAllCards((prev) => {
      const newList = [...prev];
      // Insert back at original position or end if out of bounds
      if (deletedCardData.index >= 0 && deletedCardData.index <= newList.length) {
        newList.splice(deletedCardData.index, 0, deletedCardData.card);
      } else {
        newList.push(deletedCardData.card);
      }
      return newList;
    });

    setDeletedCardData(null);
  };

  // -- Render Logic --

  const renderView = () => {
    switch (view.type) {
      case 'DASHBOARD':
        return (
          <Dashboard 
            collections={collections} 
            onNavigate={setView}
            onDeleteCollection={deleteCollection}
            onEditCollection={(id) => setView({ type: 'COLLECTION_FORM', collectionId: id })}
          />
        );
      
      case 'COLLECTION_FORM':
        const existingCol = view.collectionId 
            ? collections.find(c => c.id === view.collectionId) 
            : undefined;

        return (
          <CollectionForm 
            initialData={existingCol}
            onSave={(data) => {
                if (existingCol) {
                    updateCollection(existingCol.id, data);
                } else {
                    createCollection(data);
                }
            }} 
            onCancel={() => setView({ type: 'DASHBOARD' })} 
          />
        );
      
      case 'MANAGE_CARDS':
        const colToManage = collections.find(c => c.id === view.collectionId);
        if (!colToManage) return <Dashboard collections={collections} onNavigate={setView} onDeleteCollection={deleteCollection} onEditCollection={(id) => setView({ type: 'COLLECTION_FORM', collectionId: id })} />;
        return (
          <CardManager
            collection={colToManage}
            cards={allCards.filter(c => c.collectionId === colToManage.id)}
            onBack={() => setView({ type: 'DASHBOARD' })}
            onAddCard={(content) => addCard(colToManage.id, content)}
            onUpdateCard={updateCard}
            onDeleteCard={deleteCard}
            onBulkAdd={(contents) => bulkAddCards(colToManage.id, contents)}
          />
        );

      case 'STUDY':
        const colToStudy = collections.find(c => c.id === view.collectionId);
        if (!colToStudy) return <Dashboard collections={collections} onNavigate={setView} onDeleteCollection={deleteCollection} onEditCollection={(id) => setView({ type: 'COLLECTION_FORM', collectionId: id })} />;
        return (
          <StudyMode
            collection={colToStudy}
            cards={allCards.filter(c => c.collectionId === colToStudy.id)}
            onExit={() => setView({ type: 'DASHBOARD' })}
          />
        );

      case 'PRACTICE_SETUP':
        const colToPracticeSetup = collections.find(c => c.id === view.collectionId);
        if (!colToPracticeSetup) return <Dashboard collections={collections} onNavigate={setView} onDeleteCollection={deleteCollection} onEditCollection={(id) => setView({ type: 'COLLECTION_FORM', collectionId: id })} />;
        return (
          <PracticeSetup
            collection={colToPracticeSetup}
            cards={allCards.filter(c => c.collectionId === colToPracticeSetup.id)}
            onBack={() => setView({ type: 'DASHBOARD' })}
            onStart={(q, a) => setView({ type: 'PRACTICE_SESSION', collectionId: colToPracticeSetup.id, qIndex: q, aIndex: a })}
          />
        );

      case 'PRACTICE_SESSION':
        const colToPractice = collections.find(c => c.id === view.collectionId);
        if (!colToPractice) return <Dashboard collections={collections} onNavigate={setView} onDeleteCollection={deleteCollection} onEditCollection={(id) => setView({ type: 'COLLECTION_FORM', collectionId: id })} />;
        return (
          <PracticeSession
            collection={colToPractice}
            cards={allCards.filter(c => c.collectionId === colToPractice.id)}
            qIndex={view.qIndex}
            aIndex={view.aIndex}
            onExit={() => setView({ type: 'DASHBOARD' })}
          />
        );
        
      default:
        return <div>Unknown View</div>;
    }
  };

  // Determine active toast data
  const activeToast = deletedCardData 
    ? { text: 'Card deleted', action: handleUndoCard } 
    : deletedCollectionData 
      ? { text: 'Collection deleted', action: handleUndoCollection } 
      : null;

  return (
    <div className="min-h-screen relative bg-slate-50 text-slate-900">
      {renderView()}

      {/* Undo Toast - Unified for both Cards and Collections */}
      {/* Changed bg to indigo-600 to contrast with dark mobile buttons */}
      {activeToast && (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 w-[90%] max-w-sm bg-indigo-600 text-white px-5 py-3 rounded-full shadow-2xl shadow-indigo-300 flex items-center justify-between gap-4 z-[60] animate-in slide-in-from-bottom-5 fade-in duration-300">
          <span className="text-sm font-medium whitespace-nowrap">{activeToast.text}</span>
          <div className="flex items-center gap-4">
            <div className="w-px h-4 bg-indigo-400"></div>
            <button 
              onClick={activeToast.action}
              className="flex items-center gap-1.5 text-sm font-bold text-white hover:text-indigo-100 transition"
            >
              <Undo size={16} /> Undo
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;