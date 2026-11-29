export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortSubtitle: string;
  description: string;
  highlights: string[];
  metricLabel: string;
  metricValue: string;
  accentTone: 'blue' | 'orange' | 'gold' | 'gradient';
  deliverables: string[];
  timelineWeeks: number;
  startingPriceSAR: number;
}

export interface PortfolioProject {
  id: string;
  title: string;
  client: string;
  category: 'ecommerce' | 'web3d' | 'android' | 'social';
  categoryLabel: string;
  year: string;
  metricImpact: string;
  summary: string;
  imagePath: string;
  deliverables: string[];
}

export interface ContactFormInput {
  name: string;
  phone: string;
  service: string;
  packageTier?: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormInput, string>>;
}

export interface TiltTransform {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
}

export interface ProjectEstimate {
  serviceTitle: string;
  estimatedWeeks: number;
  estimatedInvestmentSAR: number;
  deliverablesCount: number;
  projectedGrowthMetric: string;
  recommendedTierName: string;
  roadmapSteps: Array<{ phase: string; title: string; duration: string }>;
}

export const ADIX_SERVICES: ServiceItem[] = [
  {
    id: 'social-media',
    number: '01',
    title: 'إدارة سوشيال ميديا',
    shortSubtitle: 'إدارة الحسابات، خطة محتوى، تصاميم، إعلانات ممولة',
    description:
      'نبتكر حضوراً رقمياً يفرض هيبة علامتك التجارية عبر صناعة محتوى بصري سينمائي، إدارة يومية دقيقة للمجتمعات، وحملات إعلانية ممولة مبنية على بيانات التحويل الفعلي.',
    highlights: [
      'إدارة الحسابات',
      'خطة محتوى شهرية',
      'تصاميم وهوية بصرية',
      'إعلانات ممولة عالية العائد',
    ],
    metricLabel: 'متوسط نمو العائد الإعلاني (ROAS)',
    metricValue: '4.8x خلال 90 يوماً',
    accentTone: 'blue',
    deliverables: [
      'مصفوفة محتوى استراتيجية شاملة لـ 30 يوماً',
      '18 تصميماً إبداعياً وفيديوهات ريلز احترافية شهرياً',
      'إدارة وتحسين حملات Meta وTikTok وSnap الإعلانية',
      'لوحة تقارير أداء أسبوعية لتحليل تكلفة الاستحواذ',
    ],
    timelineWeeks: 4,
    startingPriceSAR: 4500,
  },
  {
    id: 'ecommerce',
    number: '02',
    title: 'متجر إلكتروني متكامل',
    shortSubtitle: 'دفع، شحن، إدارة منتجات سهلة',
    description:
      'نبني متاجر إلكترونية فائقة السرعة مصممة لرفع معدل إتمام الشراء، مع ربط فوري لبوابات الدفع الخليجية والعالمية وشركات الشحن ولوحة تحكم ذكية لإدارة المخزون.',
    highlights: [
      'ربط بوابات الدفع الفوري',
      'أتمتة الشحن والتوصيل',
      'إدارة منتجات ومخزون سهلة',
      'تجربة شراء سريعة بخطوة واحدة',
    ],
    metricLabel: 'زيادة معدل إتمام سلة الشراء',
    metricValue: '+165% في أول 6 أشهر',
    accentTone: 'orange',
    deliverables: [
      'ربط مدى، Apple Pay، Tabby، Tamara، وبطاقات الائتمان',
      'تكامل آلي مع أرامكس، سمسا، وDHL لإصدار البوالص',
      'لوحة تحكم عربية متكاملة لإدارة المنتجات، العروض، والفواتير',
      'تهيئة تقنية كاملة لمحركات البحث وفهرسة المنتجات تلقائياً',
    ],
    timelineWeeks: 3,
    startingPriceSAR: 7900,
  },
  {
    id: 'web-design',
    number: '03',
    title: 'تصميم مواقع احترافية',
    shortSubtitle: 'تصميم سريع، متجاوب، متوافق مع جوجل',
    description:
      'نصمم واجهات ومواقع شركات تفاعلية ثلاثية الأبعاد تجمع بين الفخامة البصرية وأعلى معايير الأداء التقني، متجاوبة بالكامل مع جميع الشاشات ومتصدرة في نتائج بحث جوجل.',
    highlights: [
      'تصميم سريع فائق الأداء',
      'متجاوب مع كافة الأجهزة',
      'متوافق مع معايير جوجل SEO',
      'تجارب بصرية ثلاثية الأبعاد 3D',
    ],
    metricLabel: 'سرعة استجابة الصفحات (Core Web Vitals)',
    metricValue: '99/100 أداء قياسي',
    accentTone: 'gold',
    deliverables: [
      'تصميم واجهة مستخدم مخصصة UI/UX بهوية علامتك التجارية',
      'تطوير واجهات تفاعلية حديثة مع مشاهد WebGL / Three.js',
      'بنية برمجية متوافقة مع Core Web Vitals وتصدر محركات البحث',
      'شهادة أمان SSL وحماية سحابية مع استضافة فائقة السرعة',
    ],
    timelineWeeks: 3,
    startingPriceSAR: 6500,
  },
  {
    id: 'android-app',
    number: '04',
    title: 'تحويل الموقع لتطبيق أندرويد',
    shortSubtitle: 'بضغطة زر، وخلي عملاءك دايماً معك',
    description:
      'نحوّل موقعك أو متجرك الإلكتروني إلى تطبيق أندرويد أصلي سريع ومستقر مع إشعارات فورية ذكية وأيقونة خاصة على هواتف عملائك لضمان ولائهم وتكرار الشراء.',
    highlights: [
      'تحويل فوري بضغطة زر',
      'إشعارات تنبيهية مباشرة للعملاء',
      'تزامن لحظي مع موقعك أو متجرك',
      'تجهيز كامل للنشر على Google Play',
    ],
    metricLabel: 'نسبة عودة العملاء عبر التطبيق',
    metricValue: '+210% تفاعل متكرر',
    accentTone: 'gradient',
    deliverables: [
      'بناء حزمة أندرويد أصلية (APK & AAB) متوافقة مع Google Play',
      'نظام إشعارات Push Notifications لإرسال العروض والتنبيهات',
      'شاشة ترحيب مخصصة وأداء سلس يدعم التصفح السريع',
      'مزامنة فورية 100% مع محتوى ومنتجات الموقع دون إدخال مزدوج',
    ],
    timelineWeeks: 1,
    startingPriceSAR: 2900,
  },
];

export function validateContactForm(input: ContactFormInput): ValidationResult {
  const errors: Partial<Record<keyof ContactFormInput, string>> = {};

  const trimmedName = (input.name ?? '').trim();
  if (!trimmedName) {
    errors.name = 'يرجى إدخال الاسم الكامل.';
  } else if (trimmedName.length < 2) {
    errors.name = 'يجب أن يتكون الاسم من حرفين على الأقل.';
  }

  const trimmedPhone = (input.phone ?? '').trim();
  const phoneRegex = /^[+\d][\d\s-]{6,18}$/;
  if (!trimmedPhone) {
    errors.phone = 'يرجى إدخال رقم الجوال للتواصل.';
  } else if (!phoneRegex.test(trimmedPhone)) {
    errors.phone = 'يرجى إدخال رقم جوال صحيح (مثال: 0501234567 أو +966501234567).';
  }

  const trimmedService = (input.service ?? '').trim();
  if (!trimmedService) {
    errors.service = 'يرجى اختيار الخدمة المطلوبة.';
  }

  const trimmedMessage = (input.message ?? '').trim();
  if (!trimmedMessage) {
    errors.message = 'يرجى كتابة تفاصيل موجزة عن مشروعك.';
  } else if (trimmedMessage.length < 8) {
    errors.message = 'يرجى كتابة 8 أحرف على الأقل لتوضيح فكرة المشروع.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function calculateCardTilt(
  relativeX: number,
  relativeY: number,
  maxDegrees = 10
): TiltTransform {
  const clampedX = Math.max(0, Math.min(1, relativeX));
  const clampedY = Math.max(0, Math.min(1, relativeY));

  const rotateY = Number(((clampedX - 0.5) * 2 * maxDegrees).toFixed(2));
  const rotateX = Number(((0.5 - clampedY) * 2 * maxDegrees).toFixed(2));
  const glareX = Math.round(clampedX * 100);
  const glareY = Math.round(clampedY * 100);

  return {
    rotateX,
    rotateY,
    glareX,
    glareY,
  };
}

export function calculateProjectBlueprint(
  serviceId: string,
  scale: 'startup' | 'growth' | 'enterprise',
  expedited: boolean
): ProjectEstimate {
  const found = ADIX_SERVICES.find((s) => s.id === serviceId) ?? ADIX_SERVICES[0];

  const scaleMultiplier = scale === 'startup' ? 1 : scale === 'growth' ? 1.55 : 2.35;
  const speedMultiplier = expedited ? 1.2 : 1;

  const rawPrice = found.startingPriceSAR * scaleMultiplier * speedMultiplier;
  const estimatedInvestmentSAR = Math.round(rawPrice / 100) * 100;

  const baseWeeks = found.timelineWeeks;
  const scaledWeeks =
    scale === 'startup' ? baseWeeks : scale === 'growth' ? baseWeeks + 1 : baseWeeks + 3;
  const estimatedWeeks = expedited ? Math.max(1, scaledWeeks - 1) : scaledWeeks;

  const deliverablesCount =
    found.deliverables.length + (scale === 'startup' ? 0 : scale === 'growth' ? 2 : 4);

  const recommendedTierName =
    scale === 'startup'
      ? 'باقة الانطلاقة الرقمية'
      : scale === 'growth'
        ? 'باقة النمو المتكامل'
        : 'باقة التحول المؤسسي 3D';

  return {
    serviceTitle: found.title,
    estimatedWeeks,
    estimatedInvestmentSAR,
    deliverablesCount,
    projectedGrowthMetric: found.metricValue,
    recommendedTierName,
    roadmapSteps: [
      {
        phase: '01',
        title: 'التحليل الاستراتيجي وتصميم التجربة البصرية',
        duration: `${Math.max(1, Math.floor(estimatedWeeks * 0.35))} أسبوع`,
      },
      {
        phase: '02',
        title: 'التطوير التقني، التكامل، وبناء الهوية التفاعلية',
        duration: `${Math.max(1, Math.ceil(estimatedWeeks * 0.45))} أسبوع`,
      },
      {
        phase: '03',
        title: 'اختبار الأداء، الإطلاق الرسمي، وتمكين النمو',
        duration: '1 أسبوع',
      },
    ],
  };
}

export function filterPortfolioProjects(
  projects: PortfolioProject[],
  category: string
): PortfolioProject[] {
  if (!category || category === 'all') {
    return projects;
  }
  return projects.filter((item) => item.category === category);
}

export const LOGO_STORAGE_KEY = 'adix_custom_logo_data_url';

export function isValidLogoDataUrl(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false;
  }
  const trimmed = value.trim();
  return trimmed.startsWith('data:image/') && trimmed.includes(';base64,');
}

