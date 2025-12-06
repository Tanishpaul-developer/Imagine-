import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-30 w-full backdrop-blur-md bg-slate-900/80 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-500 to-brand-500 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-white">
              <path fillRule="evenodd" d="M9.315 7.584C12.195 3.883 16.695 1.5 21.75 1.5a.75.75 0 01.75.75c0 5.056-2.383 9.555-6.084 12.436h.004c-1.228.955-2.613 1.708-4.103 2.194a20.088 20.088 0 01-5.694 2.37.75.75 0 01-.58-.163.75.75 0 01-.19-.597c.224-2.818 1.05-5.467 2.37-7.838a16.208 16.208 0 012.195-3.072l.913-1.004zM2.28 2.28a.75.75 0 011.06 0l5.122 5.122c-1.353 1.008-2.585 2.175-3.666 3.472L2.28 3.34a.75.75 0 010-1.06zM2.37 13.5a.75.75 0 01.696.488c.959 2.686 3.01 4.737 5.696 5.696a.75.75 0 01-1.413.513c-1.127-3.104-3.497-5.474-6.602-6.602a.75.75 0 011.623-.095z" clipRule="evenodd" />
            </svg>
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Imagine
          </span>
        </div>
        <div className="flex items-center gap-4">
           <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-xs text-slate-400 hover:text-white transition-colors">
             Billing Info
           </a>
        </div>
      </div>
    </header>
  );
};
