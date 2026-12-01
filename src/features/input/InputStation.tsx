import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Word, Contribution, InputStationState } from '../../types';
import { ApiService } from '../../services/api';
import { WelcomeScreen } from './WelcomeScreen';
import { NameEntryScreen } from './NameEntryScreen';
import { WordSelectionScreen } from '../word-selection/WordSelectionScreen';
import { ConfirmationScreen } from './ConfirmationScreen';
import { SuccessScreen } from './SuccessScreen';
import { WifiOff, RotateCcw, Maximize2 } from 'lucide-react';

function isViewportFullscreen(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const doc = document as Document & {
    webkitFullscreenElement?: Element | null;
    mozFullScreenElement?: Element | null;
    msFullscreenElement?: Element | null;
  };
  if (
    doc.fullscreenElement ||
    doc.webkitFullscreenElement ||
    doc.mozFullScreenElement ||
    doc.msFullscreenElement
  ) {
    return true;
  }
  const isStandalonePwa =
    window.matchMedia?.('(display-mode: fullscreen)').matches ||
    window.matchMedia?.('(display-mode: standalone)').matches ||
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
  if (isStandalonePwa) return true;

  // Detect browser Kiosk mode (--kiosk) or F11 fullscreen
  return (
    window.screen?.height > 0 &&
    window.screen?.width > 0 &&
    window.innerHeight >= window.screen.height - 1 &&
    window.innerWidth >= window.screen.width - 1
  );
}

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
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => isViewportFullscreen());
  const [fullscreenHint, setFullscreenHint] = useState<string | null>(null);
  const hasWordsRef = useRef(false);

  // Load words on mount
  const loadWords = useCallback(async () => {
    try {
      setIsLoadingWords(true);
      const data = await ApiService.getWords();
      setWords(data);
      hasWordsRef.current = data.length > 0;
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
        if (!hasWordsRef.current) {
          loadWords();
        }
      } catch {
        setIsServerOffline(true);
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [loadWords]);

  // Track fullscreen status so the Fullscreen button hides automatically once active
  useEffect(() => {
    const syncFullscreen = () => {
      setIsFullscreen(isViewportFullscreen());
    };
    syncFullscreen();
    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen);
    document.addEventListener('mozfullscreenchange', syncFullscreen);
    document.addEventListener('MSFullscreenChange', syncFullscreen);
    window.addEventListener('resize', syncFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncFullscreen);
      document.removeEventListener('mozfullscreenchange', syncFullscreen);
      document.removeEventListener('MSFullscreenChange', syncFullscreen);
      window.removeEventListener('resize', syncFullscreen);
    };
  }, []);

  const handleEnterFullscreen = useCallback(async () => {
    const el = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
      mozRequestFullScreen?: () => Promise<void> | void;
      msRequestFullscreen?: () => Promise<void> | void;
    };
    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
      } else if (el.mozRequestFullScreen) {
        await el.mozRequestFullScreen();
      } else if (el.msRequestFullscreen) {
        await el.msRequestFullscreen();
      } else {
        setFullscreenHint('Di iPad/Safari: ketuk Share → Add to Home Screen untuk layar penuh.');
        setTimeout(() => setFullscreenHint(null), 6000);
        return;
      }
      setIsFullscreen(isViewportFullscreen());
    } catch {
      setFullscreenHint('Fullscreen diblokir browser. Gunakan Add to Home Screen atau tekan F11.');
      setTimeout(() => setFullscreenHint(null), 6000);
    }
  }, []);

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
      className="relative w-screen h-screen h-dvh bg-[#050001] text-[#EFECEB] overflow-hidden flex flex-col bg-cover bg-center bg-no-repeat"
      style={
        currentState === 'CONFIRMATION'
          ? { backgroundColor: '#050001' }
          : { backgroundImage: "url('/assets/backgrounds/kiosk-bg.png')" }
      }
    >
      {/* Offline Alert Banner */}
      {isServerOffline && (
        <div className="bg-rose-950/90 border-b border-rose-500/40 text-rose-200 text-xs font-mono px-4 py-2 flex items-center justify-between z-50 shadow-md flex-shrink-0">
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

      {/* Fullscreen Button for Tablet/Kiosk (disappears automatically when already in fullscreen) */}
      {!isFullscreen && (
        <button
          type="button"
          onClick={handleEnterFullscreen}
          title="Masuk ke Mode Layar Penuh (Fullscreen)"
          className={`fixed z-50 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[rgba(11,2,4,0.8)] hover:bg-[#E4000F] border border-white/25 hover:border-[#E4000F] text-[#EFECEB] text-xs font-label font-semibold tracking-[1.5px] uppercase backdrop-blur-md shadow-lg transition-all cursor-pointer ${
            currentState === 'WELCOME' || currentState === 'SUCCESS'
              ? 'top-3 sm:top-5 left-1/2 -translate-x-1/2'
              : 'top-4 sm:top-6 right-16 sm:right-[72px]'
          }`}
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>Fullscreen</span>
        </button>
      )}

      {/* Optional iPad/Safari Fullscreen Instruction Toast */}
      {fullscreenHint && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[rgba(11,2,4,0.92)] border border-[#E4000F] text-[#EFECEB] text-xs font-sans px-4 py-2 rounded-[4px] shadow-xl max-w-[90vw] text-center">
          {fullscreenHint}
        </div>
      )}

      {/* Operator Emergency Reset Shortcut in top right corner */}
      {currentState !== 'WELCOME' && currentState !== 'SUCCESS' && (
        <button
          type="button"
          onClick={resetFlow}
          title="Reset ke Layar Awal (Operator)"
          className="absolute top-4 sm:top-6 right-4 sm:right-6 z-40 p-2.5 rounded-full bg-[rgba(11,2,4,0.55)] border border-[rgba(239,236,235,0.16)] text-[#A59B9C] hover:text-white transition-all opacity-40 hover:opacity-100"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      )}

      {/* Main Screen Router */}
      <div className="flex-1 w-full min-h-0 relative">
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
