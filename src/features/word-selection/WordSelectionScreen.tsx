import React, { useState, useMemo } from 'react';
import { Word } from '../../types';
import { KioskBackButton, StepIndicator } from '../../components/KioskBackAndStep';
import { X } from 'lucide-react';
import { experienceCopy } from '../../config/experienceCopy';

interface WordSelectionScreenProps {
  words: Word[];
  visitorName: string;
  selectedWord: Word | null;
  onSelectWord: (word: Word) => void;
  onContinue: () => void;
  onBack: () => void;
}

export const WordSelectionScreen: React.FC<WordSelectionScreenProps> = ({
  words,
  visitorName,
  selectedWord,
  onSelectWord,
  onContinue,
  onBack,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const copy = experienceCopy.wordSelection;

  // Extract distinct categories
  const categories = useMemo(() => {
    const cats = Array.from(new Set(words.map((w) => w.category)));
    return ['ALL', ...cats];
  }, [words]);

  // Filter words by category and search
  const filteredWords = useMemo(() => {
    return words.filter((w) => {
      const matchCat = selectedCategory === 'ALL' || w.category === selectedCategory;
      const matchSearch = w.text.toLowerCase().includes(searchQuery.trim().toLowerCase());
      return matchCat && matchSearch;
    });
  }, [words, selectedCategory, searchQuery]);

  return (
    <div className="relative w-full h-full flex flex-col px-3 sm:px-[43px] pt-3 sm:pt-[25px] pb-4 sm:pb-6 select-none overflow-hidden max-w-[1180px] mx-auto">
      {/* 1. TOP BAR: Back Button + Centered STEP 2 / 3 */}
      <div className="relative w-full flex items-center justify-center min-h-[52px] sm:min-h-[66px] z-10 flex-shrink-0">
        <div className="absolute left-0 top-0">
          <KioskBackButton onClick={onBack} />
        </div>
        <StepIndicator stepNumber={2} />
      </div>

      {/* 2. TITLE ROW, SEARCH BAR & CATEGORY CHIPS */}
      <div className="w-full max-w-[1094px] mx-auto flex flex-col gap-[10px] sm:gap-[16px] mt-2 sm:mt-4 z-10 flex-shrink-0">
        {/* Title Row */}
        <div className="flex items-end justify-between uppercase gap-3">
          <h2 className="font-display text-[26px] sm:text-[36px] md:text-[42.5px] leading-[1.08] tracking-[0.42px] coke-headline-gradient">
            {copy.headline}
          </h2>
          <span className="font-label font-bold text-[14px] sm:text-[19.1px] tracking-[2.5px] sm:tracking-[3.8px] text-[#EFECEB] whitespace-nowrap">
            Hi, {visitorName}
          </span>
        </div>

        {/* Search Input */}
        <div className="w-full h-[42px] sm:h-[48px] px-[16px] sm:px-[20px] rounded-[2px] bg-[rgba(11,2,4,0.6)] border border-[rgba(239,236,235,0.16)] focus-within:border-[rgba(239,236,235,0.45)] flex items-center gap-[12px] sm:gap-[16px] transition-colors">
          <img
            src="/assets/icons/icon-search.svg"
            alt=""
            className="size-[18px] sm:size-[23px] object-contain pointer-events-none flex-shrink-0"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            className="w-full bg-transparent font-sans font-medium text-[15px] sm:text-[19px] text-[#EFECEB] placeholder-[#8A7F80] outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="text-[#A59B9C] hover:text-white transition-colors"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}
        </div>

        {/* Category Chips */}
        <div className="w-full flex items-center gap-[8px] sm:gap-[10px] overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`h-[38px] sm:h-[48px] min-w-[100px] sm:min-w-[140px] px-3 sm:px-4 rounded-[2px] border font-label font-semibold text-[13px] sm:text-[16px] md:text-[17.5px] tracking-[1.5px] sm:tracking-[2.4px] uppercase whitespace-nowrap flex-shrink-0 transition-all ${
                  isSelected
                    ? 'bg-[#EFECEB] border-[#EFECEB] text-[#050001]'
                    : 'bg-[rgba(11,2,4,0.5)] border-[rgba(239,236,235,0.16)] text-[#EFECEB] hover:border-[rgba(239,236,235,0.4)]'
                }`}
              >
                {cat === 'ALL' ? 'ALL' : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. WORD GRID (4 columns on desktop, 3 on tablet, 2 on mobile) */}
      <div className="flex-1 overflow-y-auto mt-3 sm:mt-4 pb-28 w-full max-w-[1094px] mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-[8px] sm:gap-[12px] content-start z-10 no-scrollbar">
        {filteredWords.map((word) => {
          const isSelected = selectedWord?.id === word.id;
          return (
            <button
              key={word.id}
              type="button"
              onClick={() => onSelectWord(word)}
              className={`h-[54px] sm:h-[66px] px-3 sm:px-4 rounded-[2px] border flex items-center justify-center font-display text-[16px] sm:text-[20px] md:text-[21.5px] tracking-[0.65px] uppercase transition-all select-none ${
                isSelected
                  ? 'bg-gradient-to-b from-[#FF1A24] via-[#E4000F] via-[55%] to-[#A8000B] border-[#FFB0A6] text-white shadow-[0_8px_12px_rgba(227,0,15,0.5)]'
                  : 'bg-[rgba(10,1,2,0.82)] border-[rgba(239,236,235,0.16)] text-[#EFECEB] hover:border-[rgba(239,236,235,0.45)]'
              }`}
            >
              <span className="truncate">{word.text}</span>
            </button>
          );
        })}

        {filteredWords.length === 0 && (
          <div className="col-span-full py-12 sm:py-16 flex flex-col items-center justify-center text-[#A59B9C]">
            <p className="text-sm sm:text-base font-sans">
              {copy.emptySearch} &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('ALL');
              }}
              className="mt-3 sm:mt-4 px-4 sm:px-5 py-2 sm:py-2.5 rounded-[2px] border border-[rgba(239,236,235,0.2)] bg-[rgba(11,2,4,0.7)] text-white font-label text-xs sm:text-sm tracking-[2px] uppercase"
            >
              {copy.resetSearchCta}
            </button>
          </div>
        )}
      </div>

      {/* 4. FLOATING BOTTOM-RIGHT NEXT CTA (Figma 382:1254) */}
      {selectedWord && (
        <div className="fixed sm:absolute bottom-4 sm:bottom-6 right-4 sm:right-[43px] z-30">
          <button
            type="button"
            onClick={onContinue}
            className="coke-btn-figma w-[200px] sm:w-[280px] md:w-[317px] h-[52px] sm:h-[62px] md:h-[66px] flex items-center justify-center gap-[10px] sm:gap-[14px] cursor-pointer shadow-[0_12px_32px_rgba(227,0,15,0.45)]"
          >
            <span className="font-display text-[17px] sm:text-[20px] md:text-[21px] tracking-[1px] uppercase text-white">
              {copy.continueCta}
            </span>
            <img
              src="/assets/icons/icon-arrow.svg"
              alt=""
              className="size-[18px] sm:size-[22px] md:size-[25px] object-contain pointer-events-none"
            />
          </button>
        </div>
      )}
    </div>
  );
};
