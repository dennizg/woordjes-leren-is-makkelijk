import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import Papa from 'papaparse';

import { cn } from '../lib/utils';
import type { WordPair } from '../types';

interface UploadScreenProps {
    onUpload: (data: WordPair[], title: string) => void;
}

export function UploadScreen({ onUpload }: UploadScreenProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFile = useCallback((file: File) => {
        if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
            setError('Upload alsjeblieft een geldig .csv bestand');
            return;
        }

        Papa.parse(file, {
            complete: (results) => {
                const data = results.data as string[][];

                if (data.length < 2) {
                    setError('CSV bestand is leeg of bevat geen data');
                    return;
                }

                // Extract headers from the first row
                const headers = data[0];
                const title = headers.length >= 2 ? `${headers[0]} - ${headers[1]}` : 'Woordenlijst';

                // Filter empty rows and map to WordPair, skipping the first row (headers)
                const validPairs: WordPair[] = data
                    .slice(1) // Skip headers
                    .filter(row => row.length >= 2 && row[0] && row[1])
                    .map(row => ({
                        word: row[0].trim(),
                        meaning: row[1].trim()
                    }));

                if (validPairs.length === 0) {
                    setError('Geen geldige woordparen gevonden in CSV (na headers)');
                } else {
                    onUpload(validPairs, title);
                }
            },
            error: (err) => {
                setError('Fout bij lezen CSV: ' + err.message);
            }
        });
    }, [onUpload]);

    const onDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const onDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const onDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        setError(null);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="text-center mb-12"
            >
                <h1 className="text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mb-4 drop-shadow-lg">
                    Woorden of Defenities Leren
                </h1>
                <p className="text-xl text-slate-400">
                    Upload je lijst en begin de reis.
                </p>
            </motion.div>

            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="w-full max-w-xl"
            >
                <div
                    onDragOver={onDragOver}
                    onDragLeave={onDragLeave}
                    onDrop={onDrop}
                    className={cn(
                        "relative group cursor-pointer",
                        "border-2 border-dashed rounded-3xl p-12",
                        "transition-all duration-300 ease-out",
                        "backdrop-blur-md bg-white/5",
                        isDragging
                            ? "border-purple-500 bg-purple-500/10 scale-105 shadow-[0_0_30px_rgba(168,85,247,0.3)]"
                            : "border-slate-700 hover:border-slate-500 hover:bg-white/10"
                    )}
                >
                    <input
                        type="file"
                        accept=".csv"
                        onChange={onInputChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />

                    <div className="flex flex-col items-center gap-6 text-slate-300 group-hover:text-white transition-colors">
                        <div className={cn(
                            "p-4 rounded-full bg-slate-800/50 ring-1 ring-white/10 shadow-xl",
                            "group-hover:scale-110 group-hover:bg-purple-500/20 group-hover:ring-purple-500/50 transition-all duration-300"
                        )}>
                            <Upload className="w-10 h-10" />
                        </div>
                        <div className="text-center space-y-2">
                            <p className="text-xl font-medium">Sleep je CSV bestand hier</p>
                            <p className="text-sm text-slate-500 group-hover:text-slate-400">of klik om te bladeren</p>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-900/50 px-3 py-1.5 rounded-full border border-white/5">
                            <FileText className="w-3 h-3" />
                            <span>Format: Woord, Betekenis</span>
                        </div>
                    </div>
                </div>
            </motion.div>

            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mt-6 flex items-center gap-2 text-red-400 bg-red-950/30 px-4 py-2 rounded-lg border border-red-900/50"
                    >
                        <AlertCircle className="w-4 h-4" />
                        <span>{error}</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
