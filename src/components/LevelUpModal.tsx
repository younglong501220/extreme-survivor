import React, { useEffect } from 'react';
import { UpgradeItem, Player } from '../types';
import { Sparkles, Zap, Flame, ShieldAlert, Wind, HeartPulse, Crosshair, Magnet, ChevronRight, Disc, Bomb, Clock } from 'lucide-react';

interface LevelUpModalProps {
  choices: UpgradeItem[];
  player: Player;
  onSelect: (upgrade: UpgradeItem) => void;
}

const ICONS_MAP: Record<string, React.ReactNode> = {
  Sparkles: <Sparkles className="w-8 h-8 text-sky-400" />,
  Zap: <Zap className="w-8 h-8 text-amber-400" />,
  Flame: <Flame className="w-8 h-8 text-rose-500" />,
  ShieldAlert: <ShieldAlert className="w-8 h-8 text-yellow-400" />,
  Wind: <Wind className="w-8 h-8 text-emerald-400" />,
  HeartPulse: <HeartPulse className="w-8 h-8 text-red-400" />,
  Crosshair: <Crosshair className="w-8 h-8 text-indigo-400" />,
  Magnet: <Magnet className="w-8 h-8 text-cyan-400" />,
  Disc: <Disc className="w-8 h-8 text-teal-400" />,
  Bomb: <Bomb className="w-8 h-8 text-orange-500" />,
  Clock: <Clock className="w-8 h-8 text-violet-400" />,
};

export const LevelUpModal: React.FC<LevelUpModalProps> = ({ choices, onSelect }) => {
  // Listen for keyboard keys 1, 2, 3
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '1' && choices[0]) {
        onSelect(choices[0]);
      } else if (e.key === '2' && choices[1]) {
        onSelect(choices[1]);
      } else if (e.key === '3' && choices[2]) {
        onSelect(choices[2]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [choices, onSelect]);

  return (
    <div
      id="level-up-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
    >
      <div className="w-full max-w-3xl flex flex-col items-center">
        {/* Modal Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            LEVEL UP REWARD
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-500 drop-shadow-[0_2px_12px_rgba(251,191,36,0.3)]">
            升級！選擇你的強化能力
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            點擊卡片或按下鍵盤數字鍵 <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-300 font-mono text-xs">1</kbd> <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-300 font-mono text-xs">2</kbd> <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-300 font-mono text-xs">3</kbd>
          </p>
        </div>

        {/* 3 Choices Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 w-full">
          {choices.map((upg, idx) => {
            const isOffense = upg.category === 'offense';
            const isDefense = upg.category === 'defense';
            const categoryBadge = isOffense ? '進攻' : isDefense ? '防禦' : '輔助';
            const badgeColor = isOffense
              ? 'bg-rose-950/60 text-rose-300 border-rose-500/40'
              : isDefense
              ? 'bg-amber-950/60 text-amber-300 border-amber-500/40'
              : 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40';

            return (
              <div
                key={upg.id}
                id={`upgrade-choice-${idx + 1}`}
                onClick={() => onSelect(upg)}
                className="group relative flex flex-col items-center text-center p-6 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-slate-700/70 hover:border-sky-400 hover:shadow-[0_0_24px_rgba(56,189,248,0.3)] cursor-pointer transition-all duration-200 hover:-translate-y-2 select-none"
              >
                {/* Keyboard Shortcut Tag */}
                <div className="absolute top-3 right-3 w-6 h-6 rounded-md bg-slate-800 border border-slate-600 flex items-center justify-center text-xs font-mono text-slate-300 group-hover:border-sky-400 group-hover:text-sky-300">
                  {idx + 1}
                </div>

                {/* Category Pill */}
                <div className="mb-4">
                  <span className={`text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full border ${badgeColor}`}>
                    {categoryBadge}
                  </span>
                </div>

                {/* Icon Container */}
                <div className="w-16 h-16 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-slate-800 transition-transform">
                  {ICONS_MAP[upg.iconName] || <Sparkles className="w-8 h-8 text-sky-400" />}
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-sky-300 mb-2 group-hover:text-sky-200">
                  {upg.name}
                </h3>

                {/* Description */}
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4 flex-grow">
                  {upg.desc}
                </p>

                {/* Select Prompt */}
                <div className="w-full pt-3 border-t border-slate-800 flex items-center justify-center gap-1 text-xs font-semibold text-slate-400 group-hover:text-sky-300">
                  <span>選取此強化</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
