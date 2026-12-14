import React, { useState, useEffect, useRef } from 'react';
import {
  Clipboard,
  RotateCcw,
  BookOpen,
  ArrowRight,
  Check,
  Calendar,
} from 'lucide-react';
import { Header } from './components/Header';
import { CitationResultCard } from './components/CitationResultCard';
import { BibliographyList } from './components/BibliographyList';
import { Footer } from './components/Footer';
import { FormattedReferenceResult } from './types';
import {
  formatULHarvardReference,
  extractAccessDateFromText,
} from './utils/ulHarvardFormatter';

const LOCAL_STORAGE_BIBLIOGRAPHY_KEY = 'city_ul_bibliography_v3';

export default function App() {
  const [savedBibliography, setSavedBibliography] = useState<FormattedReferenceResult[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_BIBLIOGRAPHY_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed to load bibliography from localStorage', e);
    }
    return [];
  });

  const [inputText, setInputText] = useState('');
  const [accessDate, setAccessDate] = useState('');
  const [needsAccessDatePrompt, setNeedsAccessDatePrompt] = useState(false);
  const [pasteHint, setPasteHint] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<FormattedReferenceResult[]>([]);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);

  // Save bibliography to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_BIBLIOGRAPHY_KEY, JSON.stringify(savedBibliography));
    } catch (e) {
      console.error(e);
    }
  }, [savedBibliography]);

  const executeFormat = async (rawInput: string, chosenAccessDate: string) => {
    setIsLoading(true);
    setNeedsAccessDatePrompt(false);

    try {
      let formattedResults: FormattedReferenceResult[] = [];

      try {
        const response = await fetch('/api/format-reference', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            rawInput: rawInput.trim(),
            accessDate: chosenAccessDate || undefined,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          if (data.results && data.results.length > 0) {
            formattedResults = data.results;
          }
        }
      } catch (networkError) {
        console.warn('API route unavailable on current host, using local UL Harvard engine', networkError);
      }

      if (formattedResults.length === 0) {
        const localFormatted = formatULHarvardReference(
          rawInput.trim(),
          chosenAccessDate || undefined
        );
        formattedResults = [localFormatted];
      }

      setResults(formattedResults);
    } catch (err: any) {
      console.error('Formatting error:', err);
      const fallbackResult = formatULHarvardReference(
        rawInput.trim(),
        chosenAccessDate || undefined
      );
      setResults([fallbackResult]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle reference submission — ask for access date if missing and not already in text
  const handleSubmitReference = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    const hasInlineAccessDate = Boolean(extractAccessDateFromText(inputText));
    if (!accessDate.trim() && !hasInlineAccessDate) {
      setNeedsAccessDatePrompt(true);
      setTimeout(() => {
        dateInputRef.current?.focus();
      }, 50);
      return;
    }

    await executeFormat(inputText, accessDate);
  };

  const handleContinueWithoutAccessDate = async () => {
    if (!inputText.trim()) return;
    await executeFormat(inputText, '');
  };

  const handlePasteClipboard = async () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.readText) {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          setInputText(text);
          setNeedsAccessDatePrompt(false);
          setPasteHint(false);
          return;
        }
      } catch {
        // Clipboard readText can be blocked by iframe permissions policy
      }
    }

    textareaRef.current?.focus();
    setPasteHint(true);
    setTimeout(() => setPasteHint(false), 3500);
  };

  const handleAddToBibliography = (item: FormattedReferenceResult) => {
    if (
      savedBibliography.some(
        (b) => b.id === item.id || b.harvardCitationPlain === item.harvardCitationPlain
      )
    ) {
      return;
    }
    setSavedBibliography((prev) => [item, ...prev]);
  };

  const handleRemoveFromBibliography = (id: string) => {
    setSavedBibliography((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearBibliography = () => {
    if (window.confirm('Clear all references from your saved bibliography list?')) {
      setSavedBibliography([]);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent overflow-x-hidden text-black font-[var(--font-google-sans)] selection:bg-[#facc15] selection:text-black">
      {/* Header */}
      <Header />

      {/* Main Single-Input Focused Application Body */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 pb-8 space-y-6">
        {/* The One Focused Input Card */}
        <div className="city-card rounded-2xl p-6 sm:p-8 relative">
          <form onSubmit={handleSubmitReference} className="space-y-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="referenceInput"
                className="text-base font-black text-black flex items-center gap-2"
              >
                <BookOpen className="w-5 h-5 text-black" />
                <span>Reference Input</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePasteClipboard}
                  className="city-btn-white flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold cursor-pointer"
                  title="Paste from clipboard"
                >
                  <Clipboard className="w-3.5 h-3.5" />
                  <span>Paste</span>
                </button>
                {(inputText || accessDate) && (
                  <button
                    type="button"
                    onClick={() => {
                      setInputText('');
                      setAccessDate('');
                      setNeedsAccessDatePrompt(false);
                      setResults([]);
                    }}
                    className="p-1 rounded-lg border border-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                    title="Clear input"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Single input place for the user */}
            <div className="relative">
              <textarea
                ref={textareaRef}
                id="referenceInput"
                rows={5}
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value);
                  if (needsAccessDatePrompt) setNeedsAccessDatePrompt(false);
                  if (pasteHint) setPasteHint(false);
                }}
                placeholder="Paste your link or source details here to create your reference..."
                className="city-input w-full p-4 rounded-xl text-base font-medium resize-y min-h-[130px] placeholder:text-neutral-400"
              />
              {pasteHint && (
                <p className="mt-1.5 text-xs font-bold text-black bg-[#fef08a] border border-black rounded-lg px-3 py-1.5 inline-block">
                  Direct clipboard access is restricted in this browser frame — press Ctrl+V (or Cmd+V) inside the box to paste.
                </p>
              )}
            </div>

            {/* Date Accessed Field (Asked from the user, never auto-assumed) */}
            <div
              className={`p-4 rounded-xl border-2 border-black transition-all ${
                needsAccessDatePrompt
                  ? 'bg-[#facc15] shadow-[3px_3px_0px_#000000]'
                  : 'bg-[#fef08a]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <label
                    htmlFor="accessDateInput"
                    className="text-sm font-black text-black flex items-center gap-2"
                  >
                    <Calendar className="w-4 h-4 text-black" />
                    <span>
                      {needsAccessDatePrompt
                        ? 'Please enter the date this source was accessed:'
                        : 'Date Source Was Accessed'}
                    </span>
                  </label>
                  <p className="text-xs font-semibold text-neutral-800">
                    Used to format [accessed Day Mon Year] in your reference.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <input
                    ref={dateInputRef}
                    id="accessDateInput"
                    type="date"
                    value={accessDate}
                    onChange={(e) => {
                      setAccessDate(e.target.value);
                      if (e.target.value) setNeedsAccessDatePrompt(false);
                    }}
                    className="city-input px-3 py-2 rounded-xl text-sm font-bold cursor-pointer"
                  />
                  {accessDate && (
                    <button
                      type="button"
                      onClick={() => setAccessDate('')}
                      className="city-btn-white px-2.5 py-2 rounded-xl text-xs font-bold cursor-pointer"
                      title="Clear date"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {needsAccessDatePrompt && (
                <div className="mt-3 pt-3 border-t-2 border-black flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-black">
                    Select the date above and click Make UL Reference, or skip if not needed:
                  </span>
                  <button
                    type="button"
                    onClick={handleContinueWithoutAccessDate}
                    className="city-btn-white px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                  >
                    No access date needed
                  </button>
                </div>
              )}
            </div>

            {/* Main Action Button */}
            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isLoading || !inputText.trim()}
                className="city-btn-yellow w-full sm:w-auto px-8 py-3.5 rounded-xl text-black font-black text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span>Formatting...</span>
                  </>
                ) : (
                  <>
                    <span>Make UL Reference</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Formatted Citation Results */}
        {results.length > 0 && (
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-base font-black text-black flex items-center gap-2">
                <Check className="w-4 h-4 text-black" />
                <span>UL Formatted Reference</span>
              </h2>
            </div>

            <div className="space-y-4">
              {results.map((result) => (
                <CitationResultCard
                  key={result.id}
                  result={result}
                  onSaveToBibliography={handleAddToBibliography}
                  isSaved={savedBibliography.some(
                    (b) => b.id === result.id || b.harvardCitationPlain === result.harvardCitationPlain
                  )}
                />
              ))}
            </div>
          </div>
        )}

        {/* Saved Reference List Section */}
        <BibliographyList
          items={savedBibliography}
          onRemoveItem={handleRemoveFromBibliography}
          onClearAll={handleClearBibliography}
        />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
