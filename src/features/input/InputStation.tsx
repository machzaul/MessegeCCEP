import React, { useState, useEffect, useCallback } from 'react';
import { Word, Contribution, InputStationState } from '../../types';
import { ApiService } from '../../services/api';
import { WelcomeScreen } from './WelcomeScreen';
import { NameEntryScreen } from './NameEntryScreen';
import { WordSelectionScreen } from '../word-selection/WordSelectionScreen';
import { ConfirmationScreen } from './ConfirmationScreen';
import { SuccessScreen } from './SuccessScreen';
import { WifiOff, RotateCcw } from 'lucide-react';

export const InputStation: React.FC = () => {
  const [currentState, setCurrentState] = useState<InputStationState>('WELCOME');
  const [visitorName, setVisitorName] = useState<string>('');
  const [selectedWord, setSelectedWord] = useState<Word | null>(null);
  const [words, setWords] = useState<Word[]>([]);
  const [isLoadingWords, setIsLoadingWords] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [lastContribution, setLastContribution] = useState<Contribution | null>(null);
  const [isServerOffline, setIsServerOffline] = useState(false);

  // Load words on mount
  const loadWords = useCallback(async () => {
    try {
      setIsLoadingWords(true);
      const data = await ApiService.getWords();
      setWords(data);
      setIsServerOffline(false);
    } catch (err) {
      console.error('[InputStation] Failed to load words:', err);
      setIsServerOffline(true);
    } finally {
      setIsLoadingWords(false);
    }
  }, []);

  useEffect(() => {
    loadWords();
    const interval = setInterval(async () => {
      try {
        await ApiService.getHealth();
        setIsServerOffline(false);
      } catch {
        setIsServerOffline(true);
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [loadWords]);

  const resetFlow = useCallback(() => {
    setVisitorName('');
    setSelectedWord(null);
    setSubmissionError(null);
    setLastContribution(null);
    setIsSubmitting(false);
    setIsLaunching(false);
    setCurrentState('WELCOME');
  }, []);

  const handleStart = () => {
    setCurrentState('NAME_ENTRY');
  };

  const handleNameContinue = (name: string) => {
    setVisitorName(name);
    setCurrentState('WORD_SELECTION');
  };

  const handleWordSelect = (word: Word) => {
    setSelectedWord(word);
  };

  const handleWordContinue = () => {
    if (selectedWord) {
      setSubmissionError(null);
      setCurrentState('CONFIRMATION');
    }
  };

  const handleConfirmSubmission = async () => {
    if (!selectedWord || !visitorName.trim() || isSubmitting || isLaunching) return;

    try {
      setIsSubmitting(true);
      setSubmissionError(null);

      // Generate robust idempotency key
      const idempotencyKey = `kiosk-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

      const response = await ApiService.submitContribution({
        visitor_name: visitorName.trim(),
        word_id: selectedWord.id,
        idempotency_key: idempotencyKey,
      });

      setLastContribution(response.contribution);
      // Trigger the upward 3D exit animation across the top edge (image 5.jpg)!
      setIsLaunching(true);
    } catch (err: any) {
      console.error('[InputStation] Submission failed:', err);
      setSubmissionError(err.message || 'Gagal mengirim ke dinding. Silakan coba lagi.');
      setIsSubmitting(false);
    }
  };

  const handleExitComplete = () => {
    setIsLaunching(false);
    setIsSubmitting(false);
    setCurrentState('SUCCESS');
  };

  return (
    <div
      className="relative w-screen h-screen bg-[#050001] text-[#EFECEB] overflow-hidden flex flex-col bg-cover bg-center bg-no-repeat"
      style={
        currentState === 'CONFIRMATION'
          ? { backgroundColor: '#050001' }
          : { backgroundImage: "url('/assets/backgrounds/kiosk-bg.png')" }
      }
    >
      {/* Offline Alert Banner */}
      {isServerOffline && (
        <div className="bg-rose-950/90 border-b border-rose-500/40 text-rose-200 text-xs font-mono px-4 py-2 flex items-center justify-between z-50 shadow-md">
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-rose-400 animate-pulse" />
            <span>Koneksi server lokal terputus. Memeriksa localhost:3001...</span>
          </div>
          <button
            type="button"
            onClick={loadWords}
            className="underline hover:text-white text-xs font-semibold"
          >
            Hubungkan Ulang
          </button>
        </div>
      )}

      {/* Operator Emergency Reset Shortcut in top right corner */}
      {currentState !== 'WELCOME' && currentState !== 'SUCCESS' && (
        <button
          type="button"
          onClick={resetFlow}
          title="Reset ke Layar Awal (Operator)"
          className="absolute top-6 right-6 z-40 p-2.5 rounded-full bg-[rgba(11,2,4,0.55)] border border-[rgba(239,236,235,0.16)] text-[#A59B9C] hover:text-white transition-all opacity-40 hover:opacity-100"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      )}

      {/* Main Screen Router */}
      <div className="flex-1 w-full h-full relative">
        {currentState === 'WELCOME' && <WelcomeScreen onStart={handleStart} />}

        {currentState === 'NAME_ENTRY' && (
          <NameEntryScreen
            initialName={visitorName}
            onContinue={handleNameContinue}
            onBack={() => setCurrentState('WELCOME')}
            maxNameLength={16}
          />
        )}

        {currentState === 'WORD_SELECTION' && (
          <WordSelectionScreen
            words={words}
            visitorName={visitorName}
            selectedWord={selectedWord}
            onSelectWord={handleWordSelect}
            onContinue={handleWordContinue}
            onBack={() => setCurrentState('NAME_ENTRY')}
          />
        )}

        {currentState === 'CONFIRMATION' && selectedWord && (
          <ConfirmationScreen
            visitorName={visitorName}
            selectedWord={selectedWord}
            onConfirm={handleConfirmSubmission}
            onBack={() => setCurrentState('WORD_SELECTION')}
            isSubmitting={isSubmitting}
            isLaunching={isLaunching}
            onExitComplete={handleExitComplete}
            error={submissionError}
          />
        )}

        {currentState === 'SUCCESS' && (
          <div className="w-full h-full animate-rise-in">
            <SuccessScreen
              contribution={lastContribution}
              onReset={resetFlow}
              autoResetDelaySeconds={60}
            />
          </div>
        )}
      </div>
    </div>
  );
};
