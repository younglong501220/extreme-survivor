import { UpgradeItem, Player } from '../types';

export const INITIAL_PLAYER: Player = {
  x: 0,
  y: 0,
  radius: 18,
  speed: 240,
  hp: 100,
  maxHp: 100,
  level: 1,
  xp: 0,
  nextXp: 10,

  // Projectiles (Arcane Missiles)
  damageMult: 1,
  baseBulletDamage: 18,
  projectileCount: 1,
  attackCooldown: 0.6,
  shootTimer: 0,
  bulletSpeed: 460,
  bulletPiercing: 1,

  // Aura (Garlic / Holy Water)
  auraRadius: 50,
  auraDamage: 6,
  auraTimer: 0,
  auraTickRate: 0.5,

  // Weapon 2: Boomerang (迴旋鏢)
  hasBoomerang: false,
  boomerangCooldown: 1.8,
  boomerangTimer: 0,
  boomerangDamage: 32,
  boomerangCount: 1,

  // Weapon 3: Rolling Bomb (滾地炸彈)
  hasBomb: false,
  bombCooldown: 2.4,
  bombTimer: 0,
  bombDamage: 55,
  bombRadius: 80,

  // Weapon 4: Lightning Strike (落雷)
  hasLightning: false,
  lightningCooldown: 2.2,
  lightningTimer: 0,
  lightningDamage: 65,
  lightningCount: 1,

  // Magnet
  magnetRange: 130,

  // Active Dash (0.2s duration with speed & invulnerability)
  dashCooldown: 2.4,
  dashTimer: 0,
  isDashing: false,
  dashDuration: 0.2, // exactly 0.2s
  dashCurrentTime: 0,
  dashSpeedMult: 3.2,

  upgradesAcquired: {},
};

export const UPGRADES_POOL: UpgradeItem[] = [
  // Weapons
  {
    id: 'boomerang',
    name: '奧義迴旋鏢',
    desc: '解鎖/升級迴旋鏢：投擲高速旋轉的戰刃貫穿前方敵陣，折返時造成二次毀滅傷害。',
    iconName: 'Disc',
    category: 'offense',
    apply: (p: Player) => {
      if (!p.hasBoomerang) {
        p.hasBoomerang = true;
      } else {
        p.boomerangCount += 1;
        p.boomerangDamage += 12;
        p.boomerangCooldown = Math.max(0.8, p.boomerangCooldown * 0.85);
      }
    },
  },
  {
    id: 'bomb',
    name: '滾地炸彈',
    desc: '解鎖/升級重裝地雷：朝移動方向滾動投射炸彈，短暫延遲後引爆大範圍劇烈衝擊波。',
    iconName: 'Bomb',
    category: 'offense',
    apply: (p: Player) => {
      if (!p.hasBomb) {
        p.hasBomb = true;
      } else {
        p.bombDamage += 25;
        p.bombRadius += 15;
        p.bombCooldown = Math.max(1.0, p.bombCooldown * 0.85);
      }
    },
  },
  {
    id: 'lightning',
    name: '神罰落雷',
    desc: '解鎖/升級落雷：天降神聖狂雷精準劈擊附近魔物，造成極高單體與連鎖震懾傷害。',
    iconName: 'Zap',
    category: 'offense',
    apply: (p: Player) => {
      if (!p.hasLightning) {
        p.hasLightning = true;
      } else {
        p.lightningCount += 1;
        p.lightningDamage += 25;
        p.lightningCooldown = Math.max(0.9, p.lightningCooldown * 0.85);
      }
    },
  },
  {
    id: 'multishot',
    name: '奧術彈數 +1',
    desc: '每次攻擊額外發射 1 發追蹤飛彈，呈扇形覆蓋戰場。',
    iconName: 'Sparkles',
    category: 'offense',
    apply: (p: Player) => {
      p.projectileCount += 1;
    },
  },
  {
    id: 'atkSpeed',
    name: '急速詠唱',
    desc: '攻擊冷卻時間縮短 15%，大幅提高所有武器投射射速。',
    iconName: 'Clock',
    category: 'offense',
    apply: (p: Player) => {
      p.attackCooldown = Math.max(0.12, p.attackCooldown * 0.85);
      p.boomerangCooldown = Math.max(0.7, p.boomerangCooldown * 0.88);
      p.bombCooldown = Math.max(0.9, p.bombCooldown * 0.88);
      p.lightningCooldown = Math.max(0.8, p.lightningCooldown * 0.88);
    },
  },
  {
    id: 'damage',
    name: '毀滅強化',
    desc: '所有武器、光環、炸彈與落雷的傷害總額提升 25%。',
    iconName: 'Flame',
    category: 'offense',
    apply: (p: Player) => {
      p.damageMult = Number((p.damageMult * 1.25).toFixed(2));
    },
  },
  {
    id: 'aura',
    name: '神聖光環',
    desc: '擴大近身領域半徑 25px，並增加每跳撕裂傷害 +4 點。',
    iconName: 'ShieldAlert',
    category: 'defense',
    apply: (p: Player) => {
      p.auraRadius += 25;
      p.auraDamage += 4;
    },
  },
  {
    id: 'speed',
    name: '風行步伐',
    desc: '角色基礎移動速度提升 15%，走位與拉扯更加自如。',
    iconName: 'Wind',
    category: 'utility',
    apply: (p: Player) => {
      p.speed = Math.round(p.speed * 1.15);
    },
  },
  {
    id: 'health',
    name: '堅韌之軀',
    desc: '提升 35 點最大生命值，並立即獲得 100% 完全治療。',
    iconName: 'HeartPulse',
    category: 'defense',
    apply: (p: Player) => {
      p.maxHp += 35;
      p.hp = p.maxHp;
    },
  },
  {
    id: 'piercing',
    name: '貫通魔彈',
    desc: '奧術飛彈穿透數 +1，且飛彈彈速提升 20%。',
    iconName: 'Crosshair',
    category: 'offense',
    apply: (p: Player) => {
      p.bulletPiercing += 1;
      p.bulletSpeed = Math.round(p.bulletSpeed * 1.2);
    },
  },
  {
    id: 'magnet',
    name: '靈魂磁場',
    desc: '經驗晶石吸收半徑擴大 50%，衝刺冷卻時間縮短 20%。',
    iconName: 'Magnet',
    category: 'utility',
    apply: (p: Player) => {
      p.magnetRange = Math.round(p.magnetRange * 1.5);
      p.dashCooldown = Math.max(1.2, p.dashCooldown * 0.8);
    },
  },
];

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
