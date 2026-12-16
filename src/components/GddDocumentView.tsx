import { useState } from 'react';
import { Play, BookOpen, Users, Layers, Sparkles, Volume2 } from 'lucide-react';
import { ASSETS } from '../game/levelData';
import { GDD_CREDITS, PARTICIPATING_STUDENTS } from '../data/gddStudents';

interface GddDocumentViewProps {
  onPlayGame: () => void;
  onReturnToTitle: () => void;
  canResumeGame: boolean;
}

interface StageBlueprint {
  stage: number;
  tabLabel: string;
  title: string;
  analysis: string;
}

const STAGE_BLUEPRINTS: StageBlueprint[] = [
  {
    stage: 1,
    tabLabel: 'المرحلة 1: جبال الدرع العربي',
    title: 'مسار المرحلة الأولى: بسام يتسلّق الجبل، يكسّر الهيماتيت، يراوغ ثعلب الرمال، ويلحم شق السد',
    analysis:
      'يبدأ بسام من معسكر العم خاثر، ثم يتسلّق المنصات الصخرية ويضرب بسيفه العربي عروق خام الهيماتيت في الجبل ليستخلص منها عنصر الحديد (Fe). بعدها يتقدّم نحو جحر ثعلب الرمال ويقفز فوقه بمهارة ليجمع بلورات الكروم (Cr)، ثم يفتح قدر الصهر المحمول ويدمج الحديد (Fe) مع الكروم (Cr) لإنتاج سبيكة الفولاذ المقاوم للصدأ، ويتجه بها إلى جدار السد المتصدع ليلحم الشق ويوقف تسرّب المياه.',
  },
  {
    stage: 2,
    tabLabel: 'المرحلة 2: الواحات الخضراء',
    title: 'مسار المرحلة الثانية: بسام يركب جواده العربي، يحمّل النحاس في الخرج، ويعيد الكهرباء للبوابات',
    analysis:
      'يركب بسام جواده العربي وينطلق سريعاً عبر الواحات الخضراء نحو عروق النحاس، حيث يجمع لفائف النحاس (Cu) الثقيلة ويضعها في الخرج الجلدي ليساعده الجواد على حملها. بعد ذلك يقفز بالجواد فوق قنوات المياه المتدفقة حتى يصل إلى محطة بوابات السد، ويوصل أسلاك النحاس ليعيد التيار الكهربائي وتشغيل بوابات التصريف.',
  },
  {
    stage: 3,
    tabLabel: 'المرحلة 3: كهوف الحرات',
    title: 'مسار المرحلة الثالثة: بسام يدخل كهوف البازلت، يستخرج الكربون النشط، وينقّي مياه السد',
    analysis:
      'يدخل بسام إلى كهوف الحرات البركانية المظلمة، ويضرب بسيفه صخور الفحم البركاني ليجمع الكربون النشط المسامي (C). ثم يقفز بحذر فوق تجاويف اللابة الصخرية حتى يخرج إلى حوض المياه العكرة، ويضع طبقات الكربون النشط كمرشّح طبيعي يمتص الطين والشوائب فتعود المياه صافية ونقية.',
  },
  {
    stage: 4,
    tabLabel: 'المرحلة 4: الهضاب والنفود',
    title: 'مسار المرحلة الرابعة: بسام يجمع رمال الكوارتز والنيون، ويشغّل أبراج الطاقة والإنذار الليلي',
    analysis:
      'يتسلق بسام كثبان رمال الكوارتز الذهبية ليجمع الرمل النقي ويستخلص منه عنصر السيليكون (Si) لصناعة شرائح الخلايا الشمسية. ثم يصعد نحو قمم الهضاب ويجمع كبسولات غاز النيون (Ne)، ويصل إلى أبراج المراقبة ليركّب ألواح الطاقة الشمسية ويضيء منارات النيون لحماية القرية ليلاً.',
  },
];

const ART_GALLERY_ITEMS = [
  {
    src: ASSETS.bassamPortrait,
    title: 'البطل بسام وقدر الصهر المحمول',
    desc: 'فتى سعودي (12 سنة) بالثوب والشماغ يحمل السيف العربي وقدر الصهر البرونزي على ظهره.',
  },
  {
    src: ASSETS.bassamAttack,
    title: 'بسام في وضعية ضربة السيف الناري',
    desc: 'وضعية تكسير الصخور وعروق خام الهيماتيت بضربة السيف المتوهجة بالشرر.',
  },
  {
    src: ASSETS.unclePortrait,
    title: 'الحكيم العم خاثر',
    desc: 'مرشد القرية وخبير المعادن الذي يوجّه بسام بالمعادلات الكيميائية الصحيحة.',
  },
  {
    src: ASSETS.itemsSheet,
    title: 'ترسانة الأدوات والخامات التسعة',
    desc: 'القدر، السيف، الخرج، خام الهيماتيت، بلورات الكروم (Cr)، الكربون (C)، السيليكون (Si)، النيون (Ne)، وفنجان القهوة.',
  },
  {
    src: ASSETS.foxArt,
    title: 'ثعلب الرمال حارس الكروم',
    desc: 'كائن بيئي سريع يحرس جحر بلورات الكروم الفضية في جبال الدرع العربي.',
  },
  {
    src: '/assets/aistudio/Gemini_Generated_Image_b14bp4b14bp4b14b_61bec47f.jpg',
    title: 'الضب الصحراوي في الحرات',
    desc: 'كائن بيئي في المراحل المتقدمة يعيش فوق الصخور البازلتية السوداء.',
  },
  {
    src: '/assets/aistudio/Gemini_Generated_Image_9aptnc9aptnc9apt_3c39ba41.jpg',
    title: 'الجواد العربي وخرج النحاس',
    desc: 'رفيق بسام في المرحلة الثانية لحمل لفائف النحاس الثقيلة عبر الأودية.',
  },
  {
    src: ASSETS.mountainBg,
    title: 'عالم المرحلة الأولى: جبال الدرع العربي',
    desc: 'تضاريس جرانيتية غنية بعروق خام الهيماتيت الحمراء وجحر ثعلب الرمال.',
  },
  {
    src: '/assets/aistudio/Gemini_Generated_Image_769qkr769qkr769q_a72923c4.jpg',
    title: 'عالم المرحلة الثانية: الواحات وأبراج الكهرباء',
    desc: 'بيئة الواحات الخضراء والقفز بالجواد العربي لتوصيل أسلاك النحاس للسد.',
  },
  {
    src: '/assets/aistudio/Gemini_Generated_Image_8xu5xa8xu5xa8xu5_467cdc96.jpg',
    title: 'عالم المرحلة الثالثة: كهوف الحرات البركانية',
    desc: 'تجاويف بازلتية غنية بالكربون النشط المسامي لتنقية مياه السد العكرة.',
  },
  {
    src: '/assets/aistudio/Gemini_Generated_Image_9tf46r9tf46r9tf4_128c44e2.jpg',
    title: 'عالم المرحلة الرابعة: الهضاب وأبراج النيون',
    desc: 'كثبان الكوارتز وأبراج الطاقة الشمسية ومنارات غاز النيون الليلية.',
  },
  {
    src: ASSETS.damHeroBg,
    title: 'سد الوادي العظيم والقرية التراثية',
    desc: 'المعلم الرئيس الذي تصدع بسبب صدأ الحديد الخام وتعمل المراحل الأربع على إنقاذه.',
  },
] as const;

interface BlueprintNode {
  step: string;
  x: number;
  y: number;
  accent: string;
  title: string;
  subtitle: string;
  icon: 'start' | 'hematite' | 'fox' | 'dam' | 'horse' | 'copper' | 'canal' | 'electric' | 'cave' | 'carbon' | 'lava' | 'filter' | 'dunes' | 'silicon' | 'neon' | 'tower';
}

function BlueprintGlyph({ icon, accent }: { icon: BlueprintNode['icon']; accent: string }) {
  switch (icon) {
    case 'start':
      return (
        <g stroke={accent} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-9 11 L7 -9" />
          <path d="M1 -10 L9 -10 L9 -2" />
          <path d="M-11 7 L-5 13" />
        </g>
      );
    case 'hematite':
      return (
        <g>
          <polygon points="0,-13 12,-4 9,11 -9,11 -12,-3" fill="#472328" stroke={accent} strokeWidth="2" />
          <path d="M-5 6 L0 -4 L6 3" stroke="#ff9d00" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'fox':
      return (
        <g>
          <polygon points="-11,-11 -5,-1 -12,2" fill="#e5a352" stroke={accent} strokeWidth="1.4" />
          <polygon points="11,-11 5,-1 12,2" fill="#e5a352" stroke={accent} strokeWidth="1.4" />
          <polygon points="0,12 -10,-2 0,-6 10,-2" fill="#f2be74" stroke={accent} strokeWidth="1.6" />
          <circle cx="-3.5" cy="0" r="1.4" fill="#0f0f13" />
          <circle cx="3.5" cy="0" r="1.4" fill="#0f0f13" />
        </g>
      );
    case 'dam':
      return (
        <g>
          <path d="M-11 -9 L11 -9 L11 3 Q0 13 -11 3 Z" fill="#183326" stroke={accent} strokeWidth="2.2" />
          <path d="M-5 0 L-1 4 L6 -4" stroke="#ffffff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'horse':
      return (
        <g stroke={accent} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-10 8 Q-8 -4 0 -8 L8 -10 L11 -4 L5 0 L7 9" />
          <path d="M-4 2 L-8 10" />
        </g>
      );
    case 'copper':
      return (
        <g stroke={accent} strokeWidth="2.2" fill="none">
          <circle cx="0" cy="0" r="10" />
          <circle cx="0" cy="0" r="5.5" />
          <circle cx="0" cy="0" r="1.8" fill={accent} />
        </g>
      );
    case 'canal':
      return (
        <g stroke={accent} strokeWidth="2.2" fill="none" strokeLinecap="round">
          <path d="M-12 5 Q-6 0 0 5 T12 5" />
          <path d="M-12 10 Q-6 5 0 10 T12 10" />
          <path d="M-7 -3 Q0 -12 7 -3" stroke="#ff9d00" strokeDasharray="3,2" />
        </g>
      );
    case 'electric':
      return (
        <polygon points="2,-13 -8,1 0,1 -2,13 8,-1 0,-1" fill={accent} />
      );
    case 'cave':
      return (
        <g>
          <path d="M-13 11 L-10 -6 L0 -12 L10 -6 L13 11 Z" fill="#2d2326" stroke={accent} strokeWidth="2" />
          <path d="M-5 11 L-5 1 Q0 -4 5 1 L5 11 Z" fill="#0f0f13" />
        </g>
      );
    case 'carbon':
      return (
        <g>
          <polygon points="0,-12 11,-6 11,6 0,12 -11,6 -11,-6" fill="#24242b" stroke={accent} strokeWidth="2" />
          <circle cx="-4" cy="-2" r="1.7" fill={accent} />
          <circle cx="4" cy="2" r="1.7" fill={accent} />
          <circle cx="1" cy="-5" r="1.4" fill="#f0f0f5" />
        </g>
      );
    case 'lava':
      return (
        <g stroke={accent} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-12 9 L-4 -4 L2 4 L7 -6 L12 9" />
          <path d="M-10 -8 Q0 -15 10 -8" stroke="#ff9d00" strokeDasharray="3,2" />
        </g>
      );
    case 'filter':
      return (
        <g>
          <path d="M0 -12 C7 -2 10 2 10 6 A10 10 0 1 1 -10 6 C-10 2 -7 -2 0 -12 Z" fill="#103642" stroke={accent} strokeWidth="2" />
          <path d="M-4 5 Q0 9 4 5" stroke="#ffffff" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'dunes':
      return (
        <g stroke={accent} strokeWidth="2.2" fill="none" strokeLinecap="round">
          <path d="M-13 8 Q-4 -7 5 6 T14 4" />
          <circle cx="7" cy="-8" r="2.2" fill="#00ffff" stroke="none" />
        </g>
      );
    case 'silicon':
      return (
        <g stroke={accent} strokeWidth="1.8" fill="#122638">
          <rect x="-10" y="-10" width="20" height="20" rx="3" />
          <line x1="0" y1="-10" x2="0" y2="10" />
          <line x1="-10" y1="0" x2="10" y2="0" />
        </g>
      );
    case 'neon':
      return (
        <g>
          <rect x="-5" y="-12" width="10" height="24" rx="5" fill="#102a36" stroke={accent} strokeWidth="2.2" />
          <line x1="0" y1="-7" x2="0" y2="7" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case 'tower':
      return (
        <g stroke={accent} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-7 12 L-4 -6 L4 -6 L7 12 Z" />
          <circle cx="0" cy="-10" r="3.5" fill={accent} />
          <path d="M-11 -10 L-6 -10 M6 -10 L11 -10" stroke="#ff9d00" />
        </g>
      );
  }
}

function StageBlueprintSvg({ stage }: { stage: number }) {
  const configs: Record<
    number,
    {
      bg: string;
      pathColor: string;
      terrainFill: string;
      terrainPath: string;
      curvePath: string;
      nodes: BlueprintNode[];
    }
  > = {
    1: {
      bg: '#111119',
      pathColor: '#ff9d00',
      terrainFill: 'rgba(184, 115, 51, 0.14)',
      terrainPath: 'M0 245 L140 218 L290 232 L460 198 L640 215 L790 235 L920 225 L920 275 L0 275 Z',
      curvePath: 'M 795 130 C 715 95, 650 95, 575 112 C 495 130, 425 75, 345 92 C 265 110, 200 135, 125 115',
      nodes: [
        {
          step: '1',
          x: 795,
          y: 130,
          accent: '#2ecc71',
          title: 'ينطلق بسام',
          subtitle: 'معسكر العم خاثر',
          icon: 'start',
        },
        {
          step: '2',
          x: 575,
          y: 112,
          accent: '#e74c3c',
          title: 'يكسّر الهيماتيت',
          subtitle: 'استخلاص الحديد (Fe)',
          icon: 'hematite',
        },
        {
          step: '3',
          x: 345,
          y: 92,
          accent: '#00ffff',
          title: 'يراوغ ثعلب الرمال',
          subtitle: 'جمع بلورات الكروم (Cr)',
          icon: 'fox',
        },
        {
          step: '4',
          x: 125,
          y: 115,
          accent: '#2ecc71',
          title: 'يصهر ويلحم السد',
          subtitle: 'فولاذ مقاوم للصدأ',
          icon: 'dam',
        },
      ],
    },
    2: {
      bg: '#0e1512',
      pathColor: '#2ecc71',
      terrainFill: 'rgba(46, 204, 113, 0.12)',
      terrainPath: 'M0 242 Q210 212 430 232 T920 228 L920 275 L0 275 Z',
      curvePath: 'M 795 125 C 715 90, 655 95, 575 115 C 495 135, 425 85, 345 102 C 265 120, 205 130, 125 112',
      nodes: [
        {
          step: '1',
          x: 795,
          y: 125,
          accent: '#ff9d00',
          title: 'يركب الجواد العربي',
          subtitle: 'الانطلاق في الواحة',
          icon: 'horse',
        },
        {
          step: '2',
          x: 575,
          y: 115,
          accent: '#b87333',
          title: 'يحمّل خرج النحاس',
          subtitle: 'نقل لفائف (Cu) الثقيلة',
          icon: 'copper',
        },
        {
          step: '3',
          x: 345,
          y: 102,
          accent: '#00ffff',
          title: 'يقفز فوق القنوات',
          subtitle: 'تجاوز عقبات المياه',
          icon: 'canal',
        },
        {
          step: '4',
          x: 125,
          y: 112,
          accent: '#2ecc71',
          title: 'يعيد الكهرباء للسد',
          subtitle: 'تشغيل بوابات التصريف',
          icon: 'electric',
        },
      ],
    },
    3: {
      bg: '#151014',
      pathColor: '#e74c3c',
      terrainFill: 'rgba(231, 76, 60, 0.12)',
      terrainPath: 'M0 245 L170 225 L340 242 L520 212 L720 236 L920 220 L920 275 L0 275 Z',
      curvePath: 'M 795 112 C 715 140, 655 142, 575 124 C 495 104, 425 135, 345 114 C 265 92, 200 120, 125 112',
      nodes: [
        {
          step: '1',
          x: 795,
          y: 112,
          accent: '#2ecc71',
          title: 'يدخل كهوف الحرّة',
          subtitle: 'استكشاف البازلت الأسود',
          icon: 'cave',
        },
        {
          step: '2',
          x: 575,
          y: 124,
          accent: '#ff9d00',
          title: 'يكسّر الفحم النشط',
          subtitle: 'جمع الكربون المسامي (C)',
          icon: 'carbon',
        },
        {
          step: '3',
          x: 345,
          y: 114,
          accent: '#e74c3c',
          title: 'يتجاوز تجاويف اللابة',
          subtitle: 'القفز بين الصخور',
          icon: 'lava',
        },
        {
          step: '4',
          x: 125,
          y: 112,
          accent: '#00ffff',
          title: 'ينقّي مياه السد',
          subtitle: 'الفلترة بالامتزاز السطحي',
          icon: 'filter',
        },
      ],
    },
    4: {
      bg: '#0c111f',
      pathColor: '#00ffff',
      terrainFill: 'rgba(0, 255, 255, 0.1)',
      terrainPath: 'M0 246 Q230 210 460 232 T920 216 L920 275 L0 275 Z',
      curvePath: 'M 795 132 C 715 115, 655 112, 575 116 C 495 120, 425 90, 345 102 C 265 114, 200 84, 125 96',
      nodes: [
        {
          step: '1',
          x: 795,
          y: 132,
          accent: '#ff9d00',
          title: 'يتسلق كثبان الكوارتز',
          subtitle: 'جمع الرمال النقية',
          icon: 'dunes',
        },
        {
          step: '2',
          x: 575,
          y: 116,
          accent: '#00ffff',
          title: 'يستخلص السيليكون',
          subtitle: 'صنع خلايا شمسية (Si)',
          icon: 'silicon',
        },
        {
          step: '3',
          x: 345,
          y: 102,
          accent: '#00ffff',
          title: 'يجمع غاز النيون',
          subtitle: 'كبسولات الإضاءة (Ne)',
          icon: 'neon',
        },
        {
          step: '4',
          x: 125,
          y: 96,
          accent: '#2ecc71',
          title: 'يضيء أبراج الإنذار',
          subtitle: 'حماية القرية ليلاً',
          icon: 'tower',
        },
      ],
    },
  };

  const cfg = configs[stage] ?? configs[1];

  return (
    <svg
      viewBox="0 0 920 275"
      className="h-auto w-full min-w-[660px]"
      aria-label={`مخطط مسار المرحلة ${stage}`}
    >
      <defs>
        <pattern id={`bp-grid-${stage}`} width="40" height="40" patternUnits="userSpaceOnUse">
          <path
            d="M 40 0 L 0 0 0 40"
            fill="none"
            stroke="rgba(255,255,255,0.035)"
            strokeWidth="1"
          />
        </pattern>
      </defs>

      {/* Clean Blueprint Canvas */}
      <rect width="920" height="275" rx="12" fill={cfg.bg} />
      <rect width="920" height="275" rx="12" fill={`url(#bp-grid-${stage})`} />

      {/* Continuous Biome Terrain Silhouette (No Empty Boxes) */}
      <path d={cfg.terrainPath} fill={cfg.terrainFill} />



      {/* Smooth Dashed Trajectory Path */}
      <path
        d={cfg.curvePath}
        fill="none"
        stroke={cfg.pathColor}
        strokeWidth="3.5"
        strokeDasharray="9,8"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Directional Arrow Chevrons Between Milestones */}
      {[685, 460, 235].map((ax, i) => {
        const ay = (cfg.nodes[i].y + cfg.nodes[i + 1].y) / 2 - 4;
        return (
          <path
            key={ax}
            d={`M ${ax + 6} ${ay - 6} L ${ax - 4} ${ay} L ${ax + 6} ${ay + 6}`}
            fill="none"
            stroke={cfg.pathColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      })}

      {/* Balanced Milestone Nodes */}
      {cfg.nodes.map((node) => (
        <g key={node.step}>
          {/* Soft Halo */}
          <circle cx={node.x} cy={node.y} r="36" fill={node.accent} opacity="0.12" />
          {/* Icon Medallion */}
          <circle
            cx={node.x}
            cy={node.y}
            r="28"
            fill="#171722"
            stroke={node.accent}
            strokeWidth="2.5"
          />
          <g transform={`translate(${node.x}, ${node.y})`}>
            <BlueprintGlyph icon={node.icon} accent={node.accent} />
          </g>

          {/* Step Number Badge */}
          <circle
            cx={node.x + 22}
            cy={node.y - 22}
            r="12"
            fill={node.accent}
            stroke="#0f0f13"
            strokeWidth="2"
          />
          <text
            x={node.x + 22}
            y={node.y - 18}
            fill="#0f0f13"
            fontFamily="Alan Sans, sans-serif"
            fontSize="12"
            fontWeight="700"
            textAnchor="middle"
          >
            {node.step}
          </text>

          {/* Clean Balanced Typography Below Node */}
          <text
            x={node.x}
            y={node.y + 52}
            fill="#f0f0f5"
            fontFamily="Alan Sans, sans-serif"
            fontSize="15"
            fontWeight="700"
            textAnchor="middle"
          >
            {node.title}
          </text>
          <text
            x={node.x}
            y={node.y + 74}
            fill={node.accent}
            fontFamily="Alan Sans, sans-serif"
            fontSize="12.5"
            fontWeight="600"
            textAnchor="middle"
          >
            {node.subtitle}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function GddDocumentView({
  onPlayGame,
  onReturnToTitle,
  canResumeGame,
}: GddDocumentViewProps) {
  const [activeStage, setActiveStage] = useState(1);
  const currentBp = STAGE_BLUEPRINTS.find((b) => b.stage === activeStage) ?? STAGE_BLUEPRINTS[0];

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 overflow-y-auto bg-[#0f0f13] text-[#f0f0f5] select-text"
    >
      {/* Top Sticky Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#b87333]/65 bg-[#0f0f13]/96 px-4 py-3 shadow-[0_6px_24px_rgba(0,0,0,0.8)] sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={onReturnToTitle}
            className="font-display whitespace-nowrap shrink-0 text-lg font-bold text-[#ff9d00] transition-colors hover:text-[#ffd27a]"
          >
            بسام وأسرار الحطام
          </button>

          {/* Clean Single-Line Section Links */}
          <nav className="hidden items-center gap-5 font-display text-sm text-[#f0f0f5]/85 lg:flex">
            <a href="#gdd-story" className="whitespace-nowrap transition-colors hover:text-[#ff9d00]">
              البطاقة والقصة
            </a>
            <a href="#gdd-worlds" className="whitespace-nowrap transition-colors hover:text-[#ff9d00]">
              العوالم الأربعة
            </a>
            <a href="#gdd-blueprints" className="whitespace-nowrap transition-colors hover:text-[#ff9d00]">
              مخططات المراحل
            </a>
            <a href="#gdd-gallery" className="whitespace-nowrap transition-colors hover:text-[#ff9d00]">
              الشخصيات والأصول
            </a>
            <a href="#gdd-students" className="whitespace-nowrap transition-colors hover:text-[#ff9d00]">
              الطلاب المشاركون
            </a>
          </nav>

          {/* Primary Play Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onPlayGame}
              className="font-display flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl border border-[#ffd47a] bg-gradient-to-l from-[#ff9d00] to-[#b87333] px-4 py-2 text-sm font-bold text-[#0f0f13] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
            >
              <Play className="h-4 w-4 shrink-0 fill-current" />
              <span>{canResumeGame ? 'العودة للعبة' : 'تجربة اللعبة الآن'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Cover Hero Banner */}
      <section className="relative border-b-2 border-[#b87333] bg-[#13131b]">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={ASSETS.damHeroBg}
            alt="غلاف لعبة بسام وأسرار الحطام"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f13] via-[#0f0f13]/75 to-[#0f0f13]/70" />
        </div>

        <div className="relative z-10 mx-auto max-w-5xl px-5 py-12 text-center sm:py-16">
          <p className="font-display text-sm font-semibold text-[#2ecc71]">
            وثيقة تصميم اللعبة الشاملة (Game Design Document — GDD)
          </p>
          <h1 className="font-display mt-2 text-balance text-3xl font-bold text-[#ff9d00] sm:text-5xl">
            بسام وأسرار الحطام
          </h1>
          <p className="font-display mt-2 text-xl text-[#f0f0f5] sm:text-2xl">
            مغامرة الجدول الدوري في ربوع السعودية
          </p>

          {/* Clear Credits Block */}
          <div className="mx-auto mt-6 max-w-2xl rounded-2xl border border-[#b87333]/80 bg-[#1a1a24]/95 px-6 py-4 shadow-[0_10px_30px_rgba(0,0,0,0.55)]">
            <div className="font-display text-lg font-bold text-[#ff9d00]">
              {GDD_CREDITS.designCredit} ({GDD_CREDITS.targetAudience})
            </div>
            <div className="font-display mt-1 text-base font-bold text-[#f0f0f5]">
              {GDD_CREDITS.coordinatorLabel}: {GDD_CREDITS.coordinatorName}
            </div>
            <div className="font-body mt-1.5 text-lg text-[#f0f0f5]/85">
              {GDD_CREDITS.school} · {GDD_CREDITS.competition}
            </div>
          </div>
        </div>
      </section>

      {/* Main Document Content */}
      <main className="mx-auto max-w-5xl space-y-12 px-5 py-10 sm:py-12">
        {/* 1. Project Identity Table & Story */}
        <section id="gdd-story">
          <div className="mb-5 flex items-center gap-2.5 border-b border-[#b87333]/40 pb-2.5">
            <BookOpen className="h-6 w-6 text-[#ff9d00]" />
            <h2 className="font-display text-2xl font-bold text-[#ff9d00]">
              1. البطاقة التعريفية والحبكة الدرامية
            </h2>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#b87333]/50 bg-[#1a1a24]">
            <table className="w-full border-collapse text-right">
              <tbody>
                <tr className="border-b border-[#2e2e3d]">
                  <th className="w-1/4 bg-[#b87333]/18 px-4 py-3 font-display text-sm font-bold text-[#ff9d00]">
                    اسم المشروع
                  </th>
                  <td className="px-4 py-3 font-body text-lg">
                    بسام وأسرار الحطام: مغامرة الجدول الدوري في ربوع السعودية
                  </td>
                  <th className="w-1/5 bg-[#b87333]/18 px-4 py-3 font-display text-sm font-bold text-[#ff9d00]">
                    التصميم
                  </th>
                  <td className="px-4 py-3 font-display text-sm font-bold text-[#2ecc71]">
                    <div>{GDD_CREDITS.designCredit}</div>
                    <div className="mt-1 space-y-0.5 text-xs font-normal text-[#f0f0f5]/90">
                      {PARTICIPATING_STUDENTS.map((name, i) => (
                        <div key={name}>{i + 1}- {name}</div>
                      ))}
                    </div>
                  </td>
                </tr>
                <tr className="border-b border-[#2e2e3d]">
                  <th className="bg-[#b87333]/18 px-4 py-3 font-display text-sm font-bold text-[#ff9d00]">
                    {GDD_CREDITS.coordinatorLabel}
                  </th>
                  <td className="px-4 py-3 font-display text-base font-bold">
                    {GDD_CREDITS.coordinatorName}
                  </td>
                  <th className="bg-[#b87333]/18 px-4 py-3 font-display text-sm font-bold text-[#ff9d00]">
                    الفئة المستهدفة
                  </th>
                  <td className="px-4 py-3 font-body text-lg">
                    {GDD_CREDITS.targetAudience}
                  </td>
                </tr>
                <tr className="border-b border-[#2e2e3d]">
                  <th className="bg-[#b87333]/18 px-4 py-3 font-display text-sm font-bold text-[#ff9d00]">
                    النوع والمنصة
                  </th>
                  <td className="px-4 py-3 font-body text-lg">
                    لعبة منصات ثنائية الأبعاد (2D Action-Platformer) — ويب وحاسب وأجهزة ذكية
                  </td>
                  <th className="bg-[#b87333]/18 px-4 py-3 font-display text-sm font-bold text-[#ff9d00]">
                    المسابقة
                  </th>
                  <td className="px-4 py-3 font-body text-lg">
                    {GDD_CREDITS.competition}
                  </td>
                </tr>
                <tr>
                  <th className="bg-[#b87333]/18 px-4 py-3 font-display text-sm font-bold text-[#ff9d00]">
                    الهوية الفنية
                  </th>
                  <td colSpan={3} className="px-4 py-3 font-body text-lg">
                    رسوم ثنائية الأبعاد بهوية سعودية تراثية
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-5 rounded-xl border border-[#b87333]/45 bg-[#1a1a24] p-5">
            <h3 className="font-display text-lg font-bold text-[#ff9d00]">
              القصة والدافع التعليمي
            </h3>
            <p className="font-body mt-2 text-xl leading-relaxed text-[#f0f0f5]/92">
              بعد سيولٍ قوية ضربت الوادي، تصدّع سد القرية العظيم وتآكلت دعاماته الحديدية القديمة بسبب الصدأ، وانقطعت الكهرباء عن بواباته وتعكّرت المياه بالطين. عندها ينادي الحكيم «العم خاثر» الفتى «بسام» ويشرح له أن الحديد وحده يصدأ أمام الماء، ثم يسلّمه «قدر الصهر المحمول» على ظهره ليبدأ رحلته. ينطلق بسام بسيفه العربي وجواده عبر أربعة عوالم سعودية: يتسلّق جبال الدرع العربي ليكسّر خام الهيماتيت ويستخلص منه الحديد (Fe) ويدمجه مع الكروم (Cr) لإنتاج الفولاذ المقاوم للصدأ، ثم ينقل النحاس (Cu) لإعادة الكهرباء، ويدخل كهوف الحرّات ليجلب الكربون (C) وينقّي المياه، وأخيراً يصعد الهضاب ليشغّل أبراج السيليكون (Si) والنيون (Ne) ويحمي القرية.
            </p>
          </div>
        </section>

        {/* 2. Four Worlds & Periodic Table Progression */}
        <section id="gdd-worlds">
          <div className="mb-5 flex items-center gap-2.5 border-b border-[#b87333]/40 pb-2.5">
            <Layers className="h-6 w-6 text-[#ff9d00]" />
            <h2 className="font-display text-2xl font-bold text-[#ff9d00]">
              2. العوالم الأربعة وتوزيع عناصر الجدول الدوري
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <article className="rounded-xl border border-[#b87333]/75 bg-[#1a1a24] p-5">
              <div className="font-display text-xs font-bold text-[#b87333]">
                المرحلة الأولى — متاحة للعب الآن في النموذج الأولي
              </div>
              <h3 className="font-display mt-1 text-xl font-bold text-[#ff9d00]">
                1. جبال الدرع العربي
              </h3>
              <p className="font-body mt-2 text-lg leading-relaxed text-[#f0f0f5]/90">
                يتسلّق بسام الجبال الجرانيتية ويضرب بسيفه عروق خام الهيماتيت لاستخلاص عنصر الحديد (<span dir="ltr" className="inline-block font-display text-base">Fe</span>)، ثم يراوغ ثعلب الرمال عند جحره ويجمع بلورات الكروم (<span dir="ltr" className="inline-block font-display text-base">Cr</span>)، ويدمجهما معاً داخل قدر الصهر ليلحم شق السد بسبيكة قوية لا تصدأ.
              </p>
              <div dir="rtl" className="mt-3 rounded-lg border border-[#b87333]/50 bg-[#0f0f13] px-3 py-2 text-center font-display text-sm font-bold text-[#ff9d00]">
                الحديد (<span dir="ltr" className="inline-block">Fe</span>) + الكروم (<span dir="ltr" className="inline-block">Cr</span>) ← سبيكة الفولاذ المقاوم للصدأ
              </div>
              <p className="font-display mt-2.5 text-xs text-[#2ecc71]">
                الهدف العلمي: التمييز بين خام الهيماتيت وعنصر الحديد، وفهم كيف يمنع الكروم الصدأ
              </p>
            </article>

            <article className="rounded-xl border border-[#2ecc71]/55 bg-[#1a1a24] p-5">
              <div className="font-display text-xs font-bold text-[#2ecc71]">
                المرحلة الثانية — الخيالة والتوصيل الكهربائي
              </div>
              <h3 className="font-display mt-1 text-xl font-bold text-[#ff9d00]">
                2. الواحات الخضراء
              </h3>
              <p className="font-body mt-2 text-lg leading-relaxed text-[#f0f0f5]/90">
                يركب بسام جواده العربي ويتنقل بين النخيل وقنوات المياه ليجمع لفائف النحاس (<span dir="ltr" className="inline-block font-display text-base">Cu</span>) ويحملها في الخرج الجلدي بسبب وزنها الثقيل، ثم يقفز بالجواد فوق القنوات ليصل إلى السد ويعيد الكهرباء لبوابات التصريف.
              </p>
              <div dir="rtl" className="mt-3 rounded-lg border border-[#2ecc71]/45 bg-[#0f0f13] px-3 py-2 text-center font-display text-sm font-bold text-[#2ecc71]">
                عنصر النحاس (<span dir="ltr" className="inline-block">Cu</span>) · العدد الذري 29 · موصل كهربائي فائق
              </div>
              <p className="font-display mt-2.5 text-xs text-[#2ecc71]">
                الهدف العلمي: التعرّف على كثافة النحاس وقدرته العالية على توصيل الكهرباء
              </p>
            </article>

            <article className="rounded-xl border border-[#e74c3c]/55 bg-[#1a1a24] p-5">
              <div className="font-display text-xs font-bold text-[#e74c3c]">
                المرحلة الثالثة — الاستكشاف والتنقية
              </div>
              <h3 className="font-display mt-1 text-xl font-bold text-[#ff9d00]">
                3. الحرات البركانية
              </h3>
              <p className="font-body mt-2 text-lg leading-relaxed text-[#f0f0f5]/90">
                يدخل بسام كهوف الصخور البركانية السوداء، ويكسّر الفحم البركاني ليجمع الكربون النشط المسامي (<span dir="ltr" className="inline-block font-display text-base">C</span>)، ثم يتجاوز تجاويف اللابة ليصل إلى حوض المياه العكرة وينقّيها من الطين والشوائب.
              </p>
              <div dir="rtl" className="mt-3 rounded-lg border border-[#e74c3c]/45 bg-[#0f0f13] px-3 py-2 text-center font-display text-sm font-bold text-[#ff9d00]">
                الكربون النشط (<span dir="ltr" className="inline-block">C</span>) · الامتزاز السطحي لتصفية المياه
              </div>
              <p className="font-display mt-2.5 text-xs text-[#ff9d00]">
                الهدف العلمي: اكتشاف كيف تلتقط مسامات الكربون النشط الشوائب وتنقّي الماء
              </p>
            </article>

            <article className="rounded-xl border border-[#00ffff]/55 bg-[#1a1a24] p-5">
              <div className="font-display text-xs font-bold text-[#00ffff]">
                المرحلة الرابعة — الطاقة المتجددة والإنذار
              </div>
              <h3 className="font-display mt-1 text-xl font-bold text-[#ff9d00]">
                4. الهضاب والنفود
              </h3>
              <p className="font-body mt-2 text-lg leading-relaxed text-[#f0f0f5]/90">
                يصعد بسام كثبان الكوارتز ليستخلص السيليكون (<span dir="ltr" className="inline-block font-display text-base">Si</span>) ويصنع منه خلايا شمسية، ثم يجمع كبسولات غاز النيون (<span dir="ltr" className="inline-block font-display text-base">Ne</span>) ويصعد إلى أبراج المراقبة ليضيء منارات الإنذار الليلي فوق القرية.
              </p>
              <div dir="rtl" className="mt-3 rounded-lg border border-[#00ffff]/45 bg-[#0f0f13] px-3 py-2 text-center font-display text-sm font-bold text-[#00ffff]">
                السيليكون (<span dir="ltr" className="inline-block">Si</span>) للخلايا الشمسية + النيون (<span dir="ltr" className="inline-block">Ne</span>) لأبراج الإنذار
              </div>
              <p className="font-display mt-2.5 text-xs text-[#00ffff]">
                الهدف العلمي: توظيف السيليكون في الطاقة الشمسية وغاز النيون النبيل في الإضاءة
              </p>
            </article>
          </div>
        </section>

        {/* 3. Level Design Blueprints */}
        <section id="gdd-blueprints">
          <div className="mb-5 flex items-center gap-2.5 border-b border-[#b87333]/40 pb-2.5">
            <Sparkles className="h-6 w-6 text-[#ff9d00]" />
            <h2 className="font-display text-2xl font-bold text-[#ff9d00]">
              3. الهندسة التخطيطية لمسار المراحل (Level Blueprints)
            </h2>
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
            {STAGE_BLUEPRINTS.map((bp) => (
              <button
                key={bp.stage}
                type="button"
                onClick={() => setActiveStage(bp.stage)}
                className={`font-display rounded-xl border px-3.5 py-2 text-sm font-bold transition-colors ${
                  activeStage === bp.stage
                    ? 'border-[#ffd47a] bg-gradient-to-l from-[#ff9d00] to-[#b87333] text-[#0f0f13]'
                    : 'border-[#b87333]/50 bg-[#1a1a24] text-[#f0f0f5]/85 hover:border-[#ff9d00]'
                }`}
              >
                {bp.tabLabel}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-[#b87333]/70 bg-[#1a1a24] p-5">
            <h3 className="font-display text-lg font-bold text-[#ff9d00]">
              {currentBp.title}
            </h3>
            <div className="mt-4 overflow-x-auto rounded-xl border border-[#2d2d3d] bg-[#0f0f13] p-3">
              <StageBlueprintSvg stage={currentBp.stage} />
            </div>
            <p className="font-body mt-4 text-lg leading-relaxed text-[#f0f0f5]/90">
              <strong className="font-display text-sm text-[#ff9d00]">كيف تسير خطوات بسام في هذه المرحلة: </strong>
              {currentBp.analysis}
            </p>
          </div>
        </section>

        {/* 4. Core Mechanics: Portable Smelter & Saudi Coffee Cup Energy */}
        <section>
          <div className="mb-5 border-b border-[#b87333]/40 pb-2.5">
            <h2 className="font-display text-2xl font-bold text-[#ff9d00]">
              4. الميكانيكا التفاعلية ونظام الطاقة التراثي
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#b87333]/60 bg-[#1a1a24] p-5">
              <h3 className="font-display text-lg font-bold text-[#ff9d00]">
                قدر الصهر المحمول (التفاعلات الكيميائية)
              </h3>
              <ul className="font-body mt-3 space-y-2 text-lg leading-relaxed text-[#f0f0f5]/90">
                <li>
                  <strong className="font-display text-sm text-[#2ecc71]">
                    الحديد (<span dir="ltr" className="inline-block">Fe</span>) + الكروم (<span dir="ltr" className="inline-block">Cr</span>) ← الفولاذ المقاوم للصدأ:
                  </strong>{' '}
                  يستخلص بسام الحديد من خام الهيماتيت ويدمجه مع الكروم ليكوّن سبيكة مقاومة للصدأ تلحم شق السد.
                </li>
                <li>
                  <strong className="font-display text-sm text-[#ff9d00]">
                    النحاس (<span dir="ltr" className="inline-block">Cu</span>):
                  </strong>{' '}
                  يصوغ منه أسلاكاً عالية التوصيل الكهربائي لإعادة تشغيل بوابات السد.
                </li>
                <li>
                  <strong className="font-display text-sm text-[#00ffff]">
                    الكربون النشط (<span dir="ltr" className="inline-block">C</span>):
                  </strong>{' '}
                  ينقّي المياه العكرة عبر مسامات الكربون التي تمتص الطين والشوائب.
                </li>
                <li>
                  <strong className="font-display text-sm text-[#00ffff]">
                    السيليكون (<span dir="ltr" className="inline-block">Si</span>) + النيون (<span dir="ltr" className="inline-block">Ne</span>):
                  </strong>{' '}
                  يشغّل الخلايا الشمسية ويضيء منارات الإنذار الليلي فوق الهضاب.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-[#b87333]/60 bg-[#1a1a24] p-5">
              <h3 className="font-display text-lg font-bold text-[#ff9d00]">
                عداد الطاقة: فنجان القهوة السعودية بنقش السدو
              </h3>
              <p className="font-body mt-3 text-lg leading-relaxed text-[#f0f0f5]/90">
                يعبّر فنجان القهوة السعودية المزخرف بنقش السدو التراثي عن نشاط وحيوية بسام طوال المغامرة:
              </p>
              <ul className="font-body mt-3 space-y-1.5 text-lg text-[#f0f0f5]/90">
                <li>• يبدأ بسام المرحلة بطاقة كاملة بنسبة <strong className="font-display tabular-nums text-[#ff9d00]">100%</strong>.</li>
                <li>• تنقص الطاقة بمقدار <strong className="font-display tabular-nums text-[#e74c3c]">-25%</strong> عند الاصطدام بثعلب الرمال.</li>
                <li>• تزداد الطاقة بمقدار <strong className="font-display tabular-nums text-[#2ecc71]">+30%</strong> عند التقاط فناجيل القهوة السعودية المنتشرة في الجبل.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 5. Characters, Creatures & Art Assets Gallery */}
        <section id="gdd-gallery">
          <div className="mb-5 border-b border-[#b87333]/40 pb-2.5">
            <h2 className="font-display text-2xl font-bold text-[#ff9d00]">
              5. دليل الشخصيات، الكائنات، والأصول الفنية
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ART_GALLERY_ITEMS.map((item) => (
              <figure
                key={item.title}
                className="flex flex-col overflow-hidden rounded-xl border border-[#b87333]/45 bg-[#1a1a24]"
              >
                <div className="flex h-48 w-full items-center justify-center bg-[#0b0b10] p-2.5">
                  <img
                    src={item.src}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="max-h-full max-w-full rounded object-contain"
                  />
                </div>
                <figcaption className="border-t border-[#2a2a38] p-3.5 text-center">
                  <h3 className="font-display text-base font-bold text-[#ff9d00]">
                    {item.title}
                  </h3>
                  <p className="font-body mt-1 text-base leading-snug text-[#f0f0f5]/85">
                    {item.desc}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* 6. Dialogue Script & Audio Preview */}
        <section>
          <div className="mb-5 flex items-center gap-2.5 border-b border-[#b87333]/40 pb-2.5">
            <Volume2 className="h-6 w-6 text-[#ff9d00]" />
            <h2 className="font-display text-2xl font-bold text-[#ff9d00]">
              6. السيناريو الحواري المعتمد والتسجيل الصوتي
            </h2>
          </div>

          <div className="mb-4 rounded-xl border border-[#b87333]/60 bg-[#1a1a24] p-4">
            <div className="font-display text-sm font-bold text-[#ff9d00]">
              التسجيل الصوتي لمقدمة القصة والحوار
            </div>
            <audio controls className="mt-2.5 w-full">
              <source src={ASSETS.narrationAudio} type="audio/mpeg" />
              متصفحك لا يدعم تشغيل الصوت.
            </audio>
          </div>

          <div className="space-y-2.5 rounded-xl border border-[#b87333]/45 bg-[#1a1a24] p-5 font-body text-xl leading-relaxed text-[#f0f0f5]/92">
            <p>
              <strong className="font-display text-sm text-[#ff9d00]">الراوي: </strong>
              في قلب ربوعنا السعودية الشامخة، تصدع سد الوادي العظيم بفعل السيول الجارفة، وتآكلت دعاماته الحديدية القديمة، لتبدأ رحلة البطل بسام في استكشاف أسرار الجدول الدوري لإنقاذ قريته التراثية.
            </p>
            <p>
              <strong className="font-display text-sm text-[#ff9d00]">العم خاثر: </strong>
              يا بسام، الحديد وحده يصدأ ويضعف أمام المياه! خذ قدر الصهر هذا على كتفك، وانطلق إلى جبال الدرع العربي لتجمع خام الهيماتيت وتستخلص منه الحديد وتمزجه بالكروم، فتصنع سبيكة الفولاذ الصلبة لإغلاق شق السد. وبعدها ستحتاج إلى النحاس لإعادة الكهرباء لبواباتنا، والكربون النقي لتصفية المياه العكرة.
            </p>
            <p>
              <strong className="font-display text-sm text-[#2ecc71]">بسام: </strong>
              أبشر يا عم خاثر! سأستخدم سيفي لكسر الصخور وجمع الخامات، وأسخر جوادي العربي لنقل لفائف النحاس، ثم أصعد إلى كهوف الحرات البركانية وقمم الهضاب لأجمع السيليكون وغاز النيون وأشغل أبراج الطاقة والإنذار.
            </p>
          </div>
        </section>

        {/* 7. Participating Students List (Direct, Fixed, Easy to Edit in Code) */}
        <section id="gdd-students">
          <div className="mb-5 flex items-center gap-2.5 border-b border-[#b87333]/40 pb-2.5">
            <Users className="h-6 w-6 text-[#ff9d00]" />
            <h2 className="font-display text-2xl font-bold text-[#ff9d00]">
              7. أسماء الطلاب المشاركين
            </h2>
          </div>

          <div className="rounded-2xl border-2 border-[#b87333]/75 bg-[#1a1a24] p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#b87333]/30 pb-3">
              <p className="font-display text-base font-bold text-[#ff9d00]">
                فريق العمل — {GDD_CREDITS.designCredit} ({GDD_CREDITS.targetAudience})
              </p>
              <p className="font-display text-sm font-semibold text-[#f0f0f5]/90">
                {GDD_CREDITS.coordinatorLabel}: {GDD_CREDITS.coordinatorName}
              </p>
            </div>

            <ol className="mt-4 list-none space-y-2.5 pr-1 font-display text-xl font-semibold text-[#f0f0f5]">
              {PARTICIPATING_STUDENTS.map((studentName, idx) => (
                <li
                  key={`${idx}-${studentName}`}
                  className="tabular-nums border-b border-[#b87333]/20 pb-2 last:border-b-0 last:pb-0"
                >
                  {idx + 1}- {studentName}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Bottom Play CTA */}
        <section className="flex flex-wrap items-center justify-center gap-3 border-t border-[#b87333]/30 pt-8">
          <button
            type="button"
            onClick={onPlayGame}
            className="font-display flex min-h-[50px] items-center gap-2 rounded-xl border-2 border-[#ffd47a] bg-gradient-to-l from-[#ff9d00] to-[#b87333] px-7 py-2.5 text-lg font-bold text-[#0f0f13] transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>{canResumeGame ? 'العودة إلى المرحلة الأولى' : 'الانتقال لتجربة المرحلة الأولى'}</span>
          </button>
        </section>
      </main>

      {/* Clean Document Footer */}
      <footer className="border-t border-[#b87333]/40 bg-[#0b0b10] px-5 py-6 text-center">
        <p className="font-display text-sm font-bold text-[#ff9d00]">
          بسام وأسرار الحطام — {GDD_CREDITS.designCredit} | {GDD_CREDITS.coordinatorLabel}: {GDD_CREDITS.coordinatorName}
        </p>
        <p className="font-body mt-1 text-base text-[#f0f0f5]/75">
          {GDD_CREDITS.school} · {GDD_CREDITS.competition}
        </p>
      </footer>
    </div>
  );
}
