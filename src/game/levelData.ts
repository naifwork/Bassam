import type {
  ChromiumCluster,
  CoffeeCupItem,
  DamWall,
  DialogueLine,
  HematiteVein,
  NpcUncle,
  Platform,
  SandFox,
} from './types';

export const WORLD_WIDTH = 3420;
export const WORLD_HEIGHT = 760;

export const ASSETS = {
  damHeroBg: '/assets/aistudio/Gemini_Generated_Image_1w50ko1w50ko1w50__1__2e45f3f5.jpg',
  mountainBg: '/assets/aistudio/Gemini_Generated_Image_vfo5qpvfo5qpvfo5_12cda454.jpg',
  bassamPortrait: '/assets/aistudio/Gemini_Generated_Image_hs80ymhs80ymhs80_cc546521.jpg',
  bassamAttack: '/assets/aistudio/Gemini_Generated_Image_uwe9k7uwe9k7uwe9_21669599.jpg',
  unclePortrait: '/assets/aistudio/Gemini_Generated_Image_vnbx7zvnbx7zvnbx_60127eb8.jpg',
  foxArt: '/assets/aistudio/Gemini_Generated_Image_r7meh4r7meh4r7me_8f748604.jpg',
  itemsSheet: '/assets/aistudio/Gemini_Generated_Image_2d508l2d508l2d50_3ef296c0.jpg',
  narrationAudio: '/assets/aistudio/ElevenLabs_2026-11-07T18_11_10_Noorah_pvc_s50_v3_19d42397.mp3',
} as const;

export const INTRO_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'uncle',
    name: 'العم خاثر',
    title: 'حكيم القرية وخبير المعادن',
    text: 'يا بسام! السيول الجارفة صدّعت سد الوادي العظيم وتآكلت دعاماته القديمة. تذكّر جيداً: الحديد وحده (Fe) يصدأ ويضعف أمام المياه!',
    portrait: ASSETS.unclePortrait,
  },
  {
    speaker: 'uncle',
    name: 'العم خاثر',
    title: 'حكيم القرية وخبير المعادن',
    text: 'انطلق عبر جبال الدرع العربي، واستخدم سيفك لتكسير عروق خام الهيماتيت (Fe)، ثم راوغ ثعلب الرمال عند جحره لتجمع بلورات الكروم (Cr)، واصهرهما معاً في قدر الصهر لصناعة سبيكة الفولاذ المقاوم للصدأ!',
    portrait: ASSETS.unclePortrait,
  },
  {
    speaker: 'bassam',
    name: 'بسام',
    title: 'بطل الجدول الدوري',
    text: 'أبشر يا عم خاثر! سأجمع الهيماتيت والكروم، وأصهر سبيكة الفولاذ المقاوم للصدأ في قدري المحمول لأغلق شق السد وأنقذ قريتنا!',
    portrait: ASSETS.bassamPortrait,
  },
];

export const UNCLE_HINT_DIALOGUE = (
  hasFe: boolean,
  hasCr: boolean,
  hasSteel: boolean
): DialogueLine[] => {
  if (hasSteel) {
    return [
      {
        speaker: 'uncle',
        name: 'العم خاثر',
        title: 'حكيم القرية وخبير المعادن',
        text: 'أحسنت يا بسام! سبيكة الفولاذ المقاوم للصدأ (Fe + Cr) جاهزة معك. تقدّم نحو جدار السد المتصدع في نهاية الجبل والحم الشق فوراً!',
        portrait: ASSETS.unclePortrait,
      },
    ];
  }
  if (hasFe && hasCr) {
    return [
      {
        speaker: 'uncle',
        name: 'العم خاثر',
        title: 'حكيم القرية وخبير المعادن',
        text: 'ممتاز! جمعت الهيماتيت (Fe) والكروم (Cr). افتح «قدر الصهر المحمول» من الأعلى أو بالضغط على (E) لتدمجهما وتنتج الفولاذ المقاوم للصدأ!',
        portrait: ASSETS.unclePortrait,
      },
    ];
  }
  return [
    {
      speaker: 'uncle',
      name: 'العم خاثر',
      title: 'حكيم القرية وخبير المعادن',
      text: !hasFe
        ? 'كسّر عروق الهيماتيت الحمراء (Fe) بضربة السيف على المنصات الصخرية، ثم تابع طريقك نحو جحر ثعلب الرمال لجمع الكروم (Cr).'
        : 'أحسنت في جمع الهيماتيت (Fe)! واصل التقدم شرقاً بحذر نحو جحر ثعلب الرمال واقفز فوقه لتجمع بلورات الكروم (Cr).',
      portrait: ASSETS.unclePortrait,
    },
  ];
};

export function createStage1Level() {
  const platforms: Platform[] = [
    // Zone 1: Starting Plateau (Uncle Khather's Camp)
    { id: 'p_start', x: 0, y: 580, w: 540, h: 200, kind: 'ground', hasPalms: true },
    // Gentle ascending step + First Hematite Vein ledge
    { id: 'p_step1', x: 520, y: 505, w: 190, h: 275, kind: 'step' },
    { id: 'p_fe1', x: 700, y: 430, w: 290, h: 350, kind: 'ground' },

    // Zone 2: Canyon Stepping Ledges & High Coffee Cup Reward
    { id: 'p_gap1', x: 1090, y: 470, w: 190, h: 36, kind: 'ledge' },
    { id: 'p_high_coffee', x: 1185, y: 365, w: 175, h: 32, kind: 'ledge' },
    { id: 'p_mid_plateau', x: 1350, y: 520, w: 460, h: 260, kind: 'ground', hasPalms: true },
    { id: 'p_fe2_ledge', x: 1470, y: 410, w: 210, h: 32, kind: 'ledge' },

    // Zone 3: Ascending to the Sand Fox's Chromium Burrow
    { id: 'p_step2', x: 1890, y: 455, w: 165, h: 34, kind: 'ledge' },
    {
      id: 'p_burrow',
      x: 2080,
      y: 395,
      w: 580,
      h: 385,
      kind: 'ground',
      isBurrowBase: true,
    },
    // Elevated safe rock above the fox for acrobatic dodging!
    { id: 'p_burrow_dodge', x: 2260, y: 285, w: 190, h: 30, kind: 'ledge' },

    // Zone 4: Approach & Great Valley Dam Deck
    { id: 'p_bridge', x: 2740, y: 465, w: 185, h: 34, kind: 'ledge' },
    { id: 'p_dam_deck', x: 2950, y: 510, w: 470, h: 270, kind: 'dam_deck', hasPalms: true },
  ];

  // 3 Hematite Ore Veins (Fe) to break with Bassam's Arabic sword
  const hematiteVeins: HematiteVein[] = [
    { id: 'fe_1', x: 820, y: 356, w: 68, h: 74, hp: 2, maxHp: 2, collected: false, hitFlash: 0, shakeTimer: 0 },
    { id: 'fe_2', x: 1545, y: 336, w: 68, h: 74, hp: 2, maxHp: 2, collected: false, hitFlash: 0, shakeTimer: 0 },
    { id: 'fe_3', x: 1715, y: 446, w: 68, h: 74, hp: 2, maxHp: 2, collected: false, hitFlash: 0, shakeTimer: 0 },
  ];

  // 3 Chromium Crystal Clusters (Cr) inside & around the Sand Fox Burrow
  const chromiumClusters: ChromiumCluster[] = [
    { id: 'cr_1', x: 2210, y: 368, r: 24, collected: false, pulsePhase: 0.4 },
    { id: 'cr_2', x: 2445, y: 365, r: 26, collected: false, pulsePhase: 1.7 },
    { id: 'cr_3', x: 2565, y: 368, r: 24, collected: false, pulsePhase: 2.9 },
  ];

  // 2 Saudi Coffee Cups (+30% Energy each)
  const coffeeCups: CoffeeCupItem[] = [
    { id: 'coffee_1', x: 1270, y: 325, r: 20, collected: false, bobPhase: 0 },
    { id: 'coffee_2', x: 2830, y: 422, r: 20, collected: false, bobPhase: 1.6 },
  ];

  // 2 Sand Foxes: one agile scout on mid-plateau, one fierce Guardian at the Chromium Burrow
  const sandFoxes: SandFox[] = [
    {
      id: 'fox_1',
      x: 1520,
      y: 520 - 44,
      w: 66,
      h: 44,
      vx: 95,
      minX: 1380,
      maxX: 1680,
      facing: 1,
      aiState: 'PATROL',
      stateTimer: 0,
      animTime: 0,
      hitFlash: 0,
      isBurrowGuardian: false,
    },
    {
      id: 'fox_2',
      x: 2330,
      y: 395 - 48,
      w: 72,
      h: 48,
      vx: -115,
      minX: 2110,
      maxX: 2580,
      facing: -1,
      aiState: 'PATROL',
      stateTimer: 0,
      animTime: 1.2,
      hitFlash: 0,
      isBurrowGuardian: true,
    },
  ];

  const uncle: NpcUncle = {
    x: 105,
    y: 580 - 92,
    w: 58,
    h: 92,
  };

  const dam: DamWall = {
    x: 3230,
    y: 170,
    w: 190,
    h: 340,
    crackY: 365,
    repaired: false,
    weldProgress: 0,
  };

  return {
    platforms,
    hematiteVeins,
    chromiumClusters,
    coffeeCups,
    sandFoxes,
    uncle,
    dam,
  };
}
