export type GameStatus = 'MENU' | 'RUNNING' | 'LEVEL_UP' | 'PAUSED' | 'GAME_OVER';

export interface UpgradeItem {
  id: string;
  name: string;
  desc: string;
  iconName: string;
  category: 'offense' | 'defense' | 'utility';
  apply: (p: Player) => void;
  maxLevel?: number;
  currentLevel?: number;
}

export interface Player {
  x: number;
  y: number;
  radius: number;
  speed: number;
  hp: number;
  maxHp: number;
  level: number;
  xp: number;
  nextXp: number;
  
  // Projectiles (Arcane Missiles)
  damageMult: number;
  baseBulletDamage: number;
  projectileCount: number;
  attackCooldown: number;
  shootTimer: number;
  bulletSpeed: number;
  bulletPiercing: number;

  // Aura (Garlic / Holy Water)
  auraRadius: number;
  auraDamage: number;
  auraTimer: number;
  auraTickRate: number;

  // Weapon 2: Boomerang (迴旋鏢)
  hasBoomerang: boolean;
  boomerangCooldown: number;
  boomerangTimer: number;
  boomerangDamage: number;
  boomerangCount: number;

  // Weapon 3: Rolling Bomb (滾地炸彈)
  hasBomb: boolean;
  bombCooldown: number;
  bombTimer: number;
  bombDamage: number;
  bombRadius: number;

  // Weapon 4: Lightning Strike (落雷)
  hasLightning: boolean;
  lightningCooldown: number;
  lightningTimer: number;
  lightningDamage: number;
  lightningCount: number;

  // Magnet
  magnetRange: number;

  // Active Dash (0.2s duration with speed & invulnerability)
  dashCooldown: number;
  dashTimer: number;
  isDashing: boolean;
  dashDuration: number;
  dashCurrentTime: number;
  dashSpeedMult: number;

  // Upgrade counts
  upgradesAcquired: Record<string, number>;
}

export interface Enemy {
  id: number;
  x: number;
  y: number;
  radius: number;
  speed: number;
  hp: number;
  maxHp: number;
  damage: number;
  color: string;
  type: 'crawler' | 'speeder' | 'tank' | 'boss';
  name: string;
  xpValue: number;
  hitFlashTimer: number;
  // Boss attributes
  isBoss?: boolean;
  bossAttackTimer?: number;
  bossPattern?: number;
  bossAngle?: number;
}

export interface EnemyBullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  radius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  life: number;
  maxLife: number;
  radius: number;
  pierceRemaining: number;
  color?: string;
}

export interface Boomerang {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  state: 'OUT' | 'RETURN';
  damage: number;
  rotation: number;
  radius: number;
  life: number;
  hitEnemies: Set<number>;
}

export interface Bomb {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  radius: number;
  fuse: number;
  maxFuse: number;
  explosionRadius: number;
  rotation: number;
}

export interface LightningStrike {
  id: number;
  targetX: number;
  targetY: number;
  damage: number;
  points: { x: number; y: number }[];
  life: number;
  maxLife: number;
}

export interface Gem {
  id: number;
  x: number;
  y: number;
  val: number;
  color: string;
  size: number;
  spawnTime: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface DamageNumber {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  isCrit?: boolean;
}

export interface GameStats {
  timer: number;
  kills: number;
  damageDealt: number;
  gemsCollected: number;
  bossesDefeated: number;
}

export interface BestRecord {
  bestTime: number;
  maxKills: number;
  maxLevel: number;
}
