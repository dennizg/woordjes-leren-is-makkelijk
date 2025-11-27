import { motion } from 'framer-motion';
import { Type, Shuffle, List, ArrowRightLeft } from 'lucide-react';
import type { GameMode } from '../types';
import { cn } from '../lib/utils';

interface ModeSelectScreenProps {
    onSelectMode: (mode: GameMode) => void;
    title: string;
}

export function ModeSelectScreen({ onSelectMode, title }: ModeSelectScreenProps) {
    const modes: { id: GameMode; title: string; description: string; icon: React.ReactNode; color: string }[] = [
        {
            id: 'ordered',
            title: 'Typen (Volgorde)',
            description: 'Oefen de lijst van boven naar beneden.',
            icon: <List className="w-8 h-8" />,
            color: 'from-blue-500 to-cyan-500'
        },
        {
            id: 'random',
            title: 'Typen (Willekeurig)',
            description: 'Oefen de lijst in willekeurige volgorde.',
            icon: <Shuffle className="w-8 h-8" />,
            color: 'from-purple-500 to-pink-500'
        },
        {
            id: 'mc-word-to-meaning',
            title: 'Meerkeuze (1 -> 2)',
            description: 'Kies de juiste betekenis bij het woord.',
            icon: <Type className="w-8 h-8" />,
            color: 'from-green-500 to-emerald-500'
        },
        {
            id: 'mc-meaning-to-word',
            title: 'Meerkeuze (2 -> 1)',
            description: 'Kies het juiste woord bij de betekenis.',
            icon: <ArrowRightLeft className="w-8 h-8" />,
            color: 'from-orange-500 to-red-500'
        }
    ];

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-12"
            >
                <h2 className="text-xl text-slate-400 uppercase tracking-widest mb-2">Gekozen Lijst</h2>
                <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                    {title}
                </h1>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl w-full">
                {modes.map((mode, index) => (
                    <motion.button
                        key={mode.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ scale: 1.02, y: -5 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => onSelectMode(mode.id)}
                        className="group relative overflow-hidden rounded-3xl p-1 text-left"
                    >
                        {/* Gradient Border */}
                        <div className={cn(
                            "absolute inset-0 opacity-50 group-hover:opacity-100 transition-opacity duration-300",
                            "bg-gradient-to-br",
                            mode.color
                        )} />

                        {/* Content */}
                        <div className="relative h-full bg-slate-900/90 backdrop-blur-xl rounded-[22px] p-8 border border-white/5 group-hover:bg-slate-900/80 transition-colors">
                            <div className={cn(
                                "inline-flex p-3 rounded-2xl mb-4 bg-gradient-to-br opacity-80 group-hover:opacity-100 transition-opacity",
                                mode.color
                            )}>
                                <div className="text-white">
                                    {mode.icon}
                                </div>
                            </div>

                            <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-slate-300 transition-all">
                                {mode.title}
                            </h3>
                            <p className="text-slate-400 group-hover:text-slate-300 transition-colors">
                                {mode.description}
                            </p>
                        </div>
                    </motion.button>
                ))}
            </div>
        </div>
    );
}
