import React from 'react';
import { Sparkles } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="relative w-full max-w-3xl mx-auto pt-10 pb-8 px-4 text-center overflow-visible">
      {/* Fun layered yellow & black shapes behind the transparent logo card so blur & shade shine through */}
      <div className="relative inline-block w-full max-w-md mx-auto">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-5 -left-6 w-28 h-28 rounded-full bg-[#facc15] border-2 border-black opacity-90 shadow-[4px_4px_0px_#000000] animate-float-slow"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-4 -right-5 w-24 h-24 rounded-2xl rotate-12 bg-[#fef08a] border-2 border-black opacity-95 shadow-[4px_4px_0px_#000000] animate-float-reverse"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -right-8 -translate-y-1/2 w-10 h-10 rounded-full bg-black opacity-85 animate-float-slow"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-3 left-10 w-12 h-12 rounded-xl -rotate-12 bg-[#facc15]/80 border-2 border-black animate-float-reverse"
        />

        {/* Transparent, blurred, shaded glass container for the City logo */}
        <div className="city-logo-glass relative z-10 rounded-3xl px-8 py-7 sm:px-12 sm:py-8">
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#facc15] border-2 border-black text-black font-extrabold text-xs uppercase tracking-wider mb-3 shadow-[2px_2px_0px_#000000]">
            <Sparkles className="w-3.5 h-3.5 text-black" />
            <span>Referencing Tool</span>
          </div>

          <h1 className="text-5xl sm:text-6xl font-black tracking-tight text-black drop-shadow-[0_2px_6px_rgba(250,204,21,0.5)]">
            <span className="relative inline-block">
              City
              <span
                aria-hidden="true"
                className="block h-2 w-full bg-[#facc15] border border-black rounded-full -mt-1.5"
              />
            </span>
          </h1>

          <p className="mt-3 text-base sm:text-lg text-black font-bold tracking-tight">
            create your reference
          </p>
        </div>
      </div>
    </header>
  );
};
