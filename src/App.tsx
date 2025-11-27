import { useState } from 'react';
import { Background } from './components/Background';
import { UploadScreen } from './components/UploadScreen';
import { GameScreen } from './components/GameScreen';
import { ModeSelectScreen } from './components/ModeSelectScreen';
import { MultipleChoiceScreen } from './components/MultipleChoiceScreen';
import type { WordPair, GameState, GameStats, GameMode } from './types';
import { AnimatePresence, motion } from 'framer-motion';
import { Trophy, RotateCcw } from 'lucide-react';

function App() {
  const [gameState, setGameState] = useState<GameState>('upload');
  const [vocabulary, setVocabulary] = useState<WordPair[]>([]);
  const [gameMode, setGameMode] = useState<GameMode>('ordered');
  const [activeVocabulary, setActiveVocabulary] = useState<WordPair[]>([]);
  const [stats, setStats] = useState<GameStats | null>(null);
  const [listTitle, setListTitle] = useState<string>("");

  const handleUpload = (data: WordPair[], title: string) => {
    setVocabulary(data);
    setListTitle(title);
    setGameState('mode-select');
  };

  const handleSelectMode = (mode: GameMode) => {
    setGameMode(mode);

    let listToPlay = [...vocabulary];
    if (mode === 'random') {
      listToPlay = listToPlay.sort(() => 0.5 - Math.random());
    }

    setActiveVocabulary(listToPlay);
    setGameState('playing');
  };

  const handleGameComplete = (finalStats: GameStats) => {
    setStats(finalStats);
    setGameState('summary');
  };

  const handleRestart = () => {
    setGameState('upload');
    setVocabulary([]);
    setActiveVocabulary([]);
    setStats(null);
    setListTitle("");
  };

  const handleBackToMenu = () => {
    setStats(null);
    setGameState('mode-select');
  };

  return (
    <main className="relative min-h-screen text-white overflow-hidden font-sans">
      <Background />

      <AnimatePresence mode="wait">
        {gameState === 'upload' && (
          <motion.div
            key="upload"
            exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
            transition={{ duration: 0.5 }}
          >
            <UploadScreen onUpload={handleUpload} />
          </motion.div>
        )}

        {gameState === 'mode-select' && (
          <motion.div
            key="mode-select"
            initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
            transition={{ duration: 0.5 }}
          >
            <ModeSelectScreen onSelectMode={handleSelectMode} title={listTitle} />
          </motion.div>
        )}

        {gameState === 'playing' && (
          <motion.div
            key="game"
            initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
            transition={{ duration: 0.5 }}
            className="flex items-center justify-center min-h-screen"
          >
            {(gameMode === 'ordered' || gameMode === 'random') ? (
              <GameScreen
                vocabulary={activeVocabulary}
                onComplete={handleGameComplete}
                onRestart={handleRestart}
              />
            ) : (
              <MultipleChoiceScreen
                vocabulary={activeVocabulary}
                mode={gameMode}
                onComplete={handleGameComplete}
                onRestart={handleRestart}
              />
            )}
          </motion.div>
        )}

        {gameState === 'summary' && stats && (
          <motion.div
            key="summary"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center justify-center min-h-screen p-4"
          >
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-12 text-center max-w-lg w-full shadow-2xl">
              <div className="inline-flex p-4 rounded-full bg-yellow-500/20 text-yellow-400 mb-6 ring-1 ring-yellow-500/50">
                <Trophy className="w-12 h-12" />
              </div>

              <h2 className="text-4xl font-bold mb-2">Goed gedaan!</h2>
              <p className="text-slate-400 mb-8">Dit is je resultaat</p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-4 rounded-2xl bg-green-500/10 border border-green-500/20">
                  <div className="text-3xl font-bold text-green-400">{stats.correct}</div>
                  <div className="text-sm text-green-500/70">Goed</div>
                </div>
                <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20">
                  <div className="text-3xl font-bold text-red-400">{stats.incorrect}</div>
                  <div className="text-sm text-red-500/70">Fout</div>
                </div>
              </div>

              <div className="flex gap-4 justify-center">
                <button
                  onClick={handleBackToMenu}
                  className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors font-medium"
                >
                  Kies Spelmodus
                </button>
                <button
                  onClick={handleRestart}
                  className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 transition-colors font-medium flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Nieuwe Lijst
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default App;
