import React, { useState, useEffect } from 'react';
import {
  ArrowUpRight,
  FileText,
  Instagram,
  Linkedin,
  X,
  BookOpen,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export const Footer: React.FC = () => {
  const [isTermsOpen, setIsTermsOpen] = useState(false);

  useEffect(() => {
    if (!isTermsOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsTermsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTermsOpen]);

  return (
    <>
      <footer className="relative w-full max-w-3xl mx-auto px-4 pt-8 pb-12">
        <div className="relative">
          {/* Floating background shapes (kept floating, without harsh black shadows) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-5 -right-5 w-28 h-28 rounded-full bg-[#facc15]/80 animate-float-slow"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-4 -left-4 w-24 h-24 rounded-3xl -rotate-12 bg-[#fef08a] border border-black/15 animate-float-reverse"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -left-6 w-8 h-8 rounded-full bg-black/80 animate-float-slow"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 right-16 w-10 h-10 rounded-full bg-black/15 animate-float-reverse"
          />

          {/* Classy, startup-style editorial footer with transparent blur and no black shadow */}
          <div className="city-footer-glass relative z-10 rounded-3xl px-7 py-8 sm:px-9 sm:py-9">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-8 pb-7 border-b border-black/10">
              {/* Brand Column (Anthropic-inspired clean editorial column) */}
              <div className="sm:col-span-6 space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl font-black tracking-tight text-black">
                    City
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#facc15] text-black text-[10px] font-extrabold uppercase tracking-wider border border-black/20">
                    UL Harvard
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-700 font-medium leading-relaxed max-w-xs">
                  Precision academic referencing tailored to the University of Limerick
                  Cite It Right standard.
                </p>
              </div>

              {/* Navigation / Reference Column */}
              <div className="sm:col-span-3 space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-widest text-neutral-500">
                  Legal
                </div>
                <ul className="space-y-2 text-xs font-semibold text-black">
                  <li>
                    <button
                      type="button"
                      onClick={() => setIsTermsOpen(true)}
                      className="inline-flex items-center gap-1.5 text-neutral-800 hover:text-black hover:underline underline-offset-4 transition-colors cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-neutral-600" />
                      <span>Terms &amp; Conditions</span>
                    </button>
                  </li>
                </ul>
              </div>

              {/* Creator / Social Column */}
              <div className="sm:col-span-3 space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-widest text-neutral-500">
                  Creator
                </div>
                <ul className="space-y-2 text-xs font-semibold text-black">
                  <li>
                    <a
                      href="https://www.instagram.com/mirhasibullahzia/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1.5 text-neutral-800 hover:text-black transition-colors"
                    >
                      <Instagram className="w-3.5 h-3.5 text-neutral-600 group-hover:text-black transition-colors" />
                      <span className="group-hover:underline underline-offset-4">
                        Instagram
                      </span>
                      <ArrowUpRight className="w-3 h-3 opacity-50 group-hover:opacity-100 transition-opacity" />
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.linkedin.com/in/mirhasibullahzia/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1.5 text-neutral-800 hover:text-black transition-colors"
                    >
                      <Linkedin className="w-3.5 h-3.5 text-neutral-600 group-hover:text-black transition-colors" />
                      <span className="group-hover:underline underline-offset-4">
                        LinkedIn
                      </span>
                      <ArrowUpRight className="w-3 h-3 opacity-50 group-hover:opacity-100 transition-opacity" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            {/* Clean Bottom Editorial Bar */}
            <div className="pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] font-medium text-neutral-600">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>&copy; {new Date().getFullYear()} City</span>
                <span className="text-neutral-300">&bull;</span>
                <button
                  type="button"
                  onClick={() => setIsTermsOpen(true)}
                  className="hover:text-black underline underline-offset-4 cursor-pointer transition-colors"
                >
                  Training Material &amp; Liability Notice
                </button>
              </div>

              <div className="text-black font-bold tracking-tight">
                City
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Terms & Conditions Modal */}
      {isTermsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm"
          onClick={() => setIsTermsOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="terms-modal-title"
        >
          <div
            className="city-card relative w-full max-w-xl rounded-3xl p-6 sm:p-8 max-h-[88vh] overflow-y-auto bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b-2 border-black">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#facc15] border-2 border-black text-black font-black text-[11px] uppercase tracking-wider mb-2 shadow-[2px_2px_0px_#000000]">
                  <Sparkles className="w-3 h-3" />
                  <span>City Policy</span>
                </div>
                <h2
                  id="terms-modal-title"
                  className="text-2xl font-black text-black tracking-tight"
                >
                  Terms &amp; Conditions
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setIsTermsOpen(false)}
                className="city-btn-white p-2 rounded-xl cursor-pointer"
                aria-label="Close Terms and Conditions"
              >
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="mt-5 space-y-4 text-sm text-black leading-relaxed">
              <div className="p-4 rounded-2xl bg-[#fef08a] border-2 border-black space-y-1.5">
                <h3 className="font-black text-black flex items-center gap-2 text-sm">
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>1. How City Was Made &amp; Trained</span>
                </h3>
                <p className="text-xs sm:text-sm font-medium text-neutral-900">
                  <strong>City</strong> was designed and trained using the{' '}
                  <strong>Cite It Right</strong> guide (University of Limerick Glucksman
                  Library Harvard standard) and reference examples from{' '}
                  <strong>mybibi.com</strong> as training material. The formatter
                  studies approved exemplar pairs to structure author initials,
                  single-quoted paper titles, italicized source names in Times New Roman,
                  direct <em>Volume(Issue), pages</em> formatting, and{' '}
                  <em>available:</em> links with user-supplied access dates.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border-2 border-black space-y-1.5">
                <h3 className="font-black text-black flex items-center gap-2 text-sm">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>2. User Responsibility &amp; No Liability</span>
                </h3>
                <p className="text-xs sm:text-sm font-medium text-neutral-900">
                  The creator has no obligations for any mistakes made by the user or
                  inaccuracies in generated citations. Always double-check your
                  bibliography, punctuation, italics, and access dates against your
                  specific course, lecturer, or university guidelines prior to final
                  submission.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border-2 border-black space-y-1.5">
                <h3 className="font-black text-black text-sm">
                  3. Data &amp; Saved References
                </h3>
                <p className="text-xs sm:text-sm font-medium text-neutral-900">
                  Any references you save to your Reference List are stored locally in
                  your browser&apos;s storage so you can export or clear them at any
                  time.
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="mt-6 pt-4 border-t-2 border-black flex justify-end">
              <button
                type="button"
                onClick={() => setIsTermsOpen(false)}
                className="city-btn-black px-6 py-2.5 rounded-xl text-xs sm:text-sm font-black cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
