import React from 'react';
import { GameStats, Player, BestRecord } from '../types';
import { formatTime } from '../game/constants';
import { Skull, RotateCcw, Trophy, Clock, Target, Flame } from 'lucide-react';

interface GameOverModalProps {
  player: Player;
  stats: GameStats;
  bestRecord: BestRecord;
  onRestart: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  player,
  stats,
  bestRecord,
  onRestart,
}) => {
  const isNewRecord = stats.timer > bestRecord.bestTime;

  return (
    <div
      id="game-over-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-in fade-in duration-300"
    >
      <div className="w-full max-w-md bg-slate-900 border-2 border-red-500/40 rounded-3xl p-6 sm:p-8 shadow-[0_0_50px_rgba(239,68,68,0.2)] text-center flex flex-col items-center">
        {/* Skull Icon Header */}
        <div className="w-16 h-16 rounded-full bg-red-950/80 border border-red-500/50 flex items-center justify-center text-red-400 mb-4 shadow-inner">
          <Skull className="w-9 h-9 animate-bounce" />
        </div>

        <h2 className="text-3xl font-black text-red-500 tracking-wide mb-1 drop-shadow">
          你陣亡了
        </h2>
        <p className="text-slate-400 text-sm mb-6">
          怪物浪潮淹沒了戰場，英雄在堅持中倒下。
        </p>

        {/* Record Highlight Badge */}
        {isNewRecord && (
          <div className="mb-4 inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 border border-amber-500/50 rounded-full text-amber-300 text-xs font-bold animate-pulse">
            <Trophy className="w-3.5 h-3.5" />
            打破最佳存活時間紀錄！
          </div>
        )}

        {/* Stats Grid */}
        <div className="w-full grid grid-cols-2 gap-3 mb-6">
          <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800 flex flex-col items-center">
            <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>存活時間</span>
            </div>
            <span className="text-xl font-bold font-mono text-amber-300">
              {formatTime(stats.timer)}
            </span>
            <span className="text-[10px] text-slate-500 mt-0.5">
              最佳: {formatTime(bestRecord.bestTime)}
            </span>
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800 flex flex-col items-center">
            <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
              <Target className="w-3.5 h-3.5 text-rose-400" />
              <span>擊殺魔物</span>
            </div>
            <span className="text-xl font-bold font-mono text-rose-300">
              {stats.kills}
            </span>
            <span className="text-[10px] text-slate-500 mt-0.5">
              最高: {bestRecord.maxKills}
            </span>
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800 flex flex-col items-center">
            <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
              <Trophy className="w-3.5 h-3.5 text-sky-400" />
              <span>最終等級</span>
            </div>
            <span className="text-xl font-bold font-mono text-sky-300">
              LV. {player.level}
            </span>
            <span className="text-[10px] text-slate-500 mt-0.5">
              最高: LV. {bestRecord.maxLevel}
            </span>
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800 flex flex-col items-center">
            <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              <span>累積傷害</span>
            </div>
            <span className="text-xl font-bold font-mono text-orange-300">
              {Math.round(stats.damageDealt)}
            </span>
            <span className="text-[10px] text-slate-500 mt-0.5">
              晶石: {stats.gemsCollected}
            </span>
          </div>
        </div>

        {/* Play Again Button */}
        <button
          id="restart-game-btn"
          onClick={onRestart}
          className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-lg flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(220,38,38,0.4)] hover:shadow-[0_6px_20px_rgba(220,38,38,0.6)] cursor-pointer transition-all active:scale-95"
        >
          <RotateCcw className="w-5 h-5" />
          <span>再次挑戰</span>
        </button>
      </div>
    </div>
  );
};
