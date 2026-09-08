import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  GameStatus,
  Player,
  Enemy,
  EnemyBullet,
  Bullet,
  Boomerang,
  Bomb,
  LightningStrike,
  Gem,
  Particle,
  DamageNumber,
  UpgradeItem,
  GameStats,
  BestRecord,
} from './types';
import { INITIAL_PLAYER, UPGRADES_POOL, formatTime } from './game/constants';
import { initializeGameSprites, GameSprites } from './game/sprites';
import { soundManager } from './utils/audio';
import { HUD } from './components/HUD';
import { LevelUpModal } from './components/LevelUpModal';
import { GameOverModal } from './components/GameOverModal';
import { PauseModal } from './components/PauseModal';
import { HelpModal } from './components/HelpModal';
import { VirtualJoystick } from './components/VirtualJoystick';

const LOCAL_STORAGE_KEY = 'vampire_survivors_best_record';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Core Game State Refs (optimized for 60fps render loop)
  const spritesRef = useRef<GameSprites | null>(null);
  const playerWalkAnimRef = useRef<number>(0);
  const isMovingRef = useRef<boolean>(false);
  const playerRef = useRef<Player>({ ...INITIAL_PLAYER });
  const enemiesRef = useRef<Enemy[]>([]);
  const enemyBulletsRef = useRef<EnemyBullet[]>([]);
  const bulletsRef = useRef<Bullet[]>([]);
  const boomerangsRef = useRef<Boomerang[]>([]);
  const bombsRef = useRef<Bomb[]>([]);
  const lightningStrikesRef = useRef<LightningStrike[]>([]);
  const gemsRef = useRef<Gem[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const damageNumbersRef = useRef<DamageNumber[]>([]);
  const keysRef = useRef<Record<string, boolean>>({});
  const touchMoveRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lastFacingRef = useRef<{ dx: number; dy: number }>({ dx: 1, dy: 0 });
  const screenShakeRef = useRef<number>(0);

  const stateRef = useRef<GameStatus>('RUNNING');
  const timerRef = useRef<number>(0);
  const killsRef = useRef<number>(0);
  const totalDamageRef = useRef<number>(0);
  const gemsCollectedRef = useRef<number>(0);
  const bossesDefeatedRef = useRef<number>(0);
  const spawnTimerRef = useRef<number>(0.5);
  const lastBossSpawnMinuteRef = useRef<number>(0);

  const nextEntityIdRef = useRef<number>(1);

  // React State for UI / Modals
  const [status, setStatus] = useState<GameStatus>('RUNNING');
  const [hudPlayer, setHudPlayer] = useState<Player>({ ...INITIAL_PLAYER });
  const [hudStats, setHudStats] = useState<GameStats>({
    timer: 0,
    kills: 0,
    damageDealt: 0,
    gemsCollected: 0,
    bossesDefeated: 0,
  });
  const [activeBoss, setActiveBoss] = useState<Enemy | null>(null);
  const [bossBanner, setBossBanner] = useState<string | null>(null);
  const [upgradeChoices, setUpgradeChoices] = useState<UpgradeItem[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [bestRecord, setBestRecord] = useState<BestRecord>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return { bestTime: 0, maxKills: 0, maxLevel: 1 };
  });

  // Keep stateRef in sync with React state
  useEffect(() => {
    stateRef.current = status;
  }, [status]);

  // Dash execution (0.2 seconds invulnerability and speed)
  const executeDash = useCallback(() => {
    const p = playerRef.current;
    if (p.dashTimer > 0 || stateRef.current !== 'RUNNING') return;

    p.dashTimer = p.dashCooldown;
    p.isDashing = true;
    p.dashCurrentTime = 0.2; // exactly 0.2s
    soundManager.play('dash');

    // Add dash burst particles
    for (let i = 0; i < 16; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 140 + 60;
      particlesRef.current.push({
        x: p.x,
        y: p.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: '#f59e0b',
        size: 3.5,
        life: 0.25,
        maxLife: 0.25,
      });
    }
  }, []);

  // Trigger Level Up Modal
  const triggerLevelUp = useCallback(() => {
    soundManager.play('levelup');
    setStatus('LEVEL_UP');

    // Pick 3 random distinct upgrades
    const shuffled = [...UPGRADES_POOL].sort(() => 0.5 - Math.random());
    setUpgradeChoices(shuffled.slice(0, 3));
  }, []);

  // Apply Selected Upgrade
  const handleSelectUpgrade = useCallback((upgrade: UpgradeItem) => {
    const p = playerRef.current;
    upgrade.apply(p);
    p.upgradesAcquired[upgrade.id] = (p.upgradesAcquired[upgrade.id] || 0) + 1;

    setHudPlayer({ ...p });
    setStatus('RUNNING');
  }, []);

  // Restart Game
  const handleRestart = useCallback(() => {
    playerRef.current = {
      ...INITIAL_PLAYER,
      upgradesAcquired: {},
    };
    enemiesRef.current = [];
    enemyBulletsRef.current = [];
    bulletsRef.current = [];
    boomerangsRef.current = [];
    bombsRef.current = [];
    lightningStrikesRef.current = [];
    gemsRef.current = [];
    particlesRef.current = [];
    damageNumbersRef.current = [];

    timerRef.current = 0;
    killsRef.current = 0;
    totalDamageRef.current = 0;
    gemsCollectedRef.current = 0;
    bossesDefeatedRef.current = 0;
    spawnTimerRef.current = 0.5;
    lastBossSpawnMinuteRef.current = 0;
    screenShakeRef.current = 0;

    setActiveBoss(null);
    setBossBanner(null);
    setHudPlayer({ ...playerRef.current });
    setHudStats({
      timer: 0,
      kills: 0,
      damageDealt: 0,
      gemsCollected: 0,
      bossesDefeated: 0,
    });
    setStatus('RUNNING');
  }, []);

  // Keyboard controls listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keysRef.current[key] = true;

      // Space to Dash (0.2s invulnerability)
      if (key === ' ' || e.code === 'Space') {
        e.preventDefault();
        executeDash();
      }

      // Escape or P to Pause / Resume
      if (key === 'escape' || key === 'p') {
        if (stateRef.current === 'RUNNING') {
          setStatus('PAUSED');
        } else if (stateRef.current === 'PAUSED') {
          setStatus('RUNNING');
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keysRef.current[key] = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [executeDash]);

  // Main Canvas & Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    // Pre-render pixel art sprites
    if (!spritesRef.current) {
      spritesRef.current = initializeGameSprites();
    }

    let animationFrameId: number;
    let lastTime = performance.now();
    let hudSyncCounter = 0;

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.scale(dpr, dpr);
      ctx.imageSmoothingEnabled = false;
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    // Helper: Floating Damage Text
    const addDamageText = (x: number, y: number, text: number | string, color = '#fff', isCrit = false) => {
      damageNumbersRef.current.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y - 10,
        text: typeof text === 'number' ? Math.round(text).toString() : text,
        color,
        life: 0.65,
        maxLife: 0.65,
        isCrit,
      });
    };

    // Helper: Burst Particles
    const addParticles = (x: number, y: number, color: string, count = 5) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = Math.random() * 100 + 30;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          color,
          size: Math.random() * 2.5 + 1.5,
          life: 0.35,
          maxLife: 0.35,
        });
      }
    };

    // Helper: Spawn Normal Enemy
    const spawnEnemy = () => {
      const p = playerRef.current;
      const angle = Math.random() * Math.PI * 2;
      const screenDiag = Math.hypot(window.innerWidth, window.innerHeight);
      const dist = screenDiag / 2 + 70;
      const x = p.x + Math.cos(angle) * dist;
      const y = p.y + Math.sin(angle) * dist;

      const elapsed = timerRef.current;
      const difficultyScale = 1 + elapsed / 50;
      const roll = Math.random();

      if (roll < 0.28) {
        // Fast Phantom
        enemiesRef.current.push({
          id: nextEntityIdRef.current++,
          x,
          y,
          radius: 11,
          speed: 165 + Math.random() * 25,
          hp: 18 * difficultyScale,
          maxHp: 18 * difficultyScale,
          damage: 10,
          color: '#f43f5e',
          type: 'speeder',
          name: '狂暴幽魂',
          xpValue: 6,
          hitFlashTimer: 0,
        });
      } else if (roll < 0.42 && elapsed > 30) {
        // Heavy Brute
        enemiesRef.current.push({
          id: nextEntityIdRef.current++,
          x,
          y,
          radius: 20,
          speed: 70 + Math.random() * 15,
          hp: 65 * difficultyScale,
          maxHp: 65 * difficultyScale,
          damage: 22,
          color: '#34d399',
          type: 'tank',
          name: '腐化憎惡',
          xpValue: 12,
          hitFlashTimer: 0,
        });
      } else {
        // Normal crawler / skeleton
        enemiesRef.current.push({
          id: nextEntityIdRef.current++,
          x,
          y,
          radius: 14,
          speed: 95 + Math.random() * 25,
          hp: 30 * difficultyScale,
          maxHp: 30 * difficultyScale,
          damage: 14,
          color: '#a855f7',
          type: 'crawler',
          name: '骷髏魔兵',
          xpValue: 5,
          hitFlashTimer: 0,
        });
      }
    };

    // Helper: Spawn Major 3-Minute Boss
    const spawnMajorBoss = (bossMinute: number) => {
      const p = playerRef.current;
      const angle = Math.random() * Math.PI * 2;
      const screenDiag = Math.hypot(window.innerWidth, window.innerHeight);
      const dist = screenDiag / 2 + 180;
      const x = p.x + Math.cos(angle) * dist;
      const y = p.y + Math.sin(angle) * dist;

      soundManager.play('boss');
      screenShakeRef.current = 14;

      const bossHp = 1200 * (1 + bossMinute * 0.75);
      const boss: Enemy = {
        id: nextEntityIdRef.current++,
        x,
        y,
        radius: 46,
        speed: 85,
        hp: bossHp,
        maxHp: bossHp,
        damage: 32,
        color: '#dc2626',
        type: 'boss',
        isBoss: true,
        name: `深淵死靈霸主 (T${bossMinute})`,
        xpValue: 60,
        hitFlashTimer: 0,
        bossAttackTimer: 1.5,
        bossPattern: 0,
        bossAngle: 0,
      };

      enemiesRef.current.push(boss);
      setActiveBoss(boss);
      setBossBanner(`⚠️ 警告：${boss.name} 降臨！請躲避彈幕！`);
      setTimeout(() => setBossBanner(null), 4500);
    };

    // Helper: Boss Barrage Attack (Bullet Hell)
    const fireBossBarrage = (b: Enemy, dt: number) => {
      b.bossAttackTimer = (b.bossAttackTimer || 1.8) - dt;
      b.bossAngle = (b.bossAngle || 0) + dt * 2.5;

      if (b.bossAttackTimer <= 0) {
        b.bossAttackTimer = 1.8;
        const pattern = b.bossPattern || 0;
        b.bossPattern = (pattern + 1) % 3;
        soundManager.play('barrage');

        if (pattern === 0) {
          // Pattern 0: Radial Ring (16 orbs in 360 degree circle)
          const count = 16;
          for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (b.bossAngle || 0);
            enemyBulletsRef.current.push({
              x: b.x,
              y: b.y,
              vx: Math.cos(angle) * 190,
              vy: Math.sin(angle) * 190,
              damage: 16,
              radius: 7,
              life: 5.0,
              maxLife: 5.0,
              color: '#ef4444',
            });
          }
        } else if (pattern === 1) {
          // Pattern 1: Targeted Tri-Burst toward player
          const p = playerRef.current;
          const baseAngle = Math.atan2(p.y - b.y, p.x - b.x);
          const angles = [baseAngle - 0.25, baseAngle, baseAngle + 0.25];
          for (const angle of angles) {
            enemyBulletsRef.current.push({
              x: b.x,
              y: b.y,
              vx: Math.cos(angle) * 260,
              vy: Math.sin(angle) * 260,
              damage: 22,
              radius: 9,
              life: 4.5,
              maxLife: 4.5,
              color: '#f59e0b',
            });
          }
        } else {
          // Pattern 2: Spiral Barrage (8 rapid rotating orbs)
          for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8 + (b.bossAngle || 0) * 1.5;
            enemyBulletsRef.current.push({
              x: b.x,
              y: b.y,
              vx: Math.cos(angle) * 220,
              vy: Math.sin(angle) * 220,
              damage: 15,
              radius: 6.5,
              life: 4.5,
              maxLife: 4.5,
              color: '#ec4899',
            });
          }
        }
      }
    };

    // Helper: Weapon 1 - Primary Arcane Missiles
    const fireProjectiles = () => {
      const p = playerRef.current;
      let nearest: Enemy | null = null;
      let minDist = 650;

      for (const e of enemiesRef.current) {
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d < minDist) {
          minDist = d;
          nearest = e;
        }
      }

      if (!nearest) return;

      soundManager.play('shoot');
      const baseAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
      const count = p.projectileCount;
      const spread = count > 1 ? 0.22 : 0;

      for (let i = 0; i < count; i++) {
        const offset = (i - (count - 1) / 2) * spread;
        const angle = baseAngle + offset;
        bulletsRef.current.push({
          x: p.x,
          y: p.y,
          vx: Math.cos(angle) * p.bulletSpeed,
          vy: Math.sin(angle) * p.bulletSpeed,
          damage: p.baseBulletDamage * p.damageMult,
          life: 2.2,
          maxLife: 2.2,
          radius: 6,
          pierceRemaining: p.bulletPiercing,
          color: '#38bdf8',
        });
      }
    };

    // Helper: Weapon 2 - Boomerang (Throws out & returns)
    const fireBoomerang = () => {
      const p = playerRef.current;
      soundManager.play('boomerang');

      // Throw towards facing direction or closest enemy
      let angle = Math.atan2(lastFacingRef.current.dy, lastFacingRef.current.dx);
      let nearest: Enemy | null = null;
      let minDist = 500;
      for (const e of enemiesRef.current) {
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d < minDist) {
          minDist = d;
          nearest = e;
        }
      }
      if (nearest) {
        angle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
      }

      for (let i = 0; i < p.boomerangCount; i++) {
        const spread = (i - (p.boomerangCount - 1) / 2) * 0.2;
        const finalAngle = angle + spread;
        const speed = 400;
        const maxDist = 380;

        boomerangsRef.current.push({
          id: nextEntityIdRef.current++,
          x: p.x,
          y: p.y,
          vx: Math.cos(finalAngle) * speed,
          vy: Math.sin(finalAngle) * speed,
          startX: p.x,
          startY: p.y,
          targetX: p.x + Math.cos(finalAngle) * maxDist,
          targetY: p.y + Math.sin(finalAngle) * maxDist,
          state: 'OUT',
          damage: p.boomerangDamage * p.damageMult,
          rotation: 0,
          radius: 12,
          life: 4.0,
          hitEnemies: new Set<number>(),
        });
      }
    };

    // Helper: Weapon 3 - Rolling Bomb
    const fireBomb = () => {
      const p = playerRef.current;
      soundManager.play('whoosh' as unknown as 'shoot');

      const angle = Math.atan2(lastFacingRef.current.dy, lastFacingRef.current.dx);
      const rollSpeed = 260;

      bombsRef.current.push({
        id: nextEntityIdRef.current++,
        x: p.x,
        y: p.y,
        vx: Math.cos(angle) * rollSpeed,
        vy: Math.sin(angle) * rollSpeed,
        damage: p.bombDamage * p.damageMult,
        radius: 10,
        fuse: 1.3,
        maxFuse: 1.3,
        explosionRadius: p.bombRadius,
        rotation: 0,
      });
    };

    // Helper: Weapon 4 - Lightning Strike (Heaven's Judgment)
    const fireLightning = () => {
      const p = playerRef.current;
      if (enemiesRef.current.length === 0) return;

      soundManager.play('thunder');

      // Pick up to lightningCount random enemies within 550px
      const candidates = enemiesRef.current
        .filter((e) => Math.hypot(e.x - p.x, e.y - p.y) < 600)
        .sort(() => 0.5 - Math.random())
        .slice(0, p.lightningCount);

      if (candidates.length === 0 && enemiesRef.current.length > 0) {
        candidates.push(enemiesRef.current[Math.floor(Math.random() * enemiesRef.current.length)]);
      }

      for (const target of candidates) {
        const startX = target.x + (Math.random() - 0.5) * 40;
        const startY = target.y - 450;

        // Generate jagged lightning segments
        const points: { x: number; y: number }[] = [{ x: startX, y: startY }];
        const segments = 6;
        for (let j = 1; j < segments; j++) {
          const t = j / segments;
          const currX = startX + (target.x - startX) * t + (Math.random() - 0.5) * 50;
          const currY = startY + (target.y - startY) * t;
          points.push({ x: currX, y: currY });
        }
        points.push({ x: target.x, y: target.y });

        lightningStrikesRef.current.push({
          id: nextEntityIdRef.current++,
          targetX: target.x,
          targetY: target.y,
          damage: p.lightningDamage * p.damageMult,
          points,
          life: 0.2,
          maxLife: 0.2,
        });

        // Damage target
        target.hp -= p.lightningDamage * p.damageMult;
        target.hitFlashTimer = 0.15;
        totalDamageRef.current += p.lightningDamage * p.damageMult;
        addDamageText(target.x, target.y, p.lightningDamage * p.damageMult, '#c084fc', true);
        addParticles(target.x, target.y, '#a855f7', 8);
      }
    };

    // Main Update Step
    const update = (dt: number) => {
      const p = playerRef.current;
      timerRef.current += dt;

      // Screen shake decay
      if (screenShakeRef.current > 0) {
        screenShakeRef.current = Math.max(0, screenShakeRef.current - dt * 25);
      }

      // Check 3-Minute Major Boss Spawner (180s, 360s, 540s...)
      const current3MinCycle = Math.floor(timerRef.current / 180);
      if (current3MinCycle > lastBossSpawnMinuteRef.current) {
        lastBossSpawnMinuteRef.current = current3MinCycle;
        spawnMajorBoss(current3MinCycle);
      }

      // 1. Movement & Active Dash Handling
      let dx = 0;
      let dy = 0;
      const k = keysRef.current;
      if (k['w'] || k['arrowup']) dy -= 1;
      if (k['s'] || k['arrowdown']) dy += 1;
      if (k['a'] || k['arrowleft']) dx -= 1;
      if (k['d'] || k['arrowright']) dx += 1;

      // Touch joystick vector addition
      if (touchMoveRef.current.x !== 0 || touchMoveRef.current.y !== 0) {
        dx += touchMoveRef.current.x;
        dy += touchMoveRef.current.y;
      }

      const isMoving = dx !== 0 || dy !== 0;
      isMovingRef.current = isMoving;

      if (isMoving) {
        const length = Math.hypot(dx, dy);
        dx /= length;
        dy /= length;
        lastFacingRef.current = { dx, dy };
        playerWalkAnimRef.current += dt * (p.isDashing ? 14 : 7.5);
      }

      // Dash State: 0.2 seconds speed and invulnerability
      let moveSpeed = p.speed;
      if (p.isDashing) {
        p.dashCurrentTime -= dt;
        moveSpeed *= p.dashSpeedMult; // high speed burst

        // Afterimage ghost particles
        if (Math.random() < 0.8) {
          particlesRef.current.push({
            x: p.x + (Math.random() - 0.5) * 8,
            y: p.y + (Math.random() - 0.5) * 8,
            vx: -dx * 80,
            vy: -dy * 80,
            color: '#38bdf8',
            size: 4.5,
            life: 0.2,
            maxLife: 0.2,
          });
        }

        if (p.dashCurrentTime <= 0) {
          p.isDashing = false;
        }
      }

      if (p.dashTimer > 0) {
        p.dashTimer = Math.max(0, p.dashTimer - dt);
      }

      p.x += dx * moveSpeed * dt;
      p.y += dy * moveSpeed * dt;

      // 2. Weapon 1: Primary Arcane Missiles
      p.shootTimer -= dt;
      if (p.shootTimer <= 0) {
        fireProjectiles();
        p.shootTimer = p.attackCooldown;
      }

      // 3. Weapon 2: Boomerang
      if (p.hasBoomerang) {
        p.boomerangTimer -= dt;
        if (p.boomerangTimer <= 0) {
          fireBoomerang();
          p.boomerangTimer = p.boomerangCooldown;
        }
      }

      // 4. Weapon 3: Rolling Bomb
      if (p.hasBomb) {
        p.bombTimer -= dt;
        if (p.bombTimer <= 0) {
          fireBomb();
          p.bombTimer = p.bombCooldown;
        }
      }

      // 5. Weapon 4: Lightning Strike
      if (p.hasLightning) {
        p.lightningTimer -= dt;
        if (p.lightningTimer <= 0) {
          fireLightning();
          p.lightningTimer = p.lightningCooldown;
        }
      }

      // 6. Holy Aura Tick Damage
      p.auraTimer -= dt;
      if (p.auraTimer <= 0) {
        p.auraTimer = p.auraTickRate;
        for (const e of enemiesRef.current) {
          const dist = Math.hypot(e.x - p.x, e.y - p.y);
          if (dist < p.auraRadius + e.radius) {
            const dmg = p.auraDamage * p.damageMult;
            e.hp -= dmg;
            e.hitFlashTimer = 0.08;
            totalDamageRef.current += dmg;
            addDamageText(e.x, e.y, dmg, '#fde047');
            addParticles(e.x, e.y, '#fde047', 2);
          }
        }
      }

      // 7. Enemy Spawner
      spawnTimerRef.current -= dt;
      const baseSpawnRate = Math.max(0.12, 0.75 - timerRef.current * 0.005);
      if (spawnTimerRef.current <= 0) {
        spawnEnemy();
        spawnTimerRef.current = baseSpawnRate;
      }

      // 8. Update Primary Bullets
      for (let i = bulletsRef.current.length - 1; i >= 0; i--) {
        const b = bulletsRef.current[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;

        let bulletSpent = false;
        for (const e of enemiesRef.current) {
          if (Math.hypot(e.x - b.x, e.y - b.y) < e.radius + b.radius) {
            e.hp -= b.damage;
            e.hitFlashTimer = 0.12;
            totalDamageRef.current += b.damage;
            soundManager.play('hit');
            addDamageText(e.x, e.y, b.damage, '#38bdf8', b.pierceRemaining > 1);
            addParticles(b.x, b.y, '#38bdf8', 4);

            b.pierceRemaining--;
            if (b.pierceRemaining <= 0) {
              bulletSpent = true;
              break;
            }
          }
        }

        if (bulletSpent || b.life <= 0) {
          bulletsRef.current.splice(i, 1);
        }
      }

      // 9. Update Boomerangs
      for (let i = boomerangsRef.current.length - 1; i >= 0; i--) {
        const bm = boomerangsRef.current[i];
        bm.rotation += dt * 22;
        bm.life -= dt;

        if (bm.state === 'OUT') {
          bm.x += bm.vx * dt;
          bm.y += bm.vy * dt;

          const distFromStart = Math.hypot(bm.x - bm.startX, bm.y - bm.startY);
          if (distFromStart >= 360) {
            bm.state = 'RETURN';
            bm.hitEnemies.clear(); // Can hit enemies again on return trip!
          }
        } else {
          // Returning: pull towards current player location
          const angleToPlayer = Math.atan2(p.y - bm.y, p.x - bm.x);
          const returnSpeed = 480;
          bm.vx = Math.cos(angleToPlayer) * returnSpeed;
          bm.vy = Math.sin(angleToPlayer) * returnSpeed;
          bm.x += bm.vx * dt;
          bm.y += bm.vy * dt;

          // Caught back by player
          if (Math.hypot(bm.x - p.x, bm.y - p.y) < p.radius + bm.radius + 12) {
            addParticles(bm.x, bm.y, '#2dd4bf', 5);
            boomerangsRef.current.splice(i, 1);
            continue;
          }
        }

        // Damage enemies in path
        for (const e of enemiesRef.current) {
          if (!bm.hitEnemies.has(e.id)) {
            if (Math.hypot(e.x - bm.x, e.y - bm.y) < e.radius + bm.radius) {
              bm.hitEnemies.add(e.id);
              e.hp -= bm.damage;
              e.hitFlashTimer = 0.12;
              totalDamageRef.current += bm.damage;
              soundManager.play('hit');
              addDamageText(e.x, e.y, bm.damage, '#2dd4bf', true);
              addParticles(e.x, e.y, '#2dd4bf', 5);
            }
          }
        }

        if (bm.life <= 0) {
          boomerangsRef.current.splice(i, 1);
        }
      }

      // 10. Update Rolling Bombs
      for (let i = bombsRef.current.length - 1; i >= 0; i--) {
        const bomb = bombsRef.current[i];
        bomb.fuse -= dt;
        bomb.rotation += dt * 6;
        bomb.x += bomb.vx * dt;
        bomb.y += bomb.vy * dt;
        bomb.vx *= 0.96; // Rolling friction
        bomb.vy *= 0.96;

        let shouldExplode = bomb.fuse <= 0;

        // Check contact with any enemy
        if (!shouldExplode) {
          for (const e of enemiesRef.current) {
            if (Math.hypot(e.x - bomb.x, e.y - bomb.y) < e.radius + bomb.radius) {
              shouldExplode = true;
              break;
            }
          }
        }

        if (shouldExplode) {
          // Detonate!
          soundManager.play('explosion');
          screenShakeRef.current = 9;

          // AOE blast
          for (const e of enemiesRef.current) {
            const dist = Math.hypot(e.x - bomb.x, e.y - bomb.y);
            if (dist < bomb.explosionRadius + e.radius) {
              e.hp -= bomb.damage;
              e.hitFlashTimer = 0.15;
              totalDamageRef.current += bomb.damage;
              addDamageText(e.x, e.y, bomb.damage, '#f97316', true);
              addParticles(e.x, e.y, '#ea580c', 8);
            }
          }

          // Blast ring shockwave particles
          for (let j = 0; j < 24; j++) {
            const angle = (Math.PI * 2 * j) / 24;
            const spd = Math.random() * 120 + 80;
            particlesRef.current.push({
              x: bomb.x,
              y: bomb.y,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd,
              color: j % 2 === 0 ? '#f97316' : '#fde047',
              size: 4,
              life: 0.35,
              maxLife: 0.35,
            });
          }

          bombsRef.current.splice(i, 1);
        }
      }

      // 11. Update Lightning Strikes
      for (let i = lightningStrikesRef.current.length - 1; i >= 0; i--) {
        const ls = lightningStrikesRef.current[i];
        ls.life -= dt;
        if (ls.life <= 0) {
          lightningStrikesRef.current.splice(i, 1);
        }
      }

      // 12. Update Boss Bullets (Barrage)
      for (let i = enemyBulletsRef.current.length - 1; i >= 0; i--) {
        const eb = enemyBulletsRef.current[i];
        eb.x += eb.vx * dt;
        eb.y += eb.vy * dt;
        eb.life -= dt;

        // Collision with player
        const dist = Math.hypot(p.x - eb.x, p.y - eb.y);
        if (dist < p.radius + eb.radius) {
          // If player is dashing (0.2s invulnerability), immune to barrage!
          if (!p.isDashing) {
            p.hp -= eb.damage;
            addDamageText(p.x, p.y, `-${Math.round(eb.damage)}`, '#ef4444');
            addParticles(p.x, p.y, '#ef4444', 6);
            enemyBulletsRef.current.splice(i, 1);

            if (p.hp <= 0) {
              p.hp = 0;
              setStatus('GAME_OVER');
              soundManager.play('gameover');
              return;
            }
            continue;
          }
        }

        if (eb.life <= 0) {
          enemyBulletsRef.current.splice(i, 1);
        }
      }

      // 13. Update Enemies & Boss Logic
      let currentBoss: Enemy | null = null;

      for (let i = enemiesRef.current.length - 1; i >= 0; i--) {
        const e = enemiesRef.current[i];

        if (e.isBoss) {
          currentBoss = e;
          // Boss fires barrage attack
          fireBossBarrage(e, dt);
        }

        if (e.hitFlashTimer > 0) {
          e.hitFlashTimer -= dt;
        }

        // Enemy Death
        if (e.hp <= 0) {
          killsRef.current++;
          if (e.isBoss) {
            bossesDefeatedRef.current++;
            soundManager.play('boss');
            setActiveBoss(null);
          }

          // Drop gem
          gemsRef.current.push({
            id: nextEntityIdRef.current++,
            x: e.x,
            y: e.y,
            val: e.xpValue,
            color: e.isBoss ? '#f59e0b' : e.type === 'tank' ? '#3b82f6' : '#10b981',
            size: e.isBoss ? 11 : 6,
            spawnTime: timerRef.current,
          });

          addParticles(e.x, e.y, e.color, e.isBoss ? 36 : 8);
          enemiesRef.current.splice(i, 1);
          continue;
        }

        // Seek player
        const angle = Math.atan2(p.y - e.y, p.x - e.x);
        e.x += Math.cos(angle) * e.speed * dt;
        e.y += Math.sin(angle) * e.speed * dt;

        // Player collision
        const dist = Math.hypot(p.x - e.x, p.y - e.y);
        if (dist < p.radius + e.radius) {
          // If dashing, immune to collision damage
          if (!p.isDashing) {
            p.hp -= e.damage * dt;
            if (p.hp <= 0) {
              p.hp = 0;
              setStatus('GAME_OVER');
              soundManager.play('gameover');

              setBestRecord((prev) => {
                const updated: BestRecord = {
                  bestTime: Math.max(prev.bestTime, timerRef.current),
                  maxKills: Math.max(prev.maxKills, killsRef.current),
                  maxLevel: Math.max(prev.maxLevel, p.level),
                };
                try {
                  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
                } catch {
                  // Fallback
                }
                return updated;
              });
              return;
            }
          }
        }
      }

      setActiveBoss(currentBoss);

      // 14. Magnet & Gem Collection
      for (let i = gemsRef.current.length - 1; i >= 0; i--) {
        const g = gemsRef.current[i];
        const dist = Math.hypot(p.x - g.x, p.y - g.y);

        if (dist < p.magnetRange) {
          const a = Math.atan2(p.y - g.y, p.x - g.x);
          const pullSpeed = Math.min(650, 260 + (p.magnetRange - dist) * 2.8);
          g.x += Math.cos(a) * pullSpeed * dt;
          g.y += Math.sin(a) * pullSpeed * dt;
        }

        if (dist < p.radius + g.size + 4) {
          p.xp += g.val;
          gemsCollectedRef.current++;
          soundManager.play('gem');
          addParticles(g.x, g.y, g.color, 3);
          gemsRef.current.splice(i, 1);

          // Level Up check
          if (p.xp >= p.nextXp) {
            p.xp -= p.nextXp;
            p.level++;
            p.nextXp = Math.floor(p.nextXp * 1.35);
            triggerLevelUp();
            return;
          }
        }
      }

      // 15. Damage Text & Particles Update
      for (let i = damageNumbersRef.current.length - 1; i >= 0; i--) {
        const d = damageNumbersRef.current[i];
        d.y -= 28 * dt;
        d.life -= dt;
        if (d.life <= 0) damageNumbersRef.current.splice(i, 1);
      }
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const pt = particlesRef.current[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) particlesRef.current.splice(i, 1);
      }

      // Sync React HUD every ~6 frames (~100ms)
      hudSyncCounter++;
      if (hudSyncCounter % 6 === 0) {
        setHudPlayer({ ...p });
        setHudStats({
          timer: timerRef.current,
          kills: killsRef.current,
          damageDealt: totalDamageRef.current,
          gemsCollected: gemsCollectedRef.current,
          bossesDefeated: bossesDefeatedRef.current,
        });
      }
    };

    // Render Canvas
    const render = () => {
      const p = playerRef.current;
      const width = window.innerWidth;
      const height = window.innerHeight;

      // Dark background
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, width, height);

      // Camera center on player with screen shake
      const shakeX = (Math.random() - 0.5) * screenShakeRef.current;
      const shakeY = (Math.random() - 0.5) * screenShakeRef.current;
      const cx = width / 2 - p.x + shakeX;
      const cy = height / 2 - p.y + shakeY;

      ctx.save();
      ctx.translate(cx, cy);

      // Draw virtual grid
      const gridSize = 64;
      const startX = Math.floor((p.x - width / 2) / gridSize) * gridSize;
      const endX = startX + width + gridSize * 2;
      const startY = Math.floor((p.y - height / 2) / gridSize) * gridSize;
      const endY = startY + height + gridSize * 2;

      ctx.strokeStyle = '#141d2e';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = startX; x <= endX; x += gridSize) {
        ctx.moveTo(x, startY);
        ctx.lineTo(x, endY);
      }
      for (let y = startY; y <= endY; y += gridSize) {
        ctx.moveTo(startX, y);
        ctx.lineTo(endX, y);
      }
      ctx.stroke();

      // Floor decorative dots
      ctx.fillStyle = '#1e293b';
      for (let x = startX; x <= endX; x += gridSize * 2) {
        for (let y = startY; y <= endY; y += gridSize * 2) {
          ctx.fillRect(x - 2, y - 2, 4, 4);
        }
      }

      // Draw Gems
      for (const g of gemsRef.current) {
        ctx.save();
        ctx.fillStyle = g.color;
        ctx.shadowColor = g.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(g.x, g.y - g.size);
        ctx.lineTo(g.x + g.size, g.y);
        ctx.lineTo(g.x, g.y + g.size);
        ctx.lineTo(g.x - g.size, g.y);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Draw Particles
      for (const pt of particlesRef.current) {
        const alpha = Math.max(0, pt.life / pt.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Holy Aura
      ctx.save();
      const auraPulse = Math.sin(timerRef.current * 4) * 2.5;
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.3)';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.auraRadius + auraPulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Draw Rolling Bombs via ctx.drawImage
      for (const bomb of bombsRef.current) {
        ctx.save();
        ctx.translate(bomb.x, bomb.y);
        ctx.rotate(bomb.rotation);
        if (spritesRef.current) {
          const s = spritesRef.current.bomb;
          ctx.drawImage(s.canvas, -s.width / 2, -s.height / 2);
        }
        ctx.restore();
      }

      // Draw Boomerangs via ctx.drawImage
      for (const bm of boomerangsRef.current) {
        ctx.save();
        ctx.translate(bm.x, bm.y);
        ctx.rotate(bm.rotation);
        if (spritesRef.current) {
          const s = spritesRef.current.boomerang;
          ctx.drawImage(s.canvas, -s.width / 2, -s.height / 2);
        }
        ctx.restore();
      }

      // Draw Lightning Strikes
      for (const ls of lightningStrikesRef.current) {
        ctx.save();
        const alpha = ls.life / ls.maxLife;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#c084fc';
        ctx.shadowColor = '#a855f7';
        ctx.shadowBlur = 16;
        ctx.lineWidth = 4;

        ctx.beginPath();
        ls.points.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();

        // White hot inner core
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Impact ground shockwave ring
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ls.targetX, ls.targetY, (1 - alpha) * 35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw Enemies via ctx.drawImage
      const sprites = spritesRef.current;
      for (const e of enemiesRef.current) {
        ctx.save();

        if (e.isBoss) {
          // Demonic Summoning Rune beneath boss
          ctx.save();
          ctx.translate(e.x, e.y);
          ctx.rotate(timerRef.current * 0.8);
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, e.radius * 1.3, 0, Math.PI * 2);
          ctx.stroke();
          // Rune spikes
          for (let sp = 0; sp < 6; sp++) {
            const a = (Math.PI * 2 * sp) / 6;
            ctx.moveTo(Math.cos(a) * (e.radius * 1.1), Math.sin(a) * (e.radius * 1.1));
            ctx.lineTo(Math.cos(a) * (e.radius * 1.4), Math.sin(a) * (e.radius * 1.4));
          }
          ctx.stroke();
          ctx.restore();

          // Render Animated Pixel Boss Sprite
          if (sprites) {
            const bossFrame = Math.floor(timerRef.current * 4) % 4;
            const isHit = e.hitFlashTimer > 0;
            const frame = isHit ? sprites.boss.flashFrames[bossFrame] : sprites.boss.frames[bossFrame];
            const facingLeft = p.x < e.x;

            ctx.save();
            ctx.translate(e.x, e.y);
            if (facingLeft) ctx.scale(-1, 1);
            ctx.drawImage(frame.canvas, -frame.width / 2, -frame.height / 2);
            ctx.restore();
          }

          // Overhead Boss Title & HP Bar
          const barW = 80;
          ctx.fillStyle = 'rgba(0,0,0,0.8)';
          ctx.fillRect(e.x - barW / 2, e.y - e.radius - 22, barW, 7);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(e.x - barW / 2, e.y - e.radius - 22, Math.max(0, (e.hp / e.maxHp) * barW), 7);
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(e.x - barW / 2, e.y - e.radius - 22, barW, 7);
        } else {
          // Regular Minion via ctx.drawImage
          if (sprites) {
            const enemyFrame = Math.floor(timerRef.current * 7 + e.id) % 4;
            const isHit = e.hitFlashTimer > 0;
            const spriteSet = e.type === 'tank' ? sprites.tank : e.type === 'speeder' ? sprites.speeder : sprites.crawler;
            const frame = isHit ? spriteSet.flashFrames[enemyFrame] : spriteSet.frames[enemyFrame];
            const facingLeft = p.x < e.x;

            ctx.save();
            ctx.translate(e.x, e.y);
            if (facingLeft) ctx.scale(-1, 1);
            ctx.drawImage(frame.canvas, -frame.width / 2, -frame.height / 2);
            ctx.restore();
          }

          // HP bar
          if (e.hp < e.maxHp) {
            const barW = e.radius * 2.2;
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(e.x - barW / 2, e.y - e.radius - 12, barW, 4);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(e.x - barW / 2, e.y - e.radius - 12, (e.hp / e.maxHp) * barW, 4);
          }
        }
        ctx.restore();
      }

      // Draw Boss Barrage Bullets (Enemy Projectiles)
      for (const eb of enemyBulletsRef.current) {
        ctx.save();
        ctx.fillStyle = eb.color;
        ctx.shadowColor = eb.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(eb.x, eb.y, eb.radius, 0, Math.PI * 2);
        ctx.fill();

        // Inner glowing spark
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(eb.x, eb.y, eb.radius * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Player Character via ctx.drawImage
      ctx.save();
      // Dash invulnerability golden aura & trail
      if (p.isDashing) {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius + 8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Animated Player Character Sprite
      if (sprites) {
        const isMoving = isMovingRef.current;
        const frameIdx = isMoving ? Math.floor(playerWalkAnimRef.current) % 4 : 0;
        const pFrame = p.isDashing ? sprites.playerDash.frames[frameIdx] : sprites.player.frames[frameIdx];
        const facingLeft = lastFacingRef.current.dx < 0;

        ctx.save();
        ctx.translate(p.x, p.y);
        if (facingLeft) ctx.scale(-1, 1);
        ctx.drawImage(pFrame.canvas, -pFrame.width / 2, -pFrame.height / 2);
        ctx.restore();
      }

      // Player overhead HP bar
      const pBarW = 44;
      const pBarH = 6;
      const pBarX = p.x - pBarW / 2;
      const pBarY = p.y + p.radius + 12;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(pBarX, pBarY, pBarW, pBarH);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(pBarX, pBarY, Math.max(0, (p.hp / p.maxHp) * pBarW), pBarH);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.strokeRect(pBarX, pBarY, pBarW, pBarH);
      ctx.restore();

      // Draw Arcane Projectiles
      for (const b of bulletsRef.current) {
        ctx.save();
        ctx.fillStyle = b.color || '#38bdf8';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Floating Damage Numbers
      ctx.save();
      for (const d of damageNumbersRef.current) {
        const alpha = Math.max(0, d.life / d.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = d.color;
        ctx.font = d.isCrit ? '900 16px "Noto Sans TC", sans-serif' : 'bold 13px "Noto Sans TC", sans-serif';
        ctx.shadowColor = '#000000';
        ctx.shadowBlur = 4;
        ctx.fillText(d.text, d.x, d.y);
      }
      ctx.restore();

      ctx.restore(); // Restore camera
    };

    // Main animation loop
    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (stateRef.current === 'RUNNING') {
        update(dt);
      }
      render();

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [triggerLevelUp]);

  // Audio Toggle
  const handleToggleMute = () => {
    const nextMuted = soundManager.toggleMute();
    setIsMuted(nextMuted);
  };

  // Pause Toggle
  const handleTogglePause = () => {
    if (status === 'RUNNING') {
      setStatus('PAUSED');
    } else if (status === 'PAUSED') {
      setStatus('RUNNING');
    }
  };

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans select-none">
      {/* Primary Game Canvas */}
      <canvas
        id="gameCanvas"
        ref={canvasRef}
        className="block w-full h-full cursor-crosshair touch-none"
      />

      {/* Boss Incoming Banner Alert */}
      {bossBanner && (
        <div className="absolute top-20 inset-x-0 mx-auto max-w-lg z-30 pointer-events-none px-4">
          <div className="bg-red-950/90 border-2 border-red-500 text-red-100 px-6 py-3 rounded-2xl shadow-[0_0_30px_rgba(239,68,68,0.6)] backdrop-blur-md flex items-center justify-center text-center font-bold text-sm sm:text-base animate-bounce">
            {bossBanner}
          </div>
        </div>
      )}

      {/* Modern Top & Bottom HUD with Boss Bar and Arsenal */}
      <HUD
        player={hudPlayer}
        stats={hudStats}
        activeBoss={activeBoss}
        isMuted={isMuted}
        isPaused={status === 'PAUSED'}
        onToggleMute={handleToggleMute}
        onTogglePause={handleTogglePause}
        onTriggerDash={executeDash}
        onOpenHelp={() => setShowHelp(true)}
      />

      {/* Touch Devices Virtual Joystick */}
      <VirtualJoystick
        onMove={(vec) => {
          touchMoveRef.current = vec;
        }}
        onDash={executeDash}
        dashReady={hudPlayer.dashTimer <= 0}
      />

      {/* Level-Up Modal (3 Upgrades Selection) */}
      {status === 'LEVEL_UP' && (
        <LevelUpModal
          choices={upgradeChoices}
          player={hudPlayer}
          onSelect={handleSelectUpgrade}
        />
      )}

      {/* Game Over Modal */}
      {status === 'GAME_OVER' && (
        <GameOverModal
          player={hudPlayer}
          stats={hudStats}
          bestRecord={bestRecord}
          onRestart={handleRestart}
        />
      )}

      {/* Pause Modal */}
      {status === 'PAUSED' && (
        <PauseModal
          player={hudPlayer}
          stats={hudStats}
          onResume={() => setStatus('RUNNING')}
          onRestart={handleRestart}
        />
      )}

      {/* Help Modal */}
      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
    </main>
  );
}
