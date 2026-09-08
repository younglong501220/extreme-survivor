import React from 'react';
import { Player, GameStats } from '../types';
import { Play, RotateCcw, Shield, Sparkles, Zap, Heart, Crosshair, Disc, Bomb } from 'lucide-react';

interface PauseModalProps {
  player: Player;
  stats: GameStats;
  onResume: () => void;
  onRestart: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  player,
  onResume,
  onRestart,
}) => {
  return (
    <div
      id="pause-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
    >
      <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col items-center">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-100 mb-1 flex items-center gap-2">
          遊戲暫停
        </h2>
        <p className="text-slate-400 text-xs sm:text-sm mb-5">
          戰場已凝結，檢視當前角色能力與武器裝備
        </p>

        {/* Current Stats Overview */}
        <div className="w-full bg-slate-950/70 p-4 rounded-2xl border border-slate-800/90 mb-4 space-y-2 text-xs sm:text-sm">
          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Heart className="w-4 h-4 text-emerald-400" /> 生命上限
            </span>
            <span className="font-mono font-bold text-emerald-400">{Math.ceil(player.hp)} / {player.maxHp}</span>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Sparkles className="w-4 h-4 text-sky-400" /> 奧術飛彈
            </span>
            <span className="font-mono font-bold text-sky-400">{player.projectileCount} 發 / 次</span>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Crosshair className="w-4 h-4 text-indigo-400" /> 傷害加成
            </span>
            <span className="font-mono font-bold text-indigo-400">{player.damageMult.toFixed(2)}x</span>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Shield className="w-4 h-4 text-yellow-400" /> 神聖光環
            </span>
            <span className="font-mono font-bold text-yellow-400">{player.auraRadius} px ({player.auraDamage} 傷)</span>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Zap className="w-4 h-4 text-cyan-400" /> 移動速度 / 衝刺
            </span>
            <span className="font-mono font-bold text-cyan-400">{player.speed} px/s (0.2s 無敵)</span>
          </div>
        </div>

        {/* Weapons Arsenal Badges */}
        <div className="w-full bg-slate-950/50 p-3 rounded-xl border border-slate-800 mb-6">
          <div className="text-[11px] font-bold text-slate-400 mb-2 uppercase tracking-wider">
            解鎖副武器庫
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className={`px-2 py-1 rounded-md border flex items-center gap-1 font-semibold ${
              player.hasBoomerang
                ? 'bg-teal-950/70 border-teal-500/60 text-teal-300'
                : 'bg-slate-900 border-slate-800 text-slate-600'
            }`}>
              <Disc className="w-3.5 h-3.5" /> 迴旋鏢 {player.hasBoomerang ? `x${player.boomerangCount}` : '(未解鎖)'}
            </span>

            <span className={`px-2 py-1 rounded-md border flex items-center gap-1 font-semibold ${
              player.hasBomb
                ? 'bg-orange-950/70 border-orange-500/60 text-orange-300'
                : 'bg-slate-900 border-slate-800 text-slate-600'
            }`}>
              <Bomb className="w-3.5 h-3.5" /> 滾地炸彈 {player.hasBomb ? '啟用' : '(未解鎖)'}
            </span>

            <span className={`px-2 py-1 rounded-md border flex items-center gap-1 font-semibold ${
              player.hasLightning
                ? 'bg-violet-950/70 border-violet-500/60 text-violet-300'
                : 'bg-slate-900 border-slate-800 text-slate-600'
            }`}>
              <Zap className="w-3.5 h-3.5" /> 天啟落雷 {player.hasLightning ? `x${player.lightningCount}` : '(未解鎖)'}
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div className="w-full flex gap-3">
          <button
            id="pause-restart-btn"
            onClick={onRestart}
            className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm flex items-center justify-center gap-2 border border-slate-700 cursor-pointer transition active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重新開始</span>
          </button>
          <button
            id="pause-resume-btn"
            onClick={onResume}
            className="flex-1 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-sky-600/30 cursor-pointer transition active:scale-95"
          >
            <Play className="w-4 h-4" />
            <span>繼續戰鬥</span>
          </button>
        </div>
      </div>
    </div>
  );
};
