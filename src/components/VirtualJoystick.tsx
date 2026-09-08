import React, { useState, useRef, useEffect } from 'react';
import { Zap } from 'lucide-react';

interface VirtualJoystickProps {
  onMove: (vector: { x: number; y: number }) => void;
  onDash: () => void;
  dashReady: boolean;
}

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({
  onMove,
  onDash,
  dashReady,
}) => {
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [active, setActive] = useState(false);
  const [stickPos, setStickPos] = useState({ x: 0, y: 0 });
  const baseRef = useRef<HTMLDivElement>(null);
  const touchIdRef = useRef<number | null>(null);

  useEffect(() => {
    // Detect if device supports touch
    const checkTouch = () => {
      if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
        setIsTouchDevice(true);
      }
    };
    checkTouch();
  }, []);

  if (!isTouchDevice) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    if (touchIdRef.current !== null) return;
    const touch = e.changedTouches[0];
    touchIdRef.current = touch.identifier;
    setActive(true);
    updatePosition(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === touchIdRef.current) {
        updatePosition(e.changedTouches[i].clientX, e.changedTouches[i].clientY);
        break;
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === touchIdRef.current) {
        touchIdRef.current = null;
        setActive(false);
        setStickPos({ x: 0, y: 0 });
        onMove({ x: 0, y: 0 });
        break;
      }
    }
  };

  const updatePosition = (clientX: number, clientY: number) => {
    if (!baseRef.current) return;
    const rect = baseRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const dist = Math.hypot(dx, dy);
    const maxRadius = rect.width / 2 - 15;

    if (dist === 0) {
      setStickPos({ x: 0, y: 0 });
      onMove({ x: 0, y: 0 });
      return;
    }

    const clampedDist = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);
    const posX = Math.cos(angle) * clampedDist;
    const posY = Math.sin(angle) * clampedDist;

    setStickPos({ x: posX, y: posY });
    onMove({
      x: posX / maxRadius,
      y: posY / maxRadius,
    });
  };

  return (
    <div className="absolute inset-x-0 bottom-6 px-6 pointer-events-none z-30 flex justify-between items-end">
      {/* Joystick Zone */}
      <div
        ref={baseRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        className="w-28 h-28 rounded-full bg-slate-900/60 border-2 border-slate-600/70 backdrop-blur-md pointer-events-auto relative flex items-center justify-center touch-none shadow-xl"
      >
        <div
          className={`w-12 h-12 rounded-full border-2 transition-transform duration-75 shadow-md flex items-center justify-center ${
            active
              ? 'bg-sky-500 border-sky-300 scale-105 shadow-sky-500/50'
              : 'bg-slate-700/80 border-slate-500'
          }`}
          style={{
            transform: `translate(${stickPos.x}px, ${stickPos.y}px)`,
          }}
        >
          <div className="w-4 h-4 rounded-full bg-white/40" />
        </div>
      </div>

      {/* Mobile Dash Button */}
      <button
        onClick={onDash}
        disabled={!dashReady}
        className={`w-16 h-16 rounded-full border-2 flex flex-col items-center justify-center pointer-events-auto touch-none shadow-xl active:scale-90 transition-all ${
          dashReady
            ? 'bg-amber-500 border-amber-300 text-slate-950 shadow-amber-500/40 cursor-pointer'
            : 'bg-slate-800 border-slate-700 text-slate-500 opacity-60 cursor-not-allowed'
        }`}
      >
        <Zap className="w-6 h-6 fill-current" />
        <span className="text-[10px] font-black uppercase tracking-wider">DASH</span>
      </button>
    </div>
  );
};
