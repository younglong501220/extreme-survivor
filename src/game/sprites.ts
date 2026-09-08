// Procedural Pixel-Art Sprite Sheet Generator
// Pre-renders crisp retro pixel art onto offscreen canvases for ultra-fast 60FPS ctx.drawImage() rendering.

export interface SpriteFrame {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
}

export interface SpriteSet {
  frames: SpriteFrame[];
  flashFrames: SpriteFrame[];
}

export interface GameSprites {
  player: SpriteSet;
  playerDash: SpriteSet;
  crawler: SpriteSet;
  speeder: SpriteSet;
  tank: SpriteSet;
  boss: SpriteSet;
  boomerang: SpriteFrame;
  bomb: SpriteFrame;
}

// Helper to convert ascii matrix + palette into offscreen canvas
function createPixelCanvas(
  matrix: string[],
  palette: Record<string, string>,
  scale = 2,
  flashWhite = false
): SpriteFrame {
  const height = matrix.length;
  const width = matrix[0].length;

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < height; y++) {
      const row = matrix[y];
      for (let x = 0; x < width; x++) {
        const char = row[x];
        if (char !== '.' && palette[char]) {
          ctx.fillStyle = flashWhite ? '#ffffff' : palette[char];
          ctx.fillRect(x * scale, y * scale, scale, scale);
        }
      }
    }
  }

  return { canvas, width: canvas.width, height: canvas.height };
}

// 1. PLAYER (Vampire Hunter - Belmont Style)
// Palette:
const playerPalette: Record<string, string> = {
  K: '#0f172a', // Outline
  H: '#78350f', // Brown hair
  R: '#ef4444', // Red headband / scarf
  F: '#fed7aa', // Skin / face
  W: '#ffffff', // Eyes / blade shine
  U: '#2563eb', // Royal blue tunic
  L: '#60a5fa', // Light blue highlight
  S: '#1e293b', // Belt / pants
  B: '#475569', // Boots
  G: '#fbbf24', // Gold buckle
  C: '#b91c1c', // Cloak red
};

// 4 frames of Player Walking (16x16)
const playerWalkFrames: string[][] = [
  // Frame 0: Idle / Stand
  [
    '.....KKKKK......',
    '....KHHHRRK.....',
    '...KHHHHFRRK....',
    '...KFFFWRWFK....',
    '...KFFFFFFF.....',
    '....KUUUGK......',
    '...KUUUUUUK.....',
    '..KCULLLLUCK....',
    '..KCUUUUUUCK....',
    '..KC.KSSSK.CK...',
    '..C..KSSSK..C...',
    '.....KBBBK......',
    '.....KB.BK......',
    '.....KB.BK......',
    '....KBB.BBK.....',
    '................',
  ],
  // Frame 1: Walk Step Left
  [
    '.....KKKKK......',
    '....KHHHRRK.....',
    '...KHHHHFRRK....',
    '...KFFFWRWFK....',
    '...KFFFFFFF.....',
    '....KUUUGK......',
    '...KUUUUUUK.....',
    '..KCULLLLUCK....',
    '..KCUUUUUUCK.C..',
    '.C...KSSSK..C...',
    '....KBB.KBK.....',
    '...KBBB..KBK....',
    '...KB.....BK....',
    '..KBB.....BBK...',
    '................',
    '................',
  ],
  // Frame 2: Stand neutral
  [
    '.....KKKKK......',
    '....KHHHRRK.....',
    '...KHHHHFRRK....',
    '...KFFFWRWFK....',
    '...KFFFFFFF.....',
    '....KUUUGK......',
    '...KUUUUUUK.....',
    '..KCULLLLUCK....',
    '..KCUUUUUUCK....',
    '..KC.KSSSK.CK...',
    '..C..KSSSK..C...',
    '.....KBBBK......',
    '.....KB.BK......',
    '.....KB.BK......',
    '....KBB.BBK.....',
    '................',
  ],
  // Frame 3: Walk Step Right
  [
    '.....KKKKK......',
    '....KHHHRRK.....',
    '...KHHHHFRRK....',
    '...KFFFWRWFK....',
    '...KFFFFFFF.....',
    '....KUUUGK......',
    '...KUUUUUUK.....',
    '..KCULLLLUCK....',
    '..CKCUUUUUUCK...',
    '...C.KSSSK...C..',
    '....KBK.KBB.....',
    '...KBK...KBBB...',
    '...KB.....BK....',
    '..KBB.....BBK...',
    '................',
    '................',
  ],
];

// Dash palette (Golden blazing glow)
const dashPalette: Record<string, string> = {
  ...playerPalette,
  U: '#f59e0b',
  L: '#fef08a',
  C: '#ea580c',
  R: '#fde047',
};

// 2. CRAWLER (Skeleton Soldier)
const crawlerPalette: Record<string, string> = {
  K: '#0f172a', // Outline
  W: '#f8fafc', // Bone White
  G: '#94a3b8', // Gray shadow
  R: '#ef4444', // Glowing red eyes
  S: '#cbd5e1', // Sword steel
  D: '#64748b', // Dark hilt
};

const crawlerWalkFrames: string[][] = [
  // Frame 0: Idle
  [
    '......KKKK......',
    '.....KWWWWK.....',
    '....KWRWWWRK....',
    '....KWWWWWWK....',
    '.....KGWWGK.....',
    '......KWWK.S....',
    '.....KWWWWKDS...',
    '....KWWWWWWKDS..',
    '....KGWK.KWGKD..',
    '.....KK..KK.D...',
    '....KWWK.KWWK...',
    '....KWWK.KWWK...',
    '....KGGK.KGGK...',
    '...KWWK...KWWK..',
    '................',
    '................',
  ],
  // Frame 1: Shuffle Left
  [
    '......KKKK......',
    '.....KWWWWK.....',
    '....KWRWWWRK....',
    '....KWWWWWWK.S..',
    '.....KGWWGK..DS.',
    '......KWWK...DS.',
    '.....KWWWWK...D.',
    '....KWWWWWWK....',
    '....KGWKKWGK....',
    '.....KK..KK.....',
    '...KWWK...KWWK..',
    '...KWWK....KWWK.',
    '...KGGK....KGGK.',
    '..KWWK......KK..',
    '................',
    '................',
  ],
  // Frame 2: Mid
  [
    '......KKKK......',
    '.....KWWWWK.....',
    '....KWRWWWRK....',
    '....KWWWWWWK....',
    '.....KGWWGK.....',
    '......KWWK.S....',
    '.....KWWWWKDS...',
    '....KWWWWWWKDS..',
    '....KGWK.KWGKD..',
    '.....KK..KK.D...',
    '....KWWK.KWWK...',
    '....KWWK.KWWK...',
    '....KGGK.KGGK...',
    '...KWWK...KWWK..',
    '................',
    '................',
  ],
  // Frame 3: Shuffle Right
  [
    '......KKKK......',
    '.....KWWWWK.....',
    '....KWRWWWRK....',
    '....KWWWWWWK....',
    '.....KGWWGK..S..',
    '......KWWK...DS.',
    '.....KWWWWK..DS.',
    '....KWWWWWWK..D.',
    '....KGWKKWGK....',
    '.....KK..KK.....',
    '....KWWK...KWWK.',
    '...KWWK....KWWK.',
    '...KGGK....KGGK.',
    '....KK......KWWK',
    '................',
    '................',
  ],
];

// 3. SPEEDER (Crimson Winged Imp / Bat)
const speederPalette: Record<string, string> = {
  K: '#450a0a', // Dark red outline
  R: '#dc2626', // Crimson red
  L: '#f87171', // Light red
  D: '#991b1b', // Dark red body
  Y: '#fde047', // Yellow eye
  W: '#ffffff', // Fangs
};

const speederFrames: string[][] = [
  // Frame 0: Wings Open Flat
  [
    '................',
    '.K............K.',
    'KRK..........KRK',
    'KRLK........KL K',
    '.KRLK..KK..KLRK.',
    '..KRLKKDDKKL RK.',
    '..KDRRYRRYR D K.',
    '..KDDWWWWDD K...',
    '..KDDD..DDDK....',
    '...KDD..DDK.....',
    '....KD..DK......',
    '.....K..K.......',
    '................',
    '................',
    '................',
    '................',
  ].map((s) => s.replace(/ /g, '.')),
  // Frame 1: Wings Up
  [
    'KRK..........KRK',
    'KRLK........KL K',
    '.KRLK......KLRK.',
    '..KRLK.KK.KL RK.',
    '...KRLKDDKL RK..',
    '....KRYRRYRD K..',
    '....KDWWWWDK....',
    '....KDDDDDK.....',
    '.....KDDDK......',
    '......KDDK......',
    '.......KK.......',
    '................',
    '................',
    '................',
    '................',
    '................',
  ].map((s) => s.replace(/ /g, '.')),
  // Frame 2: Wings Mid Glide
  [
    '................',
    '................',
    '..KK........KK..',
    '.KRLK..KK..KLRK.',
    'KRLKKKDDDKKKL RK',
    'KDRRYRRYR D K...',
    '.KDDWWWWDD K....',
    '..KDDD..DDDK....',
    '...KDD..DDK.....',
    '....KD..DK......',
    '.....K..K.......',
    '................',
    '................',
    '................',
    '................',
    '................',
  ].map((s) => s.replace(/ /g, '.')),
  // Frame 3: Wings Flapped Down
  [
    '................',
    '................',
    '................',
    '....K..KK..K....',
    '...KDKDDDKDK....',
    '..KDRRYRRYRDK...',
    '.KRKDDWWWWDD KRK',
    'KRLKKDD..DDKKL K',
    'KRLK.KD..DK.KL K',
    '.KK...K..K...KK.',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ].map((s) => s.replace(/ /g, '.')),
];

// 4. TANK (Toxic Golem / Abomination)
const tankPalette: Record<string, string> = {
  K: '#022c22', // Dark green outline
  G: '#059669', // Mossy green
  L: '#34d399', // Toxic highlight
  P: '#10b981', // Glowing core
  R: '#64748b', // Iron shoulder pad
  Y: '#a3e635', // Acid eye
  W: '#ffffff', // Bone spikes
};

const tankWalkFrames: string[][] = [
  // Frame 0: Stand Stomp
  [
    '....KKKKKK......',
    '..KKRRGGGGKK....',
    '.KRWWRLGGGGGK...',
    'KRWWWRGLGYGKK...',
    'KRRRRKLLYYGGK...',
    '.KKKKKLGGGGGK...',
    '..KGGGGGGGGGK...',
    '.KGGGPPLPGGGK...',
    '.KLGGPPPLLGGK...',
    '.KLLGPPPLGGGK...',
    '..KKGGGGGGKK....',
    '...KGG..GGK.....',
    '..KGGL..LGK.....',
    '..KGGK..KGGK....',
    '.KGGGK..KGGGK...',
    '.KKKK....KKKK...',
  ],
  // Frame 1: Left Foot Stomp
  [
    '....KKKKKK......',
    '..KKRRGGGGKK....',
    '.KRWWRLGGGGGK...',
    'KRWWWRGLGYGKK...',
    'KRRRRKLLYYGGK...',
    '.KKKKKLGGGGGK...',
    '..KGGGGGGGGGK...',
    '.KGGGPPLPGGGK...',
    '.KLGGPPPLLGGK...',
    '.KLLGPPPLGGGK...',
    '..KKGGGGGGKK....',
    '...KGG...GGK....',
    '..KGGK...LGK....',
    '.KGGGK...KGGK...',
    '.KKKK....KGGGK..',
    '..........KKKK..',
  ],
  // Frame 2: Neutral
  [
    '....KKKKKK......',
    '..KKRRGGGGKK....',
    '.KRWWRLGGGGGK...',
    'KRWWWRGLGYGKK...',
    'KRRRRKLLYYGGK...',
    '.KKKKKLGGGGGK...',
    '..KGGGGGGGGGK...',
    '.KGGGPPLPGGGK...',
    '.KLGGPPPLLGGK...',
    '.KLLGPPPLGGGK...',
    '..KKGGGGGGKK....',
    '...KGG..GGK.....',
    '..KGGL..LGK.....',
    '..KGGK..KGGK....',
    '.KGGGK..KGGGK...',
    '.KKKK....KKKK...',
  ],
  // Frame 3: Right Foot Stomp
  [
    '....KKKKKK......',
    '..KKRRGGGGKK....',
    '.KRWWRLGGGGGK...',
    'KRWWWRGLGYGKK...',
    'KRRRRKLLYYGGK...',
    '.KKKKKLGGGGGK...',
    '..KGGGGGGGGGK...',
    '.KGGGPPLPGGGK...',
    '.KLGGPPPLLGGK...',
    '.KLLGPPPLGGGK...',
    '..KKGGGGGGKK....',
    '....KGG..GGK....',
    '....KGL..KGGK...',
    '...KGGK..KGGGK..',
    '..KGGGK...KKKK..',
    '..KKKK..........',
  ],
];

// 5. BOSS (Demonic Overlord / Void Dragon Tyrant - 24x24 pixel grid)
const bossPalette: Record<string, string> = {
  K: '#18181b', // Obsidian outline
  D: '#881337', // Deep demonic crimson
  R: '#e11d48', // Bright demon red
  L: '#fb7185', // Red wing highlight
  G: '#f59e0b', // Gold horns & crown
  Y: '#fde047', // Glowing demonic eyes & chest core
  P: '#a855f7', // Purple void energy
  W: '#ffffff', // Fang & horn tip
};

const bossFrames: string[][] = [
  // Frame 0: Wings Spread Wide
  [
    '..KK................KK..',
    '.KGK................KGK.',
    'KGKK................KKGK',
    'KGKK...KKKKKKKK...KKGK..',
    'KGWK..KGGYYYYGGK..KWGK..',
    '.KWK.KGDDRRRRDDGK.KWK...',
    '..KKKDDRRYYYYRRDKKK.....',
    'KKKRDDRRWWWWYYRRDDKKK...',
    'KRLDDRRRDDDDDRRRDDRLK...',
    'KRLDDDRRLLLLRRDDDDLRK...',
    'KRLLDDRRRRRRRRDDRRLRK...',
    '.KRLDDDPPPPPPDDDLRLK....',
    '..KRLLDPPYYYPPDLLRK.....',
    '..KRRLLDPPPPDDLLRK......',
    '..KRRRLLDDDDLLLRRK......',
    '...KRRRRLLLLRRRRK.......',
    '....KKRRRRRRRRKK........',
    '......KKRRRRKK..........',
    '.......KDDRDK...........',
    '.......KDDDDK...........',
    '......KDD..DDK..........',
    '......KD....DK..........',
    '......KK....KK..........',
    '........................',
  ],
  // Frame 1: Wings Lifted High
  [
    '.KGKK..............KKGK.',
    'KGKKK..............KKKKG',
    'KGWWK...KKKKKKKK...KWWGK',
    '.KGWK..KGGYYYYGGK..KWGK.',
    '..KKK.KGDDRRRRDDGK.KKK..',
    '..KKKDDRRYYYYRRDKKK.....',
    'KKRDDRRWWWWYYRRDDKKK....',
    'KRLDDRRRDDDDDRRRDDRLK...',
    'KRLLDDDRRLLLLRRDDDDLRK..',
    'KRLLLDDRRRRRRRRDDRRLLRK.',
    '.KRLDDDDPPPPPPDDDDDRLK..',
    '..KRLLDDPPYYYPPDLLLRK...',
    '..KRRLLDPPPPDDLLRRK.....',
    '...KRRLLDDDDLLRRRK......',
    '....KRRRLLLLRRRRK.......',
    '.....KKRRRRRRKK.........',
    '.......KKRRKK...........',
    '.......KDDRDK...........',
    '.......KDDDDK...........',
    '......KDD..DDK..........',
    '......KD....DK..........',
    '......KK....KK..........',
    '........................',
    '........................',
  ],
  // Frame 2: Wings Mid Beat
  [
    '..KK................KK..',
    '.KGK................KGK.',
    'KGKK...KKKKKKKK...KKGK..',
    'KGWK..KGGYYYYGGK..KWGK..',
    '.KWK.KGDDRRRRDDGK.KWK...',
    '..KKKDDRRYYYYRRDKKK.....',
    'KKKRDDRRWWWWYYRRDDKKK...',
    'KRLDDRRRDDDDDRRRDDRLK...',
    'KRLDDDRRLLLLRRDDDDLRK...',
    'KRLLDDRRRRRRRRDDRRLRK...',
    '.KRLDDDPPPPPPDDDLRLK....',
    '..KRLLDPPYYYPPDLLRK.....',
    '..KRRLLDPPPPDDLLRK......',
    '..KRRRLLDDDDLLLRRK......',
    '...KRRRRLLLLRRRRK.......',
    '....KKRRRRRRRRKK........',
    '......KKRRRRKK..........',
    '.......KDDRDK...........',
    '.......KDDDDK...........',
    '......KDD..DDK..........',
    '......KD....DK..........',
    '......KK....KK..........',
    '........................',
    '........................',
  ],
  // Frame 3: Wings Down Beat
  [
    '........................',
    '.......KKKKKKKK.........',
    '......KGGYYYYGGK........',
    '..KK.KGDDRRRRDDGK.KK....',
    '.KGKKDDRRYYYYRRDKKKGK...',
    'KGWWKRRDDRRWWWWYYKKWWGK.',
    'KRLDDRRRDDDDDRRRDDRLK...',
    'KRLLDDDRRLLLLRRDDDDLRK..',
    'KRLLLDDRRRRRRRRDDRRLLRK.',
    '.KRLLDDDPPPPPPDDDLLRK...',
    '..KRRLLDPPYYYPPDLLRRK...',
    '...KRRLDPPPPDDLLRK......',
    '....KRRLLDDDDLLRRK......',
    '.....KRRLLLLRRRK........',
    '......KKRRRRKK..........',
    '.......KDDRDK...........',
    '.......KDDDDK...........',
    '......KDD..DDK..........',
    '......KD....DK..........',
    '......KK....KK..........',
    '........................',
    '........................',
    '........................',
    '........................',
  ],
];

// 6. BOOMERANG SPRITE (16x16)
const boomerangMatrix: string[] = [
  '.......KK.......',
  '......KTGK......',
  '.....KTLTGK.....',
  '....KTLTLTGK....',
  '...KTLTLTLTGK...',
  '..KTLTLKKTLTGK..',
  '.KTLTKWWKTLTGK..',
  'KKTTKWWWWKTTKK..',
  '.KTLTKWWKTLTGK..',
  '..KTLTLKKTLTGK..',
  '...KTLTLTLTGK...',
  '....KTLTLTGK....',
  '.....KTLTGK.....',
  '......KTGK......',
  '.......KK.......',
  '................',
];

const boomerangPalette: Record<string, string> = {
  K: '#042f2e',
  T: '#0d9488',
  L: '#2dd4bf',
  G: '#99f6e4',
  W: '#ffffff',
};

// 7. ROLLING BOMB SPRITE (16x16)
const bombMatrix: string[] = [
  '........YYWW....',
  '.......YFFWW....',
  '......KKFF......',
  '....KKSSKK......',
  '..KKSSSSSSKK....',
  '.KSSSSSSSSSSK...',
  '.KSSWSSSSWSSK...',
  'KSSSWSWWSSWSK...',
  'KSSSSWWWWSSSK...',
  'KSSSSWSSWSSSK...',
  'KSSSSSSSSSSSK...',
  '.KSSSSSSSSSSK...',
  '.KSSSSSSSSSSK...',
  '..KKSSSSSSKK....',
  '....KKKKKK......',
  '................',
];

const bombPalette: Record<string, string> = {
  K: '#020617',
  S: '#1e293b',
  W: '#f8fafc',
  F: '#f97316',
  Y: '#fde047',
};

// Compile all sprites
export function initializeGameSprites(): GameSprites {
  const compileSet = (
    frames: string[][],
    palette: Record<string, string>,
    scale = 3
  ): SpriteSet => {
    return {
      frames: frames.map((m) => createPixelCanvas(m, palette, scale, false)),
      flashFrames: frames.map((m) => createPixelCanvas(m, palette, scale, true)),
    };
  };

  return {
    player: compileSet(playerWalkFrames, playerPalette, 2.5),
    playerDash: compileSet(playerWalkFrames, dashPalette, 2.5),
    crawler: compileSet(crawlerWalkFrames, crawlerPalette, 2.2),
    speeder: compileSet(speederFrames, speederPalette, 2.0),
    tank: compileSet(tankWalkFrames, tankPalette, 2.8),
    boss: compileSet(bossFrames, bossPalette, 4.0),
    boomerang: createPixelCanvas(boomerangMatrix, boomerangPalette, 2.2, false),
    bomb: createPixelCanvas(bombMatrix, bombPalette, 2.2, false),
  };
}
