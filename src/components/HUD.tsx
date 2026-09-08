import React from 'react';
import { Player, GameStats, Enemy } from '../types';
import { formatTime } from '../game/constants';
import { Volume2, VolumeX, Pause, Play, Zap, Skull, Clock, Heart, Shield, Sparkles, Disc, Bomb } from 'lucide-react';

interface HUDProps {
  player: Player;
  stats: GameStats;
  activeBoss: Enemy | null;
  isMuted: boolean;
  isPaused: boolean;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onTriggerDash: () => void;
  onOpenHelp: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  player,
  stats,
  activeBoss,
  isMuted,
  isPaused,
  onToggleMute,
  onTogglePause,
  onTriggerDash,
  onOpenHelp,
}) => {
  const xpPercent = Math.min(100, Math.max(0, (player.xp / player.nextXp) * 100));
  const hpPercent = Math.min(100, Math.max(0, (player.hp / player.maxHp) * 100));
  const dashReady = player.dashTimer <= 0;

  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-3 sm:p-5">
      {/* Top Section: XP Bar & Primary Metrics */}
      <div className="w-full max-w-4xl mx-auto flex flex-col gap-2 pointer-events-auto">
        {/* XP Progress Container */}
        <div className="relative w-full h-5 sm:h-6 bg-slate-900/90 rounded-full border border-sky-500/40 p-0.5 shadow-lg backdrop-blur-md overflow-hidden flex items-center">
          <div
            className="h-full bg-gradient-to-r from-blue-600 via-sky-400 to-teal-300 rounded-full transition-all duration-150 ease-out shadow-[0_0_12px_rgba(56,189,248,0.5)]"
            style={{ width: `${xpPercent}%` }}
          />
          <div className="absolute inset-0 flex items-center justify-between px-3 text-[11px] sm:text-xs font-bold text-sky-100 tracking-wide select-none drop-shadow">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              等級 LV. {player.level}
            </span>
            <span>
              {player.xp} / {player.nextXp} XP ({Math.round(xpPercent)}%)
            </span>
          </div>
        </div>

        {/* Status Header Bar */}
        <div className="flex items-center justify-between bg-slate-900/80 backdrop-blur-md px-3 sm:px-4 py-2 rounded-xl border border-slate-700/60 shadow-md text-xs sm:text-sm">
          {/* Survival Time & Kills */}
          <div className="flex items-center gap-3 sm:gap-6">
            <div className="flex items-center gap-1.5 text-amber-300 font-semibold font-mono text-sm sm:text-base">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>{formatTime(stats.timer)}</span>
            </div>
            <div className="flex items-center gap-1.5 text-rose-400 font-semibold">
              <Skull className="w-4 h-4 text-rose-500" />
              <span>擊殺 {stats.kills}</span>
            </div>
            {/* Player HP */}
            <div className="hidden sm:flex items-center gap-2">
              <Heart className="w-4 h-4 text-emerald-400" />
              <div className="w-24 sm:w-28 h-3.5 bg-slate-800 rounded-full border border-slate-600/50 overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-red-500 via-amber-500 to-emerald-500 transition-all duration-150"
                  style={{ width: `${hpPercent}%` }}
                />
              </div>
              <span className="text-xs text-slate-300 font-mono">
                {Math.ceil(player.hp)}/{player.maxHp}
              </span>
            </div>
          </div>

          {/* Controls: Audio, Dash Status, Pause */}
          <div className="flex items-center gap-2">
            {/* Dash Ability Indicator Button */}
            <button
              id="dash-btn"
              onClick={onTriggerDash}
              disabled={!dashReady}
              title="衝刺 (空白鍵 Space) 0.2s 無敵"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${
                dashReady
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 hover:bg-amber-500/30 cursor-pointer shadow-[0_0_8px_rgba(245,158,11,0.3)]'
                  : 'bg-slate-800/60 text-slate-500 border-slate-700 cursor-not-allowed'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span className="hidden md:inline">衝刺</span>
              <span className="text-[10px] opacity-75 font-mono">
                {dashReady ? 'SPACE' : `${player.dashTimer.toFixed(1)}s`}
              </span>
            </button>

            {/* Mute Toggle */}
            <button
              id="audio-toggle-btn"
              onClick={onToggleMute}
              title={isMuted ? '開啟音效' : '靜音'}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-sky-400" />}
            </button>

            {/* Help Info */}
            <button
              id="help-btn"
              onClick={onOpenHelp}
              title="說明與操作指南"
              className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-semibold"
            >
              ?
            </button>

            {/* Pause Toggle */}
            <button
              id="pause-btn"
              onClick={onTogglePause}
              title="暫停遊戲 (ESC)"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition"
            >
              {isPaused ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4 text-slate-300" />}
            </button>
          </div>
        </div>

        {/* Active Boss Health Bar (Top Center) */}
        {activeBoss && (
          <div className="w-full bg-slate-950/90 border border-red-500/60 rounded-xl p-2 shadow-[0_0_20px_rgba(239,68,68,0.4)] backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex items-center justify-between text-xs mb-1 px-1">
              <span className="text-red-400 font-bold flex items-center gap-1.5">
                <Skull className="w-4 h-4 text-red-500 animate-pulse" />
                {activeBoss.name} (首領彈幕戰)
              </span>
              <span className="font-mono text-red-300 font-bold">
                {Math.max(0, Math.ceil(activeBoss.hp))} / {Math.ceil(activeBoss.maxHp)}
              </span>
            </div>
            <div className="w-full h-3 bg-slate-900 rounded-full border border-red-900 overflow-hidden relative">
              <div
                className="h-full bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 transition-all duration-100 ease-out"
                style={{ width: `${Math.max(0, Math.min(100, (activeBoss.hp / activeBoss.maxHp) * 100))}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Mobile/Small screen HP bar */}
      <div className="sm:hidden flex items-center justify-center pointer-events-auto">
        <div className="flex items-center gap-2 bg-slate-900/80 px-3 py-1 rounded-full border border-slate-700">
          <Heart className="w-3.5 h-3.5 text-emerald-400" />
          <div className="w-32 h-2.5 bg-slate-800 rounded-full border border-slate-600/50 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-red-500 to-emerald-500 transition-all duration-150"
              style={{ width: `${hpPercent}%` }}
            />
          </div>
          <span className="text-[11px] text-slate-300 font-mono">
            {Math.ceil(player.hp)}/{player.maxHp}
          </span>
        </div>
      </div>

      {/* Bottom Inventory / Acquired Upgrades Badges */}
      <div className="w-full max-w-4xl mx-auto flex items-end justify-between pointer-events-none">
        <div className="flex flex-wrap gap-1.5 max-w-xl pointer-events-auto bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80 backdrop-blur-sm shadow-lg">
          <div className="flex items-center gap-1 text-[11px] text-slate-400 mr-1">
            <Shield className="w-3.5 h-3.5 text-sky-400" />
            <span>武裝庫:</span>
          </div>

          {/* Primary Missile */}
          <span className="text-[11px] bg-sky-950/70 border border-sky-600/40 text-sky-300 px-2 py-0.5 rounded-md flex items-center gap-1 font-semibold">
            <Sparkles className="w-3 h-3 text-sky-400" /> 奧術飛彈 x{player.projectileCount}
          </span>

          {/* Aura */}
          <span className="text-[11px] bg-amber-950/70 border border-amber-600/40 text-amber-300 px-2 py-0.5 rounded-md flex items-center gap-1 font-semibold">
            <Shield className="w-3 h-3 text-amber-400" /> 聖光領域
          </span>

          {/* Boomerang */}
          {player.hasBoomerang && (
            <span className="text-[11px] bg-teal-950/70 border border-teal-500/50 text-teal-300 px-2 py-0.5 rounded-md flex items-center gap-1 font-semibold animate-in zoom-in-90 duration-200">
              <Disc className="w-3 h-3 text-teal-400 animate-spin" /> 迴旋鏢 x{player.boomerangCount}
            </span>
          )}

          {/* Rolling Bomb */}
          {player.hasBomb && (
            <span className="text-[11px] bg-orange-950/70 border border-orange-500/50 text-orange-300 px-2 py-0.5 rounded-md flex items-center gap-1 font-semibold animate-in zoom-in-90 duration-200">
              <Bomb className="w-3 h-3 text-orange-400" /> 滾地炸彈
            </span>
          )}

          {/* Lightning */}
          {player.hasLightning && (
            <span className="text-[11px] bg-violet-950/70 border border-violet-500/50 text-violet-300 px-2 py-0.5 rounded-md flex items-center gap-1 font-semibold animate-in zoom-in-90 duration-200">
              <Zap className="w-3 h-3 text-violet-400" /> 神罰落雷 x{player.lightningCount}
            </span>
          )}

          {/* Multiplier */}
          <span className="text-[11px] bg-rose-950/70 border border-rose-600/40 text-rose-300 px-2 py-0.5 rounded-md font-mono">
            {player.damageMult.toFixed(2)}x 威力
          </span>
        </div>
      </div>
    </div>
  );
};
