import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import type { WordPair, GameStats, GameMode } from '../types';
import { cn } from '../lib/utils';

interface MultipleChoiceScreenProps {
    vocabulary: WordPair[];
    mode: GameMode;
    onComplete: (stats: GameStats) => void;
    onRestart: () => void;
}

export function MultipleChoiceScreen({ vocabulary, mode, onComplete }: MultipleChoiceScreenProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [stats, setStats] = useState<GameStats>({ correct: 0, incorrect: 0, total: vocabulary.length });
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);

    const currentWord = vocabulary[currentIndex];
    const progress = ((currentIndex) / vocabulary.length) * 100;
    const isWordToMeaning = mode === 'mc-word-to-meaning';

    // Generate options for the current word
    const options = useMemo(() => {
        if (!currentWord) return [];

        // Get 3 random distractors
        const otherWords = vocabulary.filter(w => w !== currentWord);
        const shuffledOthers = [...otherWords].sort(() => 0.5 - Math.random());
        const distractors = shuffledOthers.slice(0, 3);

        // Combine with correct answer and shuffle
        const allOptions = [currentWord, ...distractors];
        return allOptions.sort(() => 0.5 - Math.random());
    }, [currentWord, vocabulary]);

    const handleOptionClick = (index: number) => {
        if (isAnswered) return;

        setSelectedOption(index);
        setIsAnswered(true);

        const selectedWord = options[index];
        const isCorrect = selectedWord === currentWord;

        const newStats = {
            ...stats,
            correct: stats.correct + (isCorrect ? 1 : 0),
            incorrect: stats.incorrect + (isCorrect ? 0 : 1)
        };
        setStats(newStats);

        // Auto-advance
        setTimeout(() => {
            if (currentIndex < vocabulary.length - 1) {
                setCurrentIndex(prev => prev + 1);
                setSelectedOption(null);
                setIsAnswered(false);
            } else {
                onComplete(newStats);
            }
        }, 1500);
    };

    const getOptionText = (pair: WordPair) => isWordToMeaning ? pair.meaning : pair.word;
    const getQuestionText = (pair: WordPair) => isWordToMeaning ? pair.word : pair.meaning;

    return (
        <div className="w-full max-w-3xl mx-auto p-4 flex flex-col items-center min-h-[80vh] justify-center">
            {/* Progress Bar */}
            <div className="w-full h-2 bg-slate-800/50 rounded-full mb-12 overflow-hidden backdrop-blur-sm border border-white/5">
                <motion.div
                    className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5 }}
                />
            </div>

            {/* Question Card */}
            <motion.div
                key={currentIndex}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full mb-12"
            >
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-12 text-center shadow-2xl">
                    <h2 className="text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-white to-slate-400">
                        {getQuestionText(currentWord)}
                    </h2>
                    <p className="text-slate-500 mt-4 uppercase tracking-widest text-sm">
                        {isWordToMeaning ? "Kies de betekenis" : "Kies het woord"}
                    </p>
                </div>
            </motion.div>

            {/* Options Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                {options.map((option, index) => {
                    const isSelected = selectedOption === index;
                    const isCorrect = option === currentWord;

                    let buttonStyle = "bg-slate-800/50 border-white/10 hover:bg-white/10";
                    if (isAnswered) {
                        if (isCorrect) {
                            buttonStyle = "bg-green-500/20 border-green-500/50 text-green-300";
                        } else if (isSelected) {
                            buttonStyle = "bg-red-500/20 border-red-500/50 text-red-300";
                        } else {
                            buttonStyle = "bg-slate-800/20 border-white/5 text-slate-600";
                        }
                    }

                    return (
                        <motion.button
                            key={index}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={!isAnswered ? { scale: 1.02 } : {}}
                            whileTap={!isAnswered ? { scale: 0.98 } : {}}
                            onClick={() => handleOptionClick(index)}
                            disabled={isAnswered}
                            className={cn(
                                "p-6 rounded-2xl border text-lg font-medium transition-all duration-300",
                                "text-left flex items-center justify-between",
                                buttonStyle
                            )}
                        >
                            <span>{getOptionText(option)}</span>
                            {isAnswered && isCorrect && (
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                                    ✅
                                </motion.div>
                            )}
                            {isAnswered && isSelected && !isCorrect && (
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                                    ❌
                                </motion.div>
                            )}
                        </motion.button>
                    );
                })}
            </div>
        </div>
    );
}
