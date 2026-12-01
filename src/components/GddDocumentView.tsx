import { useState } from 'react';
import { Play, Printer, BookOpen, Users, Layers, Sparkles, Volume2 } from 'lucide-react';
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
    title: 'مسار المرحلة الأولى: التسلق الصخري، مراوغة ثعلب الرمال، ولحام شق السد',
    analysis:
      'يعتمد التصميم على التدرج الرأسي لتعليم الطالب آليات القفز والضرب بالسيف العربي لتكسير عروق الهيماتيت (Fe)، ثم مراوغة ثعلب الرمال عند جحر بلورات الكروم (Cr)، وتطبيق التفاعل الكيميائي داخل قدر الصهر لإنتاج الفولاذ المقاوم للصدأ ولحام جدار السد المتصدع.',
  },
  {
    stage: 2,
    tabLabel: 'المرحلة 2: الواحات الخضراء',
    title: 'مسار المرحلة الثانية: امتطاء الجواد العربي، تحميل خرج النحاس، وتوصيل البوابات',
    analysis:
      'يركز التصميم على السرعة الأفقية والقفز الطويل بالجواد العربي فوق قنوات الواحة، مع محاكاة الكثافة العالية والوزن الثقيل لمعدن النحاس (Cu) داخل الخرج الجلدي حتى توصيل التيار الكهربائي لبوابات السد.',
  },
  {
    stage: 3,
    tabLabel: 'المرحلة 3: كهوف الحرات',
    title: 'مسار المرحلة الثالثة: استكشاف كهوف اللابة البازلتية وتنقية المياه بالكربون النشط',
    analysis:
      'ينزل بسام إلى كهوف الحرات البركانية لاستخراج الفحم النشط المسامي (C) وتفادي العقبات الصخرية، ثم توظيف خاصية الامتزاز السطحي للكربون كمرشح طبيعي لتنقية مياه السد العكرة.',
  },
  {
    stage: 4,
    tabLabel: 'المرحلة 4: الهضاب والنفود',
    title: 'مسار المرحلة الرابعة: كثبان الكوارتز، صهر السيليكون، وإضاءة أبراج النيون',
    analysis:
      'يستخلص بسام شبه الموصل السيليكون (Si) من رمال الكوارتز لتشغيل الخلايا الشمسية، ويجمع كبسولات غاز النيون النبيل (Ne) لإضاءة أبراج الإنذار الليلي فوق الهضاب.',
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
    desc: 'وضعية تكسير الصخور وعروق الهيماتيت بضربة السيف المتوهجة بالشرر.',
  },
  {
    src: ASSETS.unclePortrait,
    title: 'الحكيم العم خاثر',
    desc: 'مرشد القرية وخبير المعادن الذي يوجّه بسام بالمعادلات الكيميائية الصحيحة.',
  },
  {
    src: ASSETS.itemsSheet,
    title: 'ترسانة الأدوات والخامات التسعة',
    desc: 'القدر، السيف، الخرج، الهيماتيت (Fe)، الكروم (Cr)، الكربون (C)، السيليكون (Si)، النيون (Ne)، وفنجان القهوة.',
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
    desc: 'تضاريس جرانيتية غنية بعروق الهيماتيت الحمراء وجحر ثعلب الرمال.',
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

function StageBlueprintSvg({ stage }: { stage: number }) {
  if (stage === 1) {
    return (
      <svg viewBox="0 0 920 290" className="w-full min-w-[680px] h-auto" aria-label="مخطط المرحلة الأولى">
        <rect width="920" height="290" rx="10" fill="#111118" className="print-svg-bg" />
        <path
          d="M 130 200 Q 230 125 335 162 T 545 108 Q 670 85 775 150"
          fill="none"
          stroke="#ff9d00"
          strokeWidth="4"
          strokeDasharray="10,8"
        />
        <rect x="55" y="210" width="150" height="34" rx="8" fill="#3a2618" stroke="#b87333" strokeWidth="2" />
        <circle cx="130" cy="192" r="13" fill="#2ecc71" stroke="#fff" strokeWidth="2.5" />
        <rect x="45" y="252" width="170" height="28" rx="6" fill="#1a1a24" stroke="#2ecc71" strokeWidth="1.5" />
        <text x="130" y="271" fill="#f0f0f5" fontFamily="Reem Kufi, sans-serif" fontSize="13" textAnchor="middle">
          1. بداية المرحلة (بسام)
        </text>

        <rect x="260" y="172" width="155" height="34" rx="8" fill="#3a2618" stroke="#b87333" strokeWidth="2" />
        <polygon points="337,136 320,168 354,168" fill="#e74c3c" stroke="#fff" strokeWidth="2" />
        <rect x="242" y="92" width="190" height="30" rx="6" fill="#1a1a24" stroke="#e74c3c" strokeWidth="1.5" />
        <text x="337" y="112" fill="#ff9d00" fontFamily="Reem Kufi, sans-serif" fontSize="13" textAnchor="middle">
          2. تكسير الهيماتيت (Fe)
        </text>

        <rect x="465" y="120" width="160" height="34" rx="8" fill="#3a2618" stroke="#b87333" strokeWidth="2" />
        <circle cx="545" cy="100" r="13" fill="#e67e22" stroke="#fff" strokeWidth="2.5" />
        <rect x="438" y="42" width="214" height="30" rx="6" fill="#1a1a24" stroke="#00ffff" strokeWidth="1.5" />
        <text x="545" y="62" fill="#00ffff" fontFamily="Reem Kufi, sans-serif" fontSize="13" textAnchor="middle">
          3. ثعلب الرمال + الكروم (Cr)
        </text>

        <rect x="680" y="172" width="190" height="72" rx="8" fill="#252836" stroke="#ff9d00" strokeWidth="2.5" />
        <rect x="760" y="138" width="26" height="26" rx="5" fill="#ff9d00" stroke="#fff" strokeWidth="2" />
        <rect x="665" y="88" width="220" height="32" rx="6" fill="#1a1a24" stroke="#2ecc71" strokeWidth="1.5" />
        <text x="775" y="109" fill="#2ecc71" fontFamily="Reem Kufi, sans-serif" fontSize="13" textAnchor="middle">
          4. صهر الفولاذ وترميم السد
        </text>
      </svg>
    );
  }

  if (stage === 2) {
    return (
      <svg viewBox="0 0 920 290" className="w-full min-w-[680px] h-auto" aria-label="مخطط المرحلة الثانية">
        <rect width="920" height="290" rx="10" fill="#0d1511" className="print-svg-bg" />
        <path
          d="M 120 190 Q 245 110 350 180 Q 470 100 560 175 Q 675 110 780 170"
          fill="none"
          stroke="#2ecc71"
          strokeWidth="4"
          strokeDasharray="12,8"
        />
        <rect x="45" y="198" width="150" height="36" rx="8" fill="#1b3b2b" stroke="#2ecc71" strokeWidth="2" />
        <circle cx="120" cy="180" r="13" fill="#ff9d00" stroke="#fff" strokeWidth="2.5" />
        <rect x="35" y="244" width="170" height="30" rx="6" fill="#1a1a24" stroke="#2ecc71" strokeWidth="1.5" />
        <text x="120" y="264" fill="#f0f0f5" fontFamily="Reem Kufi, sans-serif" fontSize="13" textAnchor="middle">
          1. امتطاء الجواد العربي
        </text>

        <rect x="275" y="188" width="150" height="36" rx="8" fill="#1b3b2b" stroke="#b87333" strokeWidth="2" />
        <circle cx="350" cy="168" r="13" fill="#b87333" stroke="#fff" strokeWidth="2.5" />
        <rect x="250" y="88" width="200" height="30" rx="6" fill="#1a1a24" stroke="#b87333" strokeWidth="1.5" />
        <text x="350" y="108" fill="#ff9d00" fontFamily="Reem Kufi, sans-serif" fontSize="13" textAnchor="middle">
          2. تعبئة خرج النحاس (Cu)
        </text>

        <rect x="485" y="185" width="150" height="36" rx="8" fill="#1b3b2b" stroke="#2ecc71" strokeWidth="2" />
        <polygon points="560,148 543,180 577,180" fill="#00ffff" stroke="#fff" strokeWidth="2" />
        <rect x="460" y="78" width="200" height="30" rx="6" fill="#1a1a24" stroke="#00ffff" strokeWidth="1.5" />
        <text x="560" y="98" fill="#00ffff" fontFamily="Reem Kufi, sans-serif" fontSize="13" textAnchor="middle">
          3. القفز فوق قنوات الواحة
        </text>

        <rect x="695" y="180" width="180" height="62" rx="8" fill="#252836" stroke="#ff9d00" strokeWidth="2.5" />
        <rect x="770" y="146" width="26" height="26" rx="5" fill="#2ecc71" stroke="#fff" strokeWidth="2" />
        <rect x="675" y="88" width="220" height="30" rx="6" fill="#1a1a24" stroke="#2ecc71" strokeWidth="1.5" />
        <text x="785" y="108" fill="#2ecc71" fontFamily="Reem Kufi, sans-serif" fontSize="13" textAnchor="middle">
          4. توصيل كهرباء بوابات السد
        </text>
      </svg>
    );
  }

  if (stage === 3) {
    return (
      <svg viewBox="0 0 920 290" className="w-full min-w-[680px] h-auto" aria-label="مخطط المرحلة الثالثة">
        <rect width="920" height="290" rx="10" fill="#151013" className="print-svg-bg" />
        <path
          d="M 120 120 Q 240 200 345 185 Q 460 110 555 150 Q 670 200 780 155"
          fill="none"
          stroke="#e74c3c"
          strokeWidth="4"
          strokeDasharray="10,8"
        />
        <rect x="50" y="130" width="145" height="34" rx="8" fill="#2d2326" stroke="#e74c3c" strokeWidth="2" />
        <circle cx="120" cy="112" r="13" fill="#2ecc71" stroke="#fff" strokeWidth="2.5" />
        <rect x="40" y="56" width="165" height="30" rx="6" fill="#1a1a24" stroke="#2ecc71" strokeWidth="1.5" />
        <text x="122" y="76" fill="#f0f0f5" fontFamily="Reem Kufi, sans-serif" fontSize="13" textAnchor="middle">
          1. مدخل حرة البازلت
        </text>

        <rect x="270" y="195" width="150" height="34" rx="8" fill="#2d2326" stroke="#999" strokeWidth="2" />
        <polygon points="345,158 328,190 362,190" fill="#555" stroke="#fff" strokeWidth="2" />
        <rect x="245" y="242" width="200" height="30" rx="6" fill="#1a1a24" stroke="#ff9d00" strokeWidth="1.5" />
        <text x="345" y="262" fill="#ff9d00" fontFamily="Reem Kufi, sans-serif" fontSize="13" textAnchor="middle">
          2. استخراج الفحم النشط (C)
        </text>

        <rect x="480" y="160" width="150" height="34" rx="8" fill="#2d2326" stroke="#e74c3c" strokeWidth="2" />
        <circle cx="555" cy="142" r="13" fill="#e74c3c" stroke="#fff" strokeWidth="2.5" />
        <rect x="455" y="74" width="200" height="30" rx="6" fill="#1a1a24" stroke="#e74c3c" strokeWidth="1.5" />
        <text x="555" y="94" fill="#ff7675" fontFamily="Reem Kufi, sans-serif" fontSize="13" textAnchor="middle">
          3. عبور تجاويف اللابة
        </text>

        <rect x="695" y="165" width="180" height="62" rx="8" fill="#162a3a" stroke="#00ffff" strokeWidth="2.5" />
        <rect x="770" y="132" width="26" height="26" rx="5" fill="#00ffff" stroke="#fff" strokeWidth="2" />
        <rect x="675" y="78" width="220" height="30" rx="6" fill="#1a1a24" stroke="#00ffff" strokeWidth="1.5" />
        <text x="785" y="98" fill="#00ffff" fontFamily="Reem Kufi, sans-serif" fontSize="13" textAnchor="middle">
          4. حوض فلترة وتنقية المياه
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 920 290" className="w-full min-w-[680px] h-auto" aria-label="مخطط المرحلة الرابعة">
      <rect width="920" height="290" rx="10" fill="#0b111f" className="print-svg-bg" />
      <path
        d="M 120 212 Q 240 150 345 182 Q 460 100 555 135 Q 660 65 785 108"
        fill="none"
        stroke="#00ffff"
        strokeWidth="4"
        strokeDasharray="10,8"
      />
      <rect x="50" y="220" width="145" height="34" rx="8" fill="#4a3520" stroke="#ff9d00" strokeWidth="2" />
      <circle cx="120" cy="202" r="13" fill="#ff9d00" stroke="#fff" strokeWidth="2.5" />
      <rect x="35" y="136" width="175" height="30" rx="6" fill="#1a1a24" stroke="#ff9d00" strokeWidth="1.5" />
      <text x="122" y="156" fill="#ff9d00" fontFamily="Reem Kufi, sans-serif" fontSize="13" textAnchor="middle">
        1. كثبان رمال الكوارتز (Si)
      </text>

      <rect x="270" y="192" width="150" height="34" rx="8" fill="#2c3e50" stroke="#00ffff" strokeWidth="2" />
      <polygon points="345,156 328,188 362,188" fill="#00ffff" stroke="#fff" strokeWidth="2" />
      <rect x="245" y="240" width="200" height="30" rx="6" fill="#1a1a24" stroke="#00ffff" strokeWidth="1.5" />
      <text x="345" y="260" fill="#00ffff" fontFamily="Reem Kufi, sans-serif" fontSize="13" textAnchor="middle">
        2. صهر شرائح السيليكون
      </text>

      <rect x="480" y="146" width="150" height="34" rx="8" fill="#2c3e50" stroke="#00ffff" strokeWidth="2" />
      <circle cx="555" cy="128" r="13" fill="#00ffff" stroke="#fff" strokeWidth="2.5" />
      <rect x="455" y="60" width="200" height="30" rx="6" fill="#1a1a24" stroke="#00ffff" strokeWidth="1.5" />
      <text x="555" y="80" fill="#f0f0f5" fontFamily="Reem Kufi, sans-serif" fontSize="13" textAnchor="middle">
        3. تجميع كبسولات النيون (Ne)
      </text>

      <rect x="700" y="118" width="175" height="118" rx="8" fill="#1a2536" stroke="#00ffff" strokeWidth="2.5" />
      <rect x="772" y="84" width="28" height="28" rx="5" fill="#00ffff" stroke="#fff" strokeWidth="2" />
      <rect x="675" y="34" width="225" height="32" rx="6" fill="#1a1a24" stroke="#2ecc71" strokeWidth="1.5" />
      <text x="787" y="55" fill="#2ecc71" fontFamily="Reem Kufi, sans-serif" fontSize="13" textAnchor="middle">
        4. إضاءة برج الطاقة والإنذار
      </text>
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

  const handleSavePdf = () => {
    window.print();
  };

  return (
    <div
      dir="rtl"
      className="gdd-print-root fixed inset-0 z-50 overflow-y-auto bg-[#0f0f13] text-[#f0f0f5] select-text"
    >
      {/* Top Sticky Navigation Bar (Hidden on Print) */}
      <header className="no-print sticky top-0 z-30 border-b border-[#b87333]/65 bg-[#0f0f13]/96 px-4 py-3 shadow-[0_6px_24px_rgba(0,0,0,0.8)] sm:px-6">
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
            <a href="#gdd-story" className="whitespace-nowrap hover:text-[#ff9d00] transition-colors">
              البطاقة والقصة
            </a>
            <a href="#gdd-worlds" className="whitespace-nowrap hover:text-[#ff9d00] transition-colors">
              العوالم الأربعة
            </a>
            <a href="#gdd-blueprints" className="whitespace-nowrap hover:text-[#ff9d00] transition-colors">
              مخططات المراحل
            </a>
            <a href="#gdd-gallery" className="whitespace-nowrap hover:text-[#ff9d00] transition-colors">
              الشخصيات والأصول
            </a>
            <a href="#gdd-students" className="whitespace-nowrap hover:text-[#ff9d00] transition-colors">
              الطلاب المشاركون
            </a>
          </nav>

          {/* Actions: Save PDF + Play Game */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleSavePdf}
              className="font-display flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl border border-[#b87333] bg-[#1a1a24] px-4 py-2 text-sm font-bold text-[#ff9d00] transition-colors hover:border-[#ff9d00] hover:bg-[#b87333]/25"
            >
              <Printer className="h-4 w-4 shrink-0" />
              <span>حفظ PDF</span>
            </button>

            <button
              type="button"
              onClick={onPlayGame}
              className="font-display flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl border border-[#ffd47a] bg-gradient-to-l from-[#ff9d00] to-[#b87333] px-4 py-2 text-sm font-bold text-[#0f0f13] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
            >
              <Play className="h-4 w-4 fill-current shrink-0" />
              <span>{canResumeGame ? 'العودة للعبة' : 'تجربة اللعبة الآن'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Cover Hero Banner */}
      <section className="gdd-hero relative border-b-2 border-[#b87333] bg-[#13131b]">
        <div className="no-print absolute inset-0 overflow-hidden">
          <img
            src={ASSETS.damHeroBg}
            alt="غلاف لعبة بسام وأسرار الحطام"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f13] via-[#0f0f13]/75 to-[#0f0f13]/70" />
        </div>

        <div className="relative z-10 mx-auto max-w-5xl px-5 py-12 text-center sm:py-16">
          <p className="font-display text-sm font-semibold text-[#2ecc71] gdd-print-muted">
            وثيقة تصميم اللعبة الشاملة (Game Design Document — GDD)
          </p>
          <h1 className="font-display mt-2 text-balance text-3xl font-bold text-[#ff9d00] sm:text-5xl">
            بسام وأسرار الحطام
          </h1>
          <p className="font-display mt-2 text-xl text-[#f0f0f5] sm:text-2xl">
            مغامرة الجدول الدوري في ربوع السعودية
          </p>

          {/* Clear Credits Block: Student-Designed + Coordinator/Supervisor */}
          <div className="gdd-card mx-auto mt-6 max-w-2xl rounded-2xl border border-[#b87333]/80 bg-[#1a1a24]/95 px-6 py-4 shadow-[0_10px_30px_rgba(0,0,0,0.55)]">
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
        <section id="gdd-story" className="gdd-section">
          <div className="mb-5 flex items-center gap-2.5 border-b border-[#b87333]/40 pb-2.5">
            <BookOpen className="no-print h-6 w-6 text-[#ff9d00]" />
            <h2 className="font-display text-2xl font-bold text-[#ff9d00]">
              1. البطاقة التعريفية والحبكة الدرامية
            </h2>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#b87333]/50 bg-[#1a1a24] gdd-card">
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
                    {GDD_CREDITS.designCredit}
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
                    رسوم ثنائية الأبعاد بهوية سعودية تراثية داكنة، تجمع بين خطي Reem Kufi وMirza وميكانيكا صهر عناصر الجدول الدوري.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="gdd-card mt-5 rounded-xl border border-[#b87333]/45 bg-[#1a1a24] p-5">
            <h3 className="font-display text-lg font-bold text-[#ff9d00]">
              القصة والدافع التعليمي
            </h3>
            <p className="font-body mt-2 text-xl leading-relaxed text-[#f0f0f5]/92">
              في قلب ربوع المملكة العربية السعودية الشامخة، تصدّع سد الوادي العظيم بفعل السيول الجارفة، وتآكلت دعاماته الحديدية القديمة بسبب تفاعل الحديد الخام مع الرطوبة والأكسجين (الصدأ)، وانقطعت الكهرباء عن بوابات التصريف وتعكرت المياه بالطين. يستدعي الحكيم «العم خاثر» الفتى الشجاع «بسام» (12 عاماً) ويسلّمه «قدر الصهر المحمول» على ظهره، ليعبر بسيفه العربي وجواده أربعة عوالم سعودية لاستخراج عناصر الجدول الدوري وصهرها عملياً لإنقاذ السد والقرية التراثية.
            </p>
          </div>
        </section>

        {/* 2. Four Worlds & Periodic Table Progression */}
        <section id="gdd-worlds" className="gdd-section">
          <div className="mb-5 flex items-center gap-2.5 border-b border-[#b87333]/40 pb-2.5">
            <Layers className="no-print h-6 w-6 text-[#ff9d00]" />
            <h2 className="font-display text-2xl font-bold text-[#ff9d00]">
              2. العوالم الأربعة وتوزيع عناصر الجدول الدوري
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <article className="gdd-card rounded-xl border border-[#b87333]/75 bg-[#1a1a24] p-5">
              <div className="font-display text-xs font-bold text-[#b87333]">
                المرحلة الأولى — متاحة للعب الآن في النموذج الأولي
              </div>
              <h3 className="font-display mt-1 text-xl font-bold text-[#ff9d00]">
                1. جبال الدرع العربي
              </h3>
              <p className="font-body mt-2 text-lg leading-relaxed text-[#f0f0f5]/90">
                تضاريس جرانيتية غنية بعروق خام الهيماتيت الأحمر (Fe) وجحور بلورات الكروم (Cr) التي يحرسها ثعلب الرمال.
              </p>
              <div dir="ltr" className="mt-3 rounded-lg border border-[#b87333]/50 bg-[#0f0f13] px-3 py-1.5 text-center font-display text-sm font-bold text-[#ff9d00]">
                Fe + Cr ⟶ Stainless Steel
              </div>
              <p className="font-display mt-2.5 text-xs text-[#2ecc71]">
                الهدف: إنتاج سبيكة الفولاذ المقاوم للصدأ ولحام شق السد المتصدع
              </p>
            </article>

            <article className="gdd-card rounded-xl border border-[#2ecc71]/55 bg-[#1a1a24] p-5">
              <div className="font-display text-xs font-bold text-[#2ecc71]">
                المرحلة الثانية — الخيالة والتوصيل الكهربائي
              </div>
              <h3 className="font-display mt-1 text-xl font-bold text-[#ff9d00]">
                2. الواحات الخضراء
              </h3>
              <p className="font-body mt-2 text-lg leading-relaxed text-[#f0f0f5]/90">
                واحات النخيل وقنوات المياه الغنية بعروق النحاس (Cu)، حيث يمتطي بسام جواده العربي لنقل لفائف النحاس الثقيلة بالخرج الجلدي.
              </p>
              <div dir="ltr" className="mt-3 rounded-lg border border-[#2ecc71]/45 bg-[#0f0f13] px-3 py-1.5 text-center font-display text-sm font-bold text-[#2ecc71]">
                Cu (العدد الذري 29 — موصل كهربائي)
              </div>
              <p className="font-display mt-2.5 text-xs text-[#2ecc71]">
                الهدف: إعادة التيار الكهربائي لتشغيل بوابات السد
              </p>
            </article>

            <article className="gdd-card rounded-xl border border-[#e74c3c]/55 bg-[#1a1a24] p-5">
              <div className="font-display text-xs font-bold text-[#e74c3c]">
                المرحلة الثالثة — الاستكشاف والتنقية
              </div>
              <h3 className="font-display mt-1 text-xl font-bold text-[#ff9d00]">
                3. الحرات البركانية
              </h3>
              <p className="font-body mt-2 text-lg leading-relaxed text-[#f0f0f5]/90">
                كهوف اللابة البازلتية السوداء التي تحتوي على الفحم البركاني والكربون النشط المسامي (C).
              </p>
              <div dir="ltr" className="mt-3 rounded-lg border border-[#e74c3c]/45 bg-[#0f0f13] px-3 py-1.5 text-center font-display text-sm font-bold text-[#ff9d00]">
                C (Active Carbon — الامتزاز السطحي)
              </div>
              <p className="font-display mt-2.5 text-xs text-[#ff9d00]">
                الهدف: تصفية وتنقية مياه السد العكرة من الطين والشوائب
              </p>
            </article>

            <article className="gdd-card rounded-xl border border-[#00ffff]/55 bg-[#1a1a24] p-5">
              <div className="font-display text-xs font-bold text-[#00ffff]">
                المرحلة الرابعة — الطاقة المتجددة والإنذار
              </div>
              <h3 className="font-display mt-1 text-xl font-bold text-[#ff9d00]">
                4. الهضاب والنفود
              </h3>
              <p className="font-body mt-2 text-lg leading-relaxed text-[#f0f0f5]/90">
                كثبان رمال الكوارتز الذهبية والهضاب المرتفعة المطلة على القرية ليلاً لاستخلاص السيليكون (Si) وغاز النيون النبيل (Ne).
              </p>
              <div dir="ltr" className="mt-3 rounded-lg border border-[#00ffff]/45 bg-[#0f0f13] px-3 py-1.5 text-center font-display text-sm font-bold text-[#00ffff]">
                Si (خلايا شمسية) + Ne (أبراج إنذار)
              </div>
              <p className="font-display mt-2.5 text-xs text-[#00ffff]">
                الهدف: تشغيل ألواح الطاقة الشمسية ومنارات الإنذار الليلي
              </p>
            </article>
          </div>
        </section>

        {/* 3. Level Design Blueprints */}
        <section id="gdd-blueprints" className="gdd-section">
          <div className="mb-5 flex items-center gap-2.5 border-b border-[#b87333]/40 pb-2.5">
            <Sparkles className="no-print h-6 w-6 text-[#ff9d00]" />
            <h2 className="font-display text-2xl font-bold text-[#ff9d00]">
              3. الهندسة التخطيطية لمسار المراحل (Level Blueprints)
            </h2>
          </div>

          {/* Interactive Tabs (Screen Only) */}
          <div className="no-print mb-4 flex flex-wrap gap-2">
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

          {/* Interactive Active Blueprint Card (Screen) */}
          <div className="no-print gdd-card rounded-2xl border border-[#b87333]/70 bg-[#1a1a24] p-5">
            <h3 className="font-display text-lg font-bold text-[#ff9d00]">
              {currentBp.title}
            </h3>
            <div className="mt-4 overflow-x-auto rounded-xl border border-[#2d2d3d] bg-[#0f0f13] p-3">
              <StageBlueprintSvg stage={currentBp.stage} />
            </div>
            <p className="font-body mt-4 text-lg leading-relaxed text-[#f0f0f5]/90">
              <strong className="font-display text-sm text-[#ff9d00]">التحليل التصميمي: </strong>
              {currentBp.analysis}
            </p>
          </div>

          {/* Print-Only Complete Stage 1 Blueprint + Stages 2-4 Summary */}
          <div className="hidden print:block space-y-4">
            <div className="gdd-card rounded-xl border border-[#b87333] p-4">
              <h3 className="font-display text-base font-bold">{STAGE_BLUEPRINTS[0].title}</h3>
              <div className="mt-2">
                <StageBlueprintSvg stage={1} />
              </div>
              <p className="font-body mt-2 text-base">{STAGE_BLUEPRINTS[0].analysis}</p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {STAGE_BLUEPRINTS.slice(1).map((bp) => (
                <div key={bp.stage} className="gdd-card rounded-xl border border-[#b87333] p-3">
                  <div className="font-display text-sm font-bold">{bp.tabLabel}</div>
                  <p className="font-body mt-1 text-sm leading-snug">{bp.analysis}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Core Mechanics: Portable Smelter & Saudi Coffee Cup Energy */}
        <section className="gdd-section">
          <div className="mb-5 border-b border-[#b87333]/40 pb-2.5">
            <h2 className="font-display text-2xl font-bold text-[#ff9d00]">
              4. الميكانيكا التفاعلية ونظام الطاقة التراثي
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="gdd-card rounded-xl border border-[#b87333]/60 bg-[#1a1a24] p-5">
              <h3 className="font-display text-lg font-bold text-[#ff9d00]">
                قدر الصهر المحمول (التفاعلات الكيميائية)
              </h3>
              <ul className="font-body mt-3 space-y-2 text-lg leading-relaxed text-[#f0f0f5]/90">
                <li>
                  <strong className="font-display text-sm text-[#2ecc71]">Fe + Cr ⟶ الفولاذ المقاوم للصدأ:</strong>{' '}
                  دمج الحديد مع الكروم يشكّل طبقة واقية تمنع الصدأ وتصلح شق السد.
                </li>
                <li>
                  <strong className="font-display text-sm text-[#ff9d00]">Cu (النحاس):</strong>{' '}
                  صياغة كابلات فائقة التوصيل لإعادة الكهرباء لبوابات التصريف.
                </li>
                <li>
                  <strong className="font-display text-sm text-[#00ffff]">C (الكربون النشط):</strong>{' '}
                  ترشيح المياه العكرة عبر خاصية الامتزاز السطحي للمسام.
                </li>
                <li>
                  <strong className="font-display text-sm text-[#00ffff]">Si + Ne:</strong>{' '}
                  خلايا شمسية من السيليكون ومنارات إنذار بغاز النيون النبيل.
                </li>
              </ul>
            </div>

            <div className="gdd-card rounded-xl border border-[#b87333]/60 bg-[#1a1a24] p-5">
              <h3 className="font-display text-lg font-bold text-[#ff9d00]">
                عداد الطاقة: فنجان القهوة السعودية بنقش السدو
              </h3>
              <p className="font-body mt-3 text-lg leading-relaxed text-[#f0f0f5]/90">
                يعبّر فنجان القهوة السعودية المزخرف بنقش السدو التراثي عن حيوية البطل بسام داخل المغامرة:
              </p>
              <ul className="font-body mt-3 space-y-1.5 text-lg text-[#f0f0f5]/90">
                <li>• تبدأ المرحلة بطاقة كاملة بنسبة <strong className="font-display tabular-nums text-[#ff9d00]">100%</strong>.</li>
                <li>• ينقص العداد بمقدار <strong className="font-display tabular-nums text-[#e74c3c]">-25%</strong> عند الاصطدام بثعلب الرمال.</li>
                <li>• يزداد العداد بمقدار <strong className="font-display tabular-nums text-[#2ecc71]">+30%</strong> عند التقاط فناجيل القهوة السعودية في الجبل.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 5. Characters, Creatures & Art Assets Gallery */}
        <section id="gdd-gallery" className="gdd-section">
          <div className="mb-5 border-b border-[#b87333]/40 pb-2.5">
            <h2 className="font-display text-2xl font-bold text-[#ff9d00]">
              5. دليل الشخصيات، الكائنات، والأصول الفنية
            </h2>
          </div>

          <div className="gdd-gallery-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ART_GALLERY_ITEMS.map((item) => (
              <figure
                key={item.title}
                className="gdd-card flex flex-col overflow-hidden rounded-xl border border-[#b87333]/45 bg-[#1a1a24]"
              >
                <div className="flex h-48 w-full items-center justify-center bg-[#0b0b10] p-2.5 gdd-img-wrap">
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
        <section className="gdd-section">
          <div className="mb-5 flex items-center gap-2.5 border-b border-[#b87333]/40 pb-2.5">
            <Volume2 className="no-print h-6 w-6 text-[#ff9d00]" />
            <h2 className="font-display text-2xl font-bold text-[#ff9d00]">
              6. السيناريو الحواري المعتمد والتسجيل الصوتي
            </h2>
          </div>

          <div className="no-print mb-4 rounded-xl border border-[#b87333]/60 bg-[#1a1a24] p-4">
            <div className="font-display text-sm font-bold text-[#ff9d00]">
              التسجيل الصوتي لمقدمة القصة والحوار
            </div>
            <audio controls className="mt-2.5 w-full">
              <source src={ASSETS.narrationAudio} type="audio/mpeg" />
              متصفحك لا يدعم تشغيل الصوت.
            </audio>
          </div>

          <div className="gdd-card space-y-2.5 rounded-xl border border-[#b87333]/45 bg-[#1a1a24] p-5 font-body text-xl leading-relaxed text-[#f0f0f5]/92">
            <p>
              <strong className="font-display text-sm text-[#ff9d00]">الراوي: </strong>
              في قلب ربوعنا السعودية الشامخة، تصدع سد الوادي العظيم بفعل السيول الجارفة، وتآكلت دعاماته الحديدية القديمة، لتبدأ رحلة البطل بسام في استكشاف أسرار الجدول الدوري لإنقاذ قريته التراثية.
            </p>
            <p>
              <strong className="font-display text-sm text-[#ff9d00]">العم خاثر: </strong>
              يا بسام، الحديد وحده يصدأ ويضعف أمام المياه! خذ قدر الصهر هذا على كتفك، وانطلق إلى جبال الدرع العربي لتجمع خام الهيماتيت وتمزجه بالكروم، فتصنع سبيكة الفولاذ الصلبة لإغلاق شق السد. وبعدها ستحتاج إلى النحاس لإعادة الكهرباء لبواباتنا، والكربون النقي لتصفية المياه العكرة.
            </p>
            <p>
              <strong className="font-display text-sm text-[#2ecc71]">بسام: </strong>
              أبشر يا عم خاثر! سأستخدم سيفي لكسر الصخور وجمع الخامات، وأسخر جوادي العربي لنقل لفائف النحاس، ثم أصعد إلى كهوف الحرات البركانية وقمم الهضاب لأجمع السيليكون وغاز النيون وأشغل أبراج الطاقة والإنذار.
            </p>
          </div>
        </section>

        {/* 7. Participating Students List (Direct, Fixed, Easy to Edit in Code) */}
        <section id="gdd-students" className="gdd-section">
          <div className="mb-5 flex items-center gap-2.5 border-b border-[#b87333]/40 pb-2.5">
            <Users className="no-print h-6 w-6 text-[#ff9d00]" />
            <h2 className="font-display text-2xl font-bold text-[#ff9d00]">
              7. أسماء الطلاب المشاركين
            </h2>
          </div>

          <div className="gdd-card rounded-2xl border-2 border-[#b87333]/75 bg-[#1a1a24] p-6">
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

        {/* Bottom Play CTA & PDF Action (Hidden in Print) */}
        <section className="no-print flex flex-wrap items-center justify-center gap-3 border-t border-[#b87333]/30 pt-8">
          <button
            type="button"
            onClick={onPlayGame}
            className="font-display flex min-h-[50px] items-center gap-2 rounded-xl border-2 border-[#ffd47a] bg-gradient-to-l from-[#ff9d00] to-[#b87333] px-7 py-2.5 text-lg font-bold text-[#0f0f13] transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>{canResumeGame ? 'العودة إلى المرحلة الأولى' : 'الانتقال لتجربة المرحلة الأولى'}</span>
          </button>

          <button
            type="button"
            onClick={handleSavePdf}
            className="font-display flex min-h-[50px] items-center gap-2 rounded-xl border border-[#b87333] bg-[#1a1a24] px-6 py-2.5 text-base font-bold text-[#ff9d00] transition-colors hover:border-[#ff9d00]"
          >
            <Printer className="h-5 w-5" />
            <span>حفظ PDF لوثيقة GDD</span>
          </button>
        </section>
      </main>

      {/* Clean Document Footer */}
      <footer className="border-t border-[#b87333]/40 bg-[#0b0b10] px-5 py-6 text-center gdd-footer">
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
