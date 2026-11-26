import React from 'react';

interface VirtualKeyboardProps {
  onKeyPress: (char: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onSubmit?: () => void;
  canSubmit?: boolean;
}

// Synthesized tactile click sound via Web Audio API (100% offline)
function playTactileClick() {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, audioCtx.currentTime + 0.035);
    gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.035);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.035);
  } catch {
    // Ignore if audio policy blocks autoplay
  }
}

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  onKeyPress,
  onBackspace,
  onClear,
  onSubmit,
  canSubmit = false,
}) => {
  const row1 = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
  const row2 = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'];
  const row3 = ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '-', "'"];

  const handleKey = (char: string) => {
    playTactileClick();
    onKeyPress(char);
  };

  const handleBackspace = () => {
    playTactileClick();
    onBackspace();
  };

  const handleClear = () => {
    playTactileClick();
    onClear();
  };

  const handleSubmit = () => {
    if (!canSubmit || !onSubmit) return;
    playTactileClick();
    onSubmit();
  };

  const letterKeyClass =
    'relative min-w-0 flex-1 max-w-[90px] h-[44px] sm:h-[54px] md:h-[65px] rounded-[3px] bg-[rgba(40,0,3,0.28)] hover:bg-[rgba(40,0,3,0.45)] active:bg-[rgba(20,0,2,0.65)] border border-[rgba(255,255,255,0.22)] shadow-[0_2px_0_rgba(51,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.18)] sm:shadow-[0_3px_0_rgba(51,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.18)] flex items-center justify-center font-display text-[16px] sm:text-[20px] md:text-[22px] text-white active:translate-y-[1px] transition-all';

  return (
    <div className="w-full max-w-[1094px] mx-auto px-2 sm:px-4 md:px-6 py-[10px] sm:py-[14px] md:py-[17px] rounded-[8px] sm:rounded-[11.6px] bg-gradient-to-b from-[#F0101C] via-[#C4000C] via-[45%] to-[#8E0008] shadow-[0_18px_40px_rgba(227,0,15,0.35)] select-none flex flex-col gap-[6px] sm:gap-[8px] md:gap-[9px]">
      {/* Row 1: Q - P (10 keys) */}
      <div className="flex justify-center gap-[4px] sm:gap-[6px] md:gap-[9px] w-full">
        {row1.map((letter) => (
          <button
            key={letter}
            type="button"
            onClick={() => handleKey(letter)}
            className={letterKeyClass}
          >
            {letter}
          </button>
        ))}
      </div>

      {/* Row 2: A - L (9 keys) */}
      <div className="flex justify-center gap-[4px] sm:gap-[6px] md:gap-[9px] px-1 sm:px-6 md:px-10 w-full">
        {row2.map((letter) => (
          <button
            key={letter}
            type="button"
            onClick={() => handleKey(letter)}
            className={letterKeyClass}
          >
            {letter}
          </button>
        ))}
      </div>

      {/* Row 3: Z - M, -, ', Delete (Wide) */}
      <div className="flex justify-center gap-[4px] sm:gap-[6px] md:gap-[9px] w-full">
        {row3.map((letter) => (
          <button
            key={letter}
            type="button"
            onClick={() => handleKey(letter)}
            className={letterKeyClass}
          >
            {letter}
          </button>
        ))}
        <button
          type="button"
          onClick={handleBackspace}
          aria-label="Delete"
          className="relative min-w-0 flex-[1.7] sm:flex-[1.9] max-w-[171px] h-[44px] sm:h-[54px] md:h-[65px] rounded-[3px] bg-[rgba(40,0,3,0.28)] hover:bg-[rgba(40,0,3,0.45)] active:bg-[rgba(20,0,2,0.65)] border border-[rgba(255,255,255,0.22)] shadow-[0_2px_0_rgba(51,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.18)] sm:shadow-[0_3px_0_rgba(51,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.18)] flex items-center justify-center gap-[4px] sm:gap-[8px] md:gap-[10px] font-label font-bold text-[12px] sm:text-[15px] md:text-[17.5px] tracking-[1px] sm:tracking-[2.4px] text-white active:translate-y-[1px] transition-all"
        >
          <img
            src="/assets/icons/icon-delete.svg"
            alt=""
            className="size-[16px] sm:size-[20px] md:size-[23px] object-contain pointer-events-none"
          />
          <span className="hidden sm:inline">Delete</span>
        </button>
      </div>

      {/* Row 4: Delete all, Space, NEXT (Go) */}
      <div className="flex justify-center gap-[4px] sm:gap-[6px] md:gap-[9px] w-full">
        <button
          type="button"
          onClick={handleClear}
          className="relative min-w-0 flex-[1.1] sm:flex-[1.2] max-w-[206px] h-[44px] sm:h-[54px] md:h-[65px] px-1 sm:px-2 rounded-[3px] bg-[rgba(40,0,3,0.28)] hover:bg-[rgba(40,0,3,0.45)] active:bg-[rgba(20,0,2,0.65)] border border-[rgba(255,255,255,0.22)] shadow-[0_2px_0_rgba(51,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.18)] sm:shadow-[0_3px_0_rgba(51,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.18)] flex items-center justify-center font-label font-bold text-[10px] sm:text-[14px] md:text-[17.5px] tracking-[0.5px] sm:tracking-[2px] whitespace-nowrap text-white active:translate-y-[1px] transition-all"
        >
          Delete all
        </button>

        <button
          type="button"
          onClick={() => handleKey(' ')}
          className="relative min-w-0 flex-[2.2] sm:flex-[2.8] max-w-[519px] h-[44px] sm:h-[54px] md:h-[65px] rounded-[3px] bg-[rgba(40,0,3,0.28)] hover:bg-[rgba(40,0,3,0.45)] active:bg-[rgba(20,0,2,0.65)] border border-[rgba(255,255,255,0.22)] shadow-[0_2px_0_rgba(51,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.18)] sm:shadow-[0_3px_0_rgba(51,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.18)] flex items-center justify-center font-label font-bold text-[12px] sm:text-[15px] md:text-[17.5px] tracking-[1.5px] sm:tracking-[3.5px] text-white active:translate-y-[1px] transition-all"
        >
          Space
        </button>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit}
          className={`relative min-w-0 flex-[1.6] sm:flex-[1.7] max-w-[317px] h-[44px] sm:h-[54px] md:h-[65px] rounded-[3px] bg-white border border-white shadow-[0_2px_0_rgba(51,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.18)] sm:shadow-[0_3px_0_rgba(51,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.18)] flex items-center justify-center gap-[4px] sm:gap-[10px] font-display text-[15px] sm:text-[19px] md:text-[21px] tracking-[0.8px] sm:tracking-[1.2px] text-[#E4000F] uppercase transition-all ${
            canSubmit
              ? 'opacity-100 hover:bg-[#FFF5F5] active:translate-y-[1px] cursor-pointer'
              : 'opacity-35 cursor-not-allowed'
          }`}
        >
          <span>NEXT</span>
          <img
            src="/assets/icons/icon-arrow-red.svg"
            alt=""
            className="size-[16px] sm:size-[20px] md:size-[23px] object-contain pointer-events-none"
          />
        </button>
      </div>
    </div>
  );
};
