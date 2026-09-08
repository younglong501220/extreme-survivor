import React from 'react';
import { X, Crosshair, Shield, Sparkles, Navigation, Zap, Disc, Bomb, Skull } from 'lucide-react';

interface HelpModalProps {
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ onClose }) => {
  return (
    <div
      id="help-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
    >
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-7 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl sm:text-2xl font-black text-slate-100 mb-4 flex items-center gap-2">
          🕹️ 完整戰鬥系統與武器庫
        </h2>

        <div className="space-y-3 text-xs sm:text-sm text-slate-300">
          <div className="flex gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <Zap className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-amber-300">主動衝刺 / 翻滾 (Dash)</div>
              <p className="text-slate-400 text-xs mt-0.5">
                按下 <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-300 font-mono text-[10px]">SPACE 空白鍵</kbd>，在 0.2 秒內獲得極速衝刺與絕對無敵判定，免疫所有怪物衝撞與首領彈幕！
              </p>
            </div>
          </div>

          <div className="flex gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <Skull className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-red-400">每 3 分鐘大型 Boss 彈幕戰</div>
              <p className="text-slate-400 text-xs mt-0.5">
                存活至 03:00、06:00 等整點時，降臨巨型死靈深淵暴君，具備專屬造型與全方位環形、螺旋與追蹤彈幕攻擊，考驗走位拉扯！
              </p>
            </div>
          </div>

          <div className="flex gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <Disc className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-teal-300">武器：奧義迴旋鏢</div>
              <p className="text-slate-400 text-xs mt-0.5">
                高速擲出旋轉飛刃，直線穿透前方所有敵群，隨後折返飛行回身邊，造成來回雙重切割傷害。
              </p>
            </div>
          </div>

          <div className="flex gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <Bomb className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-orange-300">武器：滾地炸彈</div>
              <p className="text-slate-400 text-xs mt-0.5">
                朝移動方向擲出定時重型爆彈，觸敵或延遲後引發劇烈震波與大範圍巨額傷害。
              </p>
            </div>
          </div>

          <div className="flex gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <Zap className="w-5 h-5 text-violet-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-violet-300">武器：天啟落雷</div>
              <p className="text-slate-400 text-xs mt-0.5">
                自九天召喚神聖狂雷，對視野內隨機魔物進行精準雷擊，具備單體重創與電擊粒子特效。
              </p>
            </div>
          </div>

          <div className="flex gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <Crosshair className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-slate-200">常駐武器：奧術飛彈 & 聖水光環</div>
              <p className="text-slate-400 text-xs mt-0.5">
                角色全自動索敵最近目標進行齊射；身周環繞金色領域，每 0.5 秒對踏入範圍內的所有敵人造成範圍傷害。
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm shadow-md transition cursor-pointer"
        >
          我知道了，進入戰場！
        </button>
      </div>
    </div>
  );
};
