import { useState } from 'react';
import { pseudoCodes } from '../utils/pseudocode';
import type { CodeLanguage } from '../utils/pseudocode';
import type { AlgorithmType } from '../types';
import { Code2 } from 'lucide-react';

interface PseudoCodeProps {
  algorithm: AlgorithmType;
  activeLine: number | null;
  variables: Record<string, string | number>;
  description?: string;
}

export const PseudoCode = ({ algorithm, activeLine, variables, description }: PseudoCodeProps) => {
  const [language, setLanguage] = useState<CodeLanguage>('Python');
  const codeLines = pseudoCodes[language][algorithm];
  const languages: CodeLanguage[] = ['C', 'C++', 'Python', 'Java'];

  return (
    <div className="bg-panel/80 rounded-2xl border border-white/10 shadow-lg backdrop-blur-sm p-3 w-full h-full overflow-hidden flex flex-col font-mono text-xs">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-primary font-bold flex items-center gap-2 m-0">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          程式碼同步顯示
        </h3>
        
        <div className="flex items-center gap-2">
          <Code2 className="text-textMain/50 w-4 h-4" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as CodeLanguage)}
            className="bg-background/50 text-textMain/80 border border-primary/20 rounded px-2 py-1 outline-none focus:border-primary/50 text-xs transition-colors cursor-pointer"
          >
            {languages.map((lang) => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto flex flex-col pr-2 custom-scrollbar">
        {codeLines.map((line, index) => {
          const visualLineNumber = index + 1;
          const isActive = line.step !== null && line.step === activeLine;
          return (
            <div
              key={visualLineNumber}
              className={`px-2 py-0.5 rounded transition-all duration-300 flex items-start gap-3 ${
                isActive
                  ? 'bg-primary/20 border-l-2 border-primary text-white shadow-[inset_0_0_10px_rgba(var(--primary),0.2)]'
                  : 'text-textMain/70 hover:bg-white/5 border-l-2 border-transparent'
              }`}
            >
              <span className={`select-none min-w-[16px] text-right transition-all duration-300 ${isActive ? 'text-primary font-bold drop-shadow-[0_0_5px_rgba(var(--primary),0.8)]' : 'text-textMain/40 opacity-50'}`}>
                {visualLineNumber}
              </span>
              <pre className="whitespace-pre m-0 font-inherit">
                {line.code}
              </pre>
            </div>
          );
        })}
      </div>

      {Object.keys(variables).length > 0 && (
        <div className="mt-2 p-2 bg-black/40 border border-white/5 rounded-lg flex flex-wrap gap-4 items-center">
          <span className="text-textMain/50 text-[10px] uppercase tracking-wider font-bold">Variables</span>
          {Object.entries(variables).map(([key, val]) => (
            <div key={key} className="flex items-center gap-1">
              <span className="text-secondary">{key}</span>
              <span className="text-white/40">=</span>
              <span className="text-primary font-bold">{val}</span>
            </div>
          ))}
        </div>
      )}

      {description && (
        <div className="mt-2 p-3 bg-primary/10 border border-primary/20 rounded-lg text-sm text-primary/90 font-bold leading-relaxed">
          <span className="opacity-70 mr-2">📝 說明：</span>
          {description}
        </div>
      )}
    </div>
  );
};
