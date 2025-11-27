export interface WordPair {
    word: string;
    meaning: string;
}

export type GameState = 'upload' | 'mode-select' | 'playing' | 'summary';
export type GameMode = 'ordered' | 'random' | 'mc-word-to-meaning' | 'mc-meaning-to-word';


export interface GameStats {
    correct: number;
    incorrect: number;
    total: number;
}
