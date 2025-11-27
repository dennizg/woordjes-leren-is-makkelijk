import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { WordPair, GameStats } from '../types';
import { cn } from '../lib/utils';

interface GameScreenProps {
    vocabulary: WordPair[];
    onComplete: (stats: GameStats) => void;
    onRestart: () => void;
}

export function GameScreen({ vocabulary, onComplete, onRestart }: GameScreenProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [stats, setStats] = useState<GameStats>({ correct: 0, incorrect: 0, total: vocabulary.length });
    const [userInput, setUserInput] = useState("");
    const [result, setResult] = useState<'correct' | 'incorrect' | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const currentWord = vocabulary[currentIndex];
    const progress = ((currentIndex) / vocabulary.length) * 100;

    useEffect(() => {
        // Focus input whenever the current card changes
        if (!isFlipped) {
            inputRef.current?.focus();
        }
    }, [currentIndex, isFlipped]);

    const handleSubmit = () => {
        if (isFlipped) return; // Prevent double submission

        const input = userInput.trim().toLowerCase();
        const fullMeaning = currentWord.meaning.trim().toLowerCase();
        // Remove text within parentheses and trim extra whitespace
        const cleanMeaning = currentWord.meaning.replace(/\([^)]*\)/g, '').trim().toLowerCase();

        const isCorrect = input === fullMeaning || input === cleanMeaning;
        setResult(isCorrect ? 'correct' : 'incorrect');
        setIsFlipped(true);

        const newStats = {
            ...stats,
            correct: stats.correct + (isCorrect ? 1 : 0),
            incorrect: stats.incorrect + (isCorrect ? 0 : 1)
        };
        setStats(newStats);

        // Auto-advance after delay
        setTimeout(() => {
            if (currentIndex < vocabulary.length - 1) {
                setCurrentIndex(prev => prev + 1);
                setIsFlipped(false);
                setResult(null);
                setUserInput("");
            } else {
                onComplete(newStats);
            }
        }, 2000);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSubmit();
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto p-4 flex flex-col items-center min-h-[80vh] justify-center">
            {/* Progress Bar */}
            <div className="w-full h-2 bg-slate-800/50 rounded-full mb-12 overflow-hidden backdrop-blur-sm border border-white/5">
                <motion.div
                    className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5 }}
                />
            </div>

            {/* Card Container */}
            <div className="relative w-full aspect-[3/2] perspective-1000 mb-8">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentIndex}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{
                            opacity: 1,
                            scale: 1,
                            rotateY: isFlipped ? 180 : 0
                        }}
                        exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                        transition={{ duration: 0.4, type: "spring", stiffness: 260, damping: 20 }}
                        className="w-full h-full relative preserve-3d cursor-pointer"
                        onClick={handleSubmit}
                        style={{ transformStyle: 'preserve-3d' }}
                    >
                        {/* Front (Word) */}
                        <div className={cn(
                            "absolute inset-0 backface-hidden",
                            "flex items-center justify-center p-8",
                            "bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl",
                            "shadow-[0_0_50px_rgba(0,0,0,0.3)]",
                            "transition-all duration-300"
                        )}>
                            <h2 className="text-5xl md:text-7xl font-bold text-center bg-clip-text text-transparent bg-gradient-to-br from-white to-slate-400">
                                {currentWord.word}
                            </h2>
                            <div className="absolute bottom-6 text-sm text-slate-500 uppercase tracking-widest">
                                Tik of Enter om te zien
                            </div>
                        </div>

                        {/* Back (Meaning & Result) */}
                        <div className={cn(
                            "absolute inset-0 backface-hidden rotate-y-180",
                            "flex flex-col items-center justify-center p-8",
                            "backdrop-blur-xl border rounded-3xl",
                            "shadow-[0_0_50px_rgba(0,0,0,0.3)]",
                            result === 'correct'
                                ? "bg-green-900/80 border-green-500/50 shadow-[0_0_50px_rgba(34,197,94,0.2)]"
                                : "bg-red-900/80 border-red-500/50 shadow-[0_0_50px_rgba(239,68,68,0.2)]"
                        )}>
                            <h2 className={cn(
                                "text-4xl md:text-6xl font-bold text-center mb-4",
                                result === 'correct' ? "text-green-200" : "text-red-200"
                            )}>
                                {currentWord.meaning}
                            </h2>
                            {result === 'incorrect' && (
                                <div className="text-red-300/70 text-lg">
                                    Jij typte: <span className="text-white font-medium">{userInput}</span>
                                </div>
                            )}
                            <div className={cn(
                                "mt-6 px-4 py-2 rounded-full text-sm font-bold uppercase tracking-widest",
                                result === 'correct' ? "bg-green-500/20 text-green-300" : "bg-red-500/20 text-red-300"
                            )}>
                                {result === 'correct' ? "Goed!" : "Fout"}
                            </div>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Input Field */}
            <div className="w-full max-w-md relative">
                <input
                    ref={inputRef}
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isFlipped}
                    placeholder="Typ de betekenis..."
                    className={cn(
                        "w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4",
                        "text-xl text-center text-white placeholder:text-slate-500",
                        "focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50",
                        "disabled:opacity-50 disabled:cursor-not-allowed",
                        "transition-all duration-300"
                    )}
                    autoFocus
                />
            </div>
        </div>
    );
}
