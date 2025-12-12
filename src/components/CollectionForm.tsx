import React, { useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { Collection } from '../types';
import { COLORS } from '../constants';

interface CollectionFormProps {
  initialData?: Collection;
  onSave: (data: Omit<Collection, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

const CollectionForm: React.FC<CollectionFormProps> = ({ initialData, onSave, onCancel }) => {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [themeColor, setThemeColor] = useState(initialData?.themeColor || COLORS[0].value);
  // Default to 2 sides if new
  const [sideLabels, setSideLabels] = useState<string[]>(initialData?.sideLabels || ['Front', 'Back']);

  const handleAddSide = () => setSideLabels([...sideLabels, `Side ${sideLabels.length + 1}`]);
  const handleRemoveSide = (idx: number) => {
    if (sideLabels.length <= 1) return;
    setSideLabels(sideLabels.filter((_, i) => i !== idx));
  };
  const handleLabelChange = (idx: number, val: string) => {
    const newLabels = [...sideLabels];
    newLabels[idx] = val;
    setSideLabels(newLabels);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({ title, description, sideLabels, themeColor });
  };

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-6 animate-fade-in-up">
      <button onClick={onCancel} className="flex items-center text-slate-500 hover:text-slate-900 mb-6 transition">
        <ArrowLeft size={18} className="mr-2" /> Back to Dashboard
      </button>
      
      <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-6 md:p-8 border border-slate-100">
        <h2 className="text-2xl font-bold mb-6 text-slate-900">{initialData ? 'Edit Collection' : 'Create New Collection'}</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Collection Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition"
              placeholder="e.g., Japanese Vocabulary"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Description (Optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition"
              placeholder="What is this deck about?"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">Theme Color</label>
            <div className="flex flex-wrap gap-3">
              {COLORS.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setThemeColor(c.value)}
                  className={`w-10 h-10 rounded-full ${c.value} transition-transform hover:scale-110 ${themeColor === c.value ? 'ring-4 ring-offset-2 ring-slate-200 scale-110' : ''}`}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm font-semibold text-slate-700">Card Structure (Sides)</label>
              <button 
                type="button" 
                onClick={handleAddSide} 
                className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition"
              >
                + Add Side
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4">Define what fields each flashcard will have (e.g., Term, Definition, Example).</p>
            
            <div className="space-y-3">
              {sideLabels.map((label, idx) => (
                <div key={idx} className="flex gap-2 items-center animate-fade-in-up" style={{ animationDelay: `${idx * 50}ms` }}>
                  <span className="text-xs font-mono text-slate-400 w-6 text-center">{idx + 1}</span>
                  <input
                    type="text"
                    value={label}
                    onChange={(e) => handleLabelChange(idx, e.target.value)}
                    className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none text-sm"
                    placeholder={`Side ${idx + 1} Label`}
                    required
                  />
                  {sideLabels.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSide(idx)}
                      className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
             <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 rounded-xl text-slate-600 font-medium hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-8 py-3 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 shadow-lg shadow-slate-200 transition transform hover:-translate-y-0.5 active:translate-y-0"
            >
              {initialData ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CollectionForm;