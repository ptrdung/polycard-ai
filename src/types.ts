export interface Card {
  id: string;
  collectionId: string;
  // Content array matches the order of sides defined in the collection
  content: string[]; 
  createdAt: number;
}

export interface Collection {
  id: string;
  title: string;
  description: string;
  // Labels for the sides, e.g., ["Front", "Back"] or ["Kanji", "Kana", "English"]
  sideLabels: string[];
  themeColor: string; // Hex or Tailwind class stub
  createdAt: number;
}

export type ViewState = 
  | { type: 'DASHBOARD' }
  | { type: 'COLLECTION_FORM', collectionId?: string } // Create or Edit Collection Metadata
  | { type: 'MANAGE_CARDS', collectionId: string }
  | { type: 'STUDY', collectionId: string }
  | { type: 'PRACTICE_SETUP', collectionId: string }
  | { type: 'PRACTICE_SESSION', collectionId: string, qIndex: number, aIndex: number };

export interface GenerationRequest {
  topic: string;
  count: number;
  collectionId: string;
  sideLabels: string[];
}