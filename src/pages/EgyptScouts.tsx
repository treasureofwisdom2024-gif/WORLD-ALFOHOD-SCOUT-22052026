import { useState } from "react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin, Phone, Printer, Mail, Globe,
  Calendar, Users, Award, BookOpen, Heart, Anchor, Plane,
  ExternalLink, Share2, Shield, GraduationCap, Newspaper,
  ChevronDown, ChevronUp, Target, Lightbulb, Star, X
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.5 } }),
};

/* ── Data ────────────────────────────────────────────────── */

const EGYPT_HISTORY = [
  { year: "1913", text: "بدء حركة المرشدات في مصر" },
  { year: "1914", text: "الأمير عمر طوسون يُدخل الكشافة إلى مصر ويشكّل أولى الفرق بالإسكندرية" },
  { year: "1920", text: "تشكيل أول جمعية رسمية باسم «جمعية الكشافة المصرية»" },
  { year: "1922", text: "الاعتراف بالكشافة المصرية في المؤتمر الكشفي العالمي بباريس — مصر عضو مؤسس في WOSM" },
  { year: "1925", text: "أول فريق من المشرفين يلتحق بمركز تدريب جلويل بارك" },
  { year: "1929", text: "تأسيس جمعية المرشدات المصرية رسمياً" },
  { year: "1930", text: "تسجيل المرشدات المصريات دولياً مع WAGGGS" },
  { year: "1934", text: "زيارة اللورد بادن باول لمصر (بورسعيد) — التقى بالكشافة المصرية" },
  { year: "1946", text: "أول فرقة للكشافة البحرية بالإسكندرية باسم «فرقة الكشافة البحرية الأولى»" },
  { year: "1954", text: "التسجيل بالمنظمة الكشفية العربية (ASO)" },
  { year: "1975", text: "صدور القانون رقم 259 المنظِّم للهيئات الشبابية" },
  { year: "1976", text: "إشهار عالم الفهود للكشافة والمرشدات بوزارة الشباب — رقم (40) لسنة 1976" },
  { year: "1978", text: "تعديل القانون بالقانون رقم 51 — الاتحاد يصبح الهيئة الوطنية الموحدة" },
  { year: "2017", text: "قانون تنظيم الهيئات الشبابية رقم 218 يُعزز صلاحيات الاتحاد" },
  { year: "2024", text: "مصر تستضيف المؤتمر الكشفي العالمي الـ43 بقصر القبة الرئاسي — +2000 كشاف من 176 دولة" },
  { year: "2025", text: "تشكيل مجلس إدارة جديد برئاسة د. بلال عبد العزيز أحمد — تعديل النظام الأساسي للاتحاد" },
];

const WORLD_HISTORY = [
  { year: "1857", text: "ولادة اللورد روبرت بادن باول في لندن — مؤسس الحركة الكشفية العالمية" },
  { year: "1899", text: "نشر كتاب «المساعدة في الحصارات» الذي ألهم فكرة الكشافة" },
  { year: "1907", text: "أول مخيم كشفي في جزيرة براونسي ببريطانيا — 20 فتى من خلفيات مختلفة" },
  { year: "1908", text: "نشر كتاب «الكشافة للفتيان» — الدليل الأول للحركة الكشفية" },
  { year: "1910", text: "تأسيس الكشافة في الولايات المتحدة، كندا، أستراليا، وجنوب أفريقيا" },
  { year: "1912", text: "بادن باول يؤسس حركة المرشدات مع أخته Agnes" },
  { year: "1920", text: "أول مخيم جمبوري عالمي في أولمبيا بلندن — 8,000 كشاف من 34 دولة" },
  { year: "1922", text: "تأسيس المكتب الكشفي العالمي — مصر من أوائل الأعضاء المؤسسين" },
  { year: "1941", text: "وفاة اللورد بادن باول في كينيا عن عمر 83 عاماً" },
  { year: "2007", text: "المخيم الكشفي العالمي المئوي في المملكة المتحدة — 40,000 كشاف" },
  { year: "2024", text: "الكشافة العالمية تضم +50 مليون عضو في 176 دولة" },
];

const SCOUT_OATH_LAW = [
  { n: 1, text: "شرف الكشاف موثوق به" },
  { n: 2, text: "الكشاف مخلص لله ولرسوله ولوالديه ولوطنه ولرؤسائه ومرؤوسيه" },
  { n: 3, text: "الكشاف صادق" },
  { n: 4, text: "الكشاف يساعد الآخرين" },
  { n: 5, text: "الكشاف يحسن إلى الحيوانات" },
  { n: 6, text: "الكشاف مطيع" },
  { n: 7, text: "الكشاف مرح" },
  { n: 8, text: "الكشاف مقتصد" },
  { n: 9, text: "الكشاف طاهر في تفكيره وأقواله وأفعاله" },
  { n: 10, text: "الكشاف يبتسم ويصفر في مصاعب الحياة" },
];

const ASSOCIATIONS = [
  {
    id: "boys",
    icon: <Users className="h-8 w-8" />,
    name: "جمعية فتيان الكشافة",
    nameEn: "Boy Scouts",
    color: "from-green-500 to-green-700",
    affiliation: "WOSM",
    description: "الجمعية الأم لفتيان الكشافة في مصر، تشرف على فرق الكشافة في المحافظات الـ26.",
  },
  {
    id: "sea",
    icon: <Anchor className="h-8 w-8" />,
    name: "جمعية الكشافة البحرية",
    nameEn: "Sea Scouts",
    color: "from-blue-500 to-blue-700",
    affiliation: "WOSM",
    description: "تُعنى بتدريب الكشافة على مهارات الإبحار والملاحة البحرية وخدمة السواحل.",
  },
  {
    id: "air",
    icon: <Plane className="h-8 w-8" />,
    name: "جمعية الكشافة الجوية",
    nameEn: "Air Scouts",
    color: "from-sky-400 to-indigo-600",
    affiliation: "WOSM",
    description: "تدريب الكشافة على أساسيات الطيران والفضاء والهندسة الجوية.",
  },
  {
    id: "guides",
    icon: <Heart className="h-8 w-8" />,
    name: "جمعية المرشدات",
    nameEn: "Girl Guides",
    color: "from-pink-400 to-rose-600",
    affiliation: "WAGGGS",
    description: "الجمعية الوطنية للمرشدات المنتسبة لـ WAGGGS، تخدم الفتيات في جميع أنحاء مصر.",
  },
];

const ASSOCIATION_DETAILS: Record<string, {
  name: string;
  nameEn: string;
  color: string;
  affiliation: string;
  established: string;
  overview: string;
  goals: string[];
  stages: { name: string; age: string; desc: string }[];
  activities: string[];
  uniform: string;
}> = {
  boys: {
    name: "جمعية فتيان الكشافة المصرية",
    nameEn: "Boy Scouts Association of Egypt",
    color: "from-green-600 to-emerald-800",
    affiliation: "WOSM (المنظمة العالمية للحركة الكشفية)",
    established: "1920",
    overview: "هي الجمعية الأم والأكبر في عالم الفهود للكشافة والمرشدات، تشرف على نشاط الكشافة للفتيان والشباب في جميع محافظات جمهورية مصر العربية. تهدف إلى بناء الشخصية المتكاملة للفتية وتنمية مهاراتهم البدنية والذهنية والروحية ليكونوا مواطنين صالحين وقادة نافعين لمجتمعاتهم.",
    goals: [
      "بناء الشخصية الوطنية المتوازنة الملتزمة بالوعد والقانون الكشفي.",
      "تنمية مهارات الاعتماد على النفس والريادة الكشفية والمعسكرات الخلاقة.",
      "تعزيز المشاركة المجتمعية والمساهمة في مشاريع التنمية المستدامة."
    ],
    stages: [
      { name: "البراعم", age: "5 - 7 سنوات", desc: "تربية أولية تنمي خيال الطفل وقدرته على التواصل الاجتماعي واللعب التعاوني." },
      { name: "الأشبال", age: "7 - 12 سنة", desc: "مرحلة الاستكشاف والتعرف على البيئة المحيطة وغرس القيم الكشفية الأساسية عبر الألعاب البدنية والذهنية." },
      { name: "الكشافة", age: "12 - 15 سنة", desc: "التركيز على العمل في جماعات صغيرة (الطلائع)، وحياة الخلاء، وتطبيق المهارات الكشفية العملية كالعقد والحبال والاتجاهات." },
      { name: "الكشاف المتقدم", age: "15 - 18 سنة", desc: "مرحلة التحدي والاعتماد الكامل على النفس والمغامرة والخدمة العامة وتحديد الميول المهنية والشخصية." },
      { name: "الجوالة", age: "18 - 25 سنة", desc: "الخدمة العامة وتنمية المجتمع وممارسة الأنشطة القيادية المتقدمة وإدارة المشاريع الكشفية والبيئية." }
    ],
    activities: [
      "مخيمات التدريب الخلوية وحياة الصحراء.",
      "ورش عمل القيادة والتخطيط الاستراتيجي للمشاريع الكشفية.",
      "المسابقات الكشفية السنوية في مختلف المحافظات."
    ],
    uniform: "القميص الكاكي (أو الأخضر الفاتح) مع منديل الجمعية المميز وبنطال زيتي أو أسود."
  },
  sea: {
    name: "جمعية الكشافة البحرية المصرية",
    nameEn: "Sea Scouts Association of Egypt",
    color: "from-blue-600 to-indigo-950",
    affiliation: "WOSM (المنظمة العالمية للحركة الكشفية)",
    established: "1946",
    overview: "تتخصص الكشافة البحرية في تدريب الشباب على الفنون والمهارات البحرية والنهارية والملاحة المائية، مع الحفاظ على التقاليد والقيم الكشفية الأساسية. تسعى لنشر الوعي بالبيئة البحرية وخدمة وحماية الشواطئ والمجاري المائية في مصر.",
    goals: [
      "تعليم الشباب مهارات السباحة والتجديف والملاحة الشراعية وقيادة القوارب.",
      "حماية البيئة المائية والمساهمة في تنظيف الشواطئ والمحافظة على نهر النيل.",
      "إعداد كوادر مؤهلة في الإنقاذ البحري والإسعافات الأولية المتقدمة في البيئة المائية."
    ],
    stages: [
      { name: "أشبال البحر", age: "7 - 12 سنة", desc: "مبادئ السباحة، التعرف على الأحياء المائية، وقواعد السلامة حول المياه." },
      { name: "كشافة البحر", age: "12 - 15 سنة", desc: "تعلم التجديف، العقد البحرية المتخصصة، والمشاركة في الأنشطة المائية الخفيفة." },
      { name: "كشاف بحري متقدم", age: "15 - 18 سنة", desc: "الإبحار الشراعي، مبادئ الملاحة البحرية، الأرصاد الجوية الخاصة بالبحر، وصيانة القوارب." },
      { name: "جوالة البحر", age: "18 - 25 سنة", desc: "الإنقاذ البحري، الغوص، قيادة المعسكرات البحرية المتقدمة، وإجراء البحوث والدراسات البيئية المائية." }
    ],
    activities: [
      "المعسكرات والمهرجانات البحرية على شواطئ البحر الأحمر والمتوسط ونهر النيل.",
      "دورات الغوص والإنقاذ المعتمدة دولياً ومحلياً.",
      "بناء وصيانة المراكب الشراعية الخشبية والنماذج البحرية التراثية."
    ],
    uniform: "القميص الأبيض للفرقة الصيفية والأزرق الداكن للشتوية، مع بنطال أبيض أو كحلي وقبعة بيضاء ذات شارات بحرية ومنديل أزرق بحري."
  },
  air: {
    name: "جمعية الكشافة الجوية المصرية",
    nameEn: "Air Scouts Association of Egypt",
    color: "from-sky-500 to-indigo-850",
    affiliation: "WOSM (المنظمة العالمية للحركة الكشفية)",
    established: "1954",
    overview: "تتميز الكشافة الجوية بتركيزها على علوم الفلك والطيران والفضاء والأرصاد الجوية، وتقدم برامج تفاعلية تجمع بين المغامرة والتعليم التقني والبدني بهدف توسيع مدارك الشباب وتأهيلهم لعلوم المستقبل.",
    goals: [
      "غرس حب الاستكشاف وتطوير المعرفة العلمية بعلوم الطيران والفضاء والأرصاد.",
      "بناء نماذج الطائرات والمشاركة في المسابقات العلمية والهندسية للشباب.",
      "تنمية مهارات القيادة والعمل الجماعي والانضباط الذاتي لدى الكشافة الجوية."
    ],
    stages: [
      { name: "أشبال الجو", age: "7 - 12 سنة", desc: "صناعة الطائرات الورقية البسيطة، التعرف على مجموعات النجوم، ومبادئ حماية البيئة الهوائية." },
      { name: "كشافة الجو", age: "12 - 15 سنة", desc: "تعلم قوانين الديناميكا الهوائية الأساسية، وبناء نماذج طائرات خشبية (الخفيفة)، ورصد الأحوال الجوية البسيطة." },
      { name: "كشاف جوي متقدم", age: "15 - 18 سنة", desc: "التعرف على أجهزة قياس الطيران وملاحة الطائرات، والتحليق بالنماذج اللاسلكية، وزيارات ميدانية للمطارات وقواعد الطيران." },
      { name: "جوالة الجو", age: "18 - 25 سنة", desc: "دراسات الطيران الشراعي، الأرصاد الجوية المتقدمة، تنظيم المعارض الهندسية ونماذج الطائرات، وتدريب الأجيال الجديدة." }
    ],
    activities: [
      "مخيمات الكشافة الجوية وورش عمل تصنيع وتطيير نماذج الطائرات اللاسلكية.",
      "محاكاة الطيران الافتراضية والزيارات التعليمية لأكاديميات الطيران والأرصاد الجوية.",
      "دورات الرصد الجوي والفلكي بالتعاون مع المراكز العلمية والبحوث الفلكية."
    ],
    uniform: "القميص اللبني (السماوي الرمادي) مع قبعة كشفية زرقاء وبنطال كحلي أو أسود، وشارات جوية تزين الأكمام والصدر."
  },
  guides: {
    name: "جمعية المرشدات المصرية",
    nameEn: "Girl Guides Association of Egypt",
    color: "from-pink-500 to-rose-700",
    affiliation: "WAGGGS (الجمعية العالمية للمرشدات وفتيات الكشافة)",
    established: "1929",
    overview: "هي حركة تربوية تطوعية مخصصة للفتيات والشابات تسعى لتنمية وتطوير قدراتهن القيادية والاجتماعية والبدنية. تعمل الجمعية تحت مظلة الرابطة العالمية للمرشدات (WAGGGS) لتمكين الفتاة المصرية وتثقيفها لتكون صانعة قرار ومؤثرة إيجابياً في مجتمعها ودولتها.",
    goals: [
      "تمكين الفتيات والشابات وتأهيلهن للمناصب القيادية وصناعة القرار في المجتمع.",
      "تثقيف الفتيات حول قضايا الصحة والتعليم وتنمية المهارات الحياتية اليدوية والفنية.",
      "المشاركة الفعالة في الحملات والمؤتمرات العالمية حول حقوق الفتاة والتمكين والتنمية البيئية."
    ],
    stages: [
      { name: "الزهرات", age: "7 - 11 سنة", desc: "مرحلة تغرس قيم الصداقة والتعلم باللعب وتطوير المهارات الشخصية الأولية." },
      { name: "المرشدات", age: "11 - 15 سنة", desc: "التركيز على العمل في مجموعات صغيرة (الدوريات)، والتخييم، وتعلم الحرف اليدوية والصحية والمغامرة الآمنة." },
      { name: "المرشدات المتقدمات", age: "15 - 18 سنة", desc: "التفكير النقدي، المشاريع المجتمعية الذاتية، التوعية الصحية، والمشاركة في الأنشطة التطوعية الوطنية." },
      { name: "الجوالات", age: "18 - 25 سنة", desc: "القيادة الكاملة للأنشطة والندوات، خدمة البيئة والمجتمع، والتمثيل الدولي في فعاليات مرشدات العالم." }
    ],
    activities: [
      "مخيمات المرشدات الوطنية والإقليمية لتبادل المهارات والخبرات القيادية.",
      "ورش عمل لتمكين المرأة اقتصادياً وتعليم الحرف التراثية والفنية وتصميم الأزياء.",
      "المشاركة في برامج الأمم المتحدة والـ WAGGGS للتنمية المستدامة ومكافحة العنف ضد الفتيات."
    ],
    uniform: "القميص الأبيض أو الرمادي الفاتح، مع جيب كحلي أو زيتي، ومنديل المرشدات ذو الألوان الزاهية المعبرة عن المراحل، مع قبعة القش أو القبعة الرسمية للمرشدات."
  }
};

const TRAINING_PROGRAMS = [
  {
    date: "مارس–أبريل 2026",
    location: "المخيم الكشفي الدولي — بورسعيد",
    title: "تأهيل قادة التدريب الرسمي",
    desc: "الدراسة الرسمية لتأهيل مساعدي قادة التدريب وقادة التدريب من 20 مارس حتى 4 أبريل 2026، بمشاركة 5 دول عربية.",
  },
  {
    date: "مارس 2026",
    location: "عبر الإنترنت",
    title: "دورة إعداد مسؤولي الحماية من الأذى",
    desc: "دورة متخصصة من 8–10 مارس 2026 لتدريب مسؤولي الحماية وتعزيز الرفاه، برئاسة د. بلال عبد العزيز.",
  },
  {
    date: "فبراير 2026",
    location: "المدينة الشبابية — الغردقة",
    title: "معسكر شارة الرحالة وشارة البحاثة",
    desc: "فعاليات ختامية لمعسكر شارة الرحالة وشارة البحاثة بالمدينة الشبابية بالغردقة.",
  },
  {
    date: "ديسمبر 2024",
    location: "مصر",
    title: "برنامج مشرفي الجوالة",
    desc: "14–17 ديسمبر 2024، بمشاركة نخبة من قادة الكشافة المصرية و37 معهداً وكلية تكنولوجية.",
  },
  {
    date: "أغسطس 2024",
    location: "قصر القبة — القاهرة",
    title: "المؤتمر الكشفي العالمي الـ43",
    desc: "أرفع حدث في المنظمة الكشفية العالمية — +2000 كشاف من 176 دولة برعاية الرئيس السيسي.",
  },
];

const DIGITAL_SAFETY = [
  { icon: "🔐", title: "حماية البيانات", text: "تجنب مشاركة البيانات الشخصية الحساسة عبر الإنترنت" },
  { icon: "📝", title: "المحتوى الرقمي", text: "التفكير جيداً قبل نشر أي محتوى بما يتوافق مع القيم الكشفية" },
  { icon: "👥", title: "التواصل مع الغرباء", text: "عدم التواصل أو اللقاء مع غرباء دون علم وموافقة أولياء الأمور" },
  { icon: "🤝", title: "الأخلاق الكشفية", text: "الالتزام بالأخلاق الكشفية واحترام الآخرين ونبذ التنمر الإلكتروني" },
  { icon: "🆘", title: "الإبلاغ عن المضايقات", text: "التوجه فوراً إلى قائد كشفي أو ولي الأمر عند التعرض لأي مضايقات" },
  { icon: "🖥️", title: "الفعاليات الرقمية", text: "الالتزام بمدونات السلوك في فعاليات مثل JOTA-JOTI الكشفية الدولية" },
];

const NEWS = [
  {
    date: "يناير 2026",
    badge: "قيادة",
    badgeColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    title: "مجلس الإدارة الجديد للاتحاد 2025–2026",
    desc: "أُبلغت الجمعيات الكشفية العربية رسمياً بتشكيل المجلس الجديد برئاسة الأستاذ الدكتور بلال عبد العزيز أحمد بقرار من وزارة الشباب والرياضة المصرية.",
    href: "https://egyptscouts.com/%D8%A7%D9%84%D8%A3%D8%AE%D8%A8%D8%A7%D8%B1/",
  },
  {
    date: "أكتوبر 2025",
    badge: "تشريع",
    badgeColor: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    title: "تعديل اللائحة الأساسية للاتحاد",
    desc: "نشرت الوقائع المصرية قرار وزارة الشباب والرياضة رقم 1179 لسنة 2025 بتعديل لائحة النظام الأساسي للاتحاد وجمعياته المركزية.",
    href: "https://egyptscouts.com/%D8%A7%D9%84%D8%A3%D8%AE%D8%A8%D8%A7%D8%B1/",
  },
  {
    date: "يوليو 2025",
    badge: "رقمي",
    badgeColor: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
    title: "مبادرة الأنشطة الكشفية الرقمية (4444)",
    desc: "إطلاق مبادرة الأنشطة الكشفية الرقمية لشهر يوليو 2025 بجلسات متخصصة في ريادة الأعمال ودراسات الجدوى.",
    href: "https://egyptscouts.com/%D8%A7%D9%84%D8%A3%D8%AE%D8%A8%D8%A7%D8%B1/",
  },
  {
    date: "يناير 2024",
    badge: "احتفالية",
    badgeColor: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
    title: "احتفالية 110 أعوام على عضوية مصر في WOSM",
    desc: "أقيمت الاحتفالية ضمن فعاليات معرض القاهرة الدولي للكتاب تكريماً لمئة وعشر سنوات على انضمام مصر للمنظمة الكشفية العالمية.",
    href: "https://egyptscouts.com/%D8%A7%D9%84%D8%A3%D8%AE%D8%A8%D8%A7%D8%B1/",
  },
  {
    date: "أغسطس 2024",
    badge: "عالمي",
    badgeColor: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
    title: "المؤتمر الكشفي العالمي الـ43 — القاهرة",
    desc: "استضافت مصر المؤتمر بقصر القبة الرئاسي برعاية الرئيس السيسي. حضره +2000 كشاف من 176 دولة وأقرّ استراتيجية الكشافة للسنوات العشر القادمة.",
    href: "https://egyptscouts.com/%D8%A7%D9%84%D8%A3%D8%AE%D8%A8%D8%A7%D8%B1/",
  },
];

const PRINCIPLES = [
  {
    icon: <BookOpen className="h-6 w-6" />,
    title: "الواجب نحو الله",
    text: "الالتزام بالعبادة الحق إيمانًا بعقيدة راسخة، وإخلاصاً في أداء الواجبات الروحية.",
    color: "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800",
    iconColor: "text-emerald-600",
  },
  {
    icon: <Heart className="h-6 w-6" />,
    title: "الواجب نحو الآخرين",
    text: "الواجب نحو الأسرة أولًا، ثم الوطن، ثم العالم أجمع — خدمة الناس في جميع الظروف.",
    color: "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800",
    iconColor: "text-blue-600",
  },
  {
    icon: <Star className="h-6 w-6" />,
    title: "الواجب نحو النفس",
    text: "المسؤولية عن النمو الشخصي وتطوير الذات والالتزام بقيم الوعد والقانون الكشفي.",
    color: "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800",
    iconColor: "text-amber-600",
  },
];

/* ── Small accordion for history timeline ── */
function Timeline({ items }: { items: { year: string; text: string }[] }) {
  return (
    <div className="relative">
      <div className="absolute right-[27px] top-0 bottom-0 w-0.5 bg-border" />
      <div className="space-y-4">
        {items.map((h, i) => (
          <motion.div key={h.year} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i * 0.3} variants={fadeUp}
            className="flex gap-5 items-start">
            <div className="shrink-0 flex flex-col items-center" style={{ minWidth: 56 }}>
              <div className="h-3.5 w-3.5 rounded-full bg-secondary border-[3px] border-background shadow-sm mt-1.5" />
            </div>
            <div className="bg-card border border-border rounded-xl p-4 flex-1 hover:border-primary/20 transition-colors">
              <span className="text-xs font-black text-secondary bg-secondary/10 px-2 py-0.5 rounded-full">{h.year}</span>
              <p className="text-sm text-foreground font-medium mt-2 leading-relaxed">{h.text}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ── Section Header ── */
function SectionHeader({ title, subtitle, link }: { title: string; subtitle?: string; link?: { text: string; href: string } }) {
  return (
    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-12">
      <h2 className="text-3xl md:text-4xl font-black text-primary mb-3">{title}</h2>
      {subtitle && <p className="text-muted-foreground max-w-xl mx-auto text-sm">{subtitle}</p>}
      {link && (
        <a href={link.href} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm text-secondary font-semibold hover:underline mt-2">
          <ExternalLink className="h-3.5 w-3.5" /> {link.text}
        </a>
      )}
    </motion.div>
  );
}

/* ════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════ */
export default function EgyptScouts() {
  const [showAllEgypt, setShowAllEgypt] = useState(false);
  const [showAllWorld, setShowAllWorld] = useState(false);
  const [selectedAssoc, setSelectedAssoc] = useState<string | null>(null);

  const visibleEgypt = showAllEgypt ? EGYPT_HISTORY : EGYPT_HISTORY.slice(0, 8);
  const visibleWorld = showAllWorld ? WORLD_HISTORY : WORLD_HISTORY.slice(0, 6);

  const activeAssoc = selectedAssoc ? ASSOCIATION_DETAILS[selectedAssoc] : null;

  return (
    <SiteLayout>

      {/* ══ HERO ══ */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#006633] via-[#005028] to-[#002a13] text-white">
        <div className="absolute inset-0 opacity-[0.07] bg-[url('data:image/svg+xml,%3Csvg width=60 height=60 viewBox=0 0 60 60 xmlns=http://www.w3.org/2000/svg%3E%3Cg fill=none fill-rule=evenodd%3E%3Cg fill=%23ffffff fill-opacity=1%3E%3Cpath d=M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] bg-repeat" />
        <div className="container mx-auto px-4 md:px-8 py-20 relative z-10 text-center" dir="rtl">
          <motion.div initial="hidden" animate="visible" variants={fadeUp}
            className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm font-semibold mb-6">
            <Globe className="h-4 w-4" />
            egyptscouts.com — الموقع الرسمي للاتحاد
          </motion.div>
          <motion.h1 initial="hidden" animate="visible" custom={1} variants={fadeUp}
            className="text-4xl md:text-6xl font-black mb-4 leading-tight">
            عالم الفهود<br />
            <span className="text-yellow-300">للكشافة والمرشدات</span>
          </motion.h1>
          <motion.p initial="hidden" animate="visible" custom={2} variants={fadeUp}
            className="text-xl md:text-2xl text-green-100 font-semibold mb-2">
            Egyptian Federation for Scouts and Girl Guides — EFSGG
          </motion.p>
          <motion.p initial="hidden" animate="visible" custom={3} variants={fadeUp}
            className="text-sm text-green-200 max-w-2xl mx-auto mb-8">
            جمهورية مصر العربية · تأسست 1914 · أكثر من 50,000 عضو · عضو مؤسس في WOSM منذ 1922
          </motion.p>
          <motion.div initial="hidden" animate="visible" custom={4} variants={fadeUp}
            className="flex flex-wrap gap-3 justify-center">
            <a href="https://egyptscouts.com" target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-yellow-400 text-green-900 font-bold px-6 py-3 rounded-full hover:bg-yellow-300 transition-colors">
              <Globe className="h-4 w-4" /> زيارة الموقع الرسمي
            </a>
            <a href="https://egyptscouts.com/%D8%A7%D8%B4%D8%AA%D8%B1%D9%83-%D9%81%D9%8A-%D8%A7%D9%84%D9%83%D8%B4%D8%A7%D9%81%D8%A9/" target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-white/10 border border-white/30 text-white font-semibold px-6 py-3 rounded-full hover:bg-white/20 transition-colors">
              <Users className="h-4 w-4" /> اشترك في الكشافة
            </a>
          </motion.div>
        </div>
        {/* Stats bar */}
        <div className="container mx-auto px-4 md:px-8 pb-12 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto" dir="rtl">
            {[
              { value: "+50,000", label: "عضو نشط" },
              { value: "1914", label: "سنة التأسيس" },
              { value: "26", label: "محافظة" },
              { value: "4", label: "جمعيات مركزية" },
            ].map((s, i) => (
              <motion.div key={i} initial="hidden" animate="visible" custom={i + 5} variants={fadeUp}
                className="text-center bg-white/10 border border-white/20 rounded-2xl p-4">
                <div className="text-2xl md:text-3xl font-black text-yellow-300">{s.value}</div>
                <div className="text-xs md:text-sm text-green-100 font-medium mt-1">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* ══ QUICK NAV ══ */}
      <div className="sticky top-[89px] z-40 bg-background/95 backdrop-blur border-b border-border" dir="rtl">
        <div className="container mx-auto px-4 overflow-x-auto">
          <div className="flex items-center gap-1 py-2 whitespace-nowrap">
            {[
              { label: "نبذة", href: "#about" },
              { label: "تاريخ الكشافة العالمية", href: "#world-history" },
              { label: "تاريخ مصر", href: "#egypt-history" },
              { label: "الأهداف والمبادئ", href: "#principles" },
              { label: "الوعد والقانون", href: "#oath-law" },
              { label: "الجمعيات الأربع", href: "#associations" },
              { label: "التدريب والتنمية", href: "#training" },
              { label: "الحماية والرفاه", href: "#safeguarding" },
              { label: "الأخبار", href: "#news" },
              { label: "التواصل", href: "#contact" },
            ].map((n) => (
              <a key={n.href} href={n.href}
                className="text-xs font-semibold text-muted-foreground hover:text-primary px-3 py-1.5 rounded-full hover:bg-muted transition-colors shrink-0">
                {n.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* ══ ABOUT ══ */}
      <section id="about" className="py-16 bg-background" dir="rtl">
        <div className="container mx-auto px-4 md:px-8">
          <SectionHeader title="نبذة عن الاتحاد" />
          <div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
              <p className="text-muted-foreground leading-relaxed mb-4">
                عالم الفهود للكشافة والمرشدات هيئة شبابية تتولى إدارة وتنظيم حركة الكشافة والمرشدات في مصر بهدف <strong>بث روح الولاء والفداء للوطن</strong> بين الشباب، وتنشئتهم تنشئة وطنية صادقة وتكوين عادات الاعتماد على النفس والتعاون والمشاركة في الخدمة العامة.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-4">
                تم إشهاره بوزارة الشباب تحت رقم <strong>(40) لسنة 1976م</strong>، والمعدَّل بالقانون رقم <strong>51 لسنة 1978م</strong>، وهو منظمة تطوعية غير سياسية مفتوحة للجميع دون تمييز من سن <strong>5 إلى 25 سنة</strong>.
              </p>
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl p-5 text-center">
                <Award className="h-6 w-6 text-green-600 mx-auto mb-2" />
                <p className="text-2xl font-black text-green-700 dark:text-green-400">كن مستعداً</p>
                <p className="text-xs text-green-600 dark:text-green-400 font-medium mt-1">"Be Prepared" — Kun Musta'idan · الشعار الكشفي</p>
              </div>
            </motion.div>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1} variants={fadeUp}>
              <h3 className="font-black text-lg text-primary mb-4">الرؤية والرسالة</h3>
              <div className="space-y-3">
                <div className="bg-card border border-border rounded-xl p-4">
                  <div className="text-xs font-bold text-secondary mb-1">رؤية الاتحاد</div>
                  <p className="text-sm text-muted-foreground leading-relaxed">أن تكون الكشافة والمرشدات المصرية الحركة التربوية التطوعية الرائدة في الارتقاء بقدرات النشء والشباب لإحداث المردود الإيجابي الفعّال في المجتمع.</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-4">
                  <div className="text-xs font-bold text-secondary mb-1">مهمة الكشافة (WOSM)</div>
                  <p className="text-sm text-muted-foreground leading-relaxed">المساهمة في تنمية قدرات الأطفال والشباب من خلال نظام قيم مرتكز على وعد وقانون الكشافة لبناء عالم أفضل وتحقيق الذات.</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-4">
                  <div className="text-xs font-bold text-secondary mb-1">الانتماء الدولي</div>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {["WOSM — المنظمة العالمية", "WAGGGS — الرابطة العالمية للمرشدات", "ASO — المنظمة الكشفية العربية"].map(t => (
                      <span key={t} className="text-xs bg-primary/10 text-primary font-semibold px-3 py-1 rounded-full">{t}</span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══ WORLD SCOUTING HISTORY ══ */}
      <section id="world-history" className="py-16 bg-muted/30" dir="rtl">
        <div className="container mx-auto px-4 md:px-8 max-w-3xl">
          <SectionHeader
            title="تاريخ الكشافة العالمية"
            subtitle="من جزيرة براونسي عام 1907 إلى 50 مليون كشاف في 176 دولة"
            link={{ text: "صفحة التاريخ العالمي على egyptscouts.com", href: "https://egyptscouts.com/%D8%AA%D8%A7%D8%B1%D9%8A%D8%AE-%D8%A7%D9%84%D9%83%D8%B4%D8%A7%D9%81%D8%A9-%D8%A7%D9%84%D8%B9%D8%A7%D9%84%D9%85%D9%8A%D8%A9/" }}
          />

          {/* Baden Powell spotlight */}
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="bg-gradient-to-r from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-6 mb-8 flex gap-5 items-start">
            <div className="text-4xl shrink-0">🏕️</div>
            <div>
              <div className="font-black text-lg text-amber-800 dark:text-amber-300 mb-1">اللورد بادن باول 1857–1941</div>
              <p className="text-sm text-amber-700 dark:text-amber-400 leading-relaxed">
                مؤسس الحركة الكشفية العالمية. أقام أول مخيم كشفي في <strong>جزيرة براونسي ببريطانيا 1907</strong>، ونشر كتاب «الكشافة للفتيان 1908». انتشرت الحركة لأكثر من <strong>216 دولة</strong> وتضم اليوم <strong>+50 مليون عضو</strong>. زار مصر أكثر من مرة — أبرزها بورسعيد عام <strong>1934</strong>.
              </p>
            </div>
          </motion.div>

          <Timeline items={visibleWorld} />
          <div className="text-center mt-6">
            <button onClick={() => setShowAllWorld(!showAllWorld)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-secondary hover:text-secondary/80 transition-colors">
              {showAllWorld ? <><ChevronUp className="h-4 w-4" /> عرض أقل</> : <><ChevronDown className="h-4 w-4" /> عرض الكل ({WORLD_HISTORY.length} محطة)</>}
            </button>
          </div>
        </div>
      </section>

      {/* ══ EGYPT HISTORY ══ */}
      <section id="egypt-history" className="py-16 bg-background" dir="rtl">
        <div className="container mx-auto px-4 md:px-8 max-w-3xl">
          <SectionHeader
            title="تاريخ الحركة الكشفية في مصر"
            subtitle="من الإسكندرية 1914 إلى استضافة المؤتمر العالمي 2024"
            link={{ text: "الصفحة الكاملة على egyptscouts.com", href: "https://egyptscouts.com/%D8%AA%D8%A7%D8%B1%D9%8A%D8%AE-%D8%A7%D9%84%D8%AD%D8%B1%D9%83%D8%A9-%D8%A7%D9%84%D9%83%D8%B4%D9%81%D9%8A%D8%A9-%D9%81%D9%8A-%D8%AC%D9%85%D9%87%D9%88%D8%B1%D9%8A%D8%A9-%D9%85%D8%B5%D8%B1-%D8%A7%D9%84/" }}
          />
          <Timeline items={visibleEgypt} />
          <div className="text-center mt-6">
            <button onClick={() => setShowAllEgypt(!showAllEgypt)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-secondary hover:text-secondary/80 transition-colors">
              {showAllEgypt ? <><ChevronUp className="h-4 w-4" /> عرض أقل</> : <><ChevronDown className="h-4 w-4" /> عرض الكل ({EGYPT_HISTORY.length} محطة)</>}
            </button>
          </div>
        </div>
      </section>

      {/* ══ GOALS & PRINCIPLES ══ */}
      <section id="principles" className="py-16 bg-muted/30" dir="rtl">
        <div className="container mx-auto px-4 md:px-8 max-w-5xl">
          <SectionHeader
            title="أهداف ومبادئ الكشافة"
            link={{ text: "صفحة الأهداف والمبادئ", href: "https://egyptscouts.com/%D8%A7%D9%87%D8%AF%D8%A7%D9%81-%D9%88-%D9%85%D8%A8%D8%A7%D8%AF%D8%A6-%D8%A7%D9%84%D9%83%D8%B4%D8%A7%D9%81%D8%A9/" }}
          />

          {/* Objective */}
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="bg-card border border-border rounded-2xl p-6 mb-8 text-center max-w-2xl mx-auto">
            <Target className="h-8 w-8 text-primary mx-auto mb-3" />
            <h3 className="font-black text-lg text-primary mb-2">الهدف الرئيسي (المادة 19)</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              المساهمة في تربية النشء والشباب والتأثير عليهم إيجابيًا لتحقيق ذاتهم كأفراد فاعلين وليساهموا في بناء المجتمع من خلال نظام القيم القائم على أساس الوعد والقانون للمساهمة في بناء عالم أفضل.
            </p>
          </motion.div>

          {/* 3 Main Principles */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {PRINCIPLES.map((p, i) => (
              <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i} variants={fadeUp}
                className={`border rounded-2xl p-6 ${p.color}`}>
                <div className={`${p.iconColor} mb-3`}>{p.icon}</div>
                <h3 className="font-black text-base text-foreground mb-2">{p.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{p.text}</p>
              </motion.div>
            ))}
          </div>

          {/* Community Activities */}
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1} variants={fadeUp}>
            <h3 className="font-black text-xl text-primary text-center mb-6">الأنشطة والبرامج المجتمعية</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { icon: "🌲", title: "استصلاح الصحراء", text: "زراعة أشجار واستصلاح الأراضي وبناء مجتمعات جديدة" },
                { icon: "🩸", title: "حملات التبرع بالدم", text: "حملات دورية دعماً لبنوك الدم في المستشفيات" },
                { icon: "🏥", title: "الرعاية الطبية", text: "خدمات طبية في المناطق النائية ومخيمات العمل" },
                { icon: "🔧", title: "التدريب المهني", text: "نجارة، كهرباء، سباكة وبناء مواقد موفرة للطاقة" },
                { icon: "🎓", title: "التعليم والتأهيل", text: "برامج تعليمية في المدارس والجامعات ومراكز الشباب" },
                { icon: "⛺", title: "مخيمات العمل التطوعي", text: "مخيمات جماعية للعمل على مشاريع خدمة المجتمع" },
              ].map((a, i) => (
                <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i * 0.4} variants={fadeUp}
                  className="bg-card border border-border rounded-xl p-4 hover:border-primary/20 hover:shadow-sm transition-all">
                  <div className="text-2xl mb-2">{a.icon}</div>
                  <h4 className="font-bold text-sm text-primary mb-1">{a.title}</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{a.text}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══ OATH & LAW ══ */}
      <section id="oath-law" className="py-16 bg-gradient-to-br from-green-900 to-green-700 text-white" dir="rtl">
        <div className="container mx-auto px-4 md:px-8 max-w-5xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-black mb-2">الوعد والقانون الكشفي</h2>
            <a href="https://egyptscouts.com/oathandlaw/" target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-yellow-300 hover:underline font-semibold">
              <ExternalLink className="h-3.5 w-3.5" /> egyptscouts.com/oathandlaw
            </a>
          </motion.div>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Pledge */}
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
              className="bg-white/10 border border-white/20 rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-full bg-yellow-400/20 flex items-center justify-center">
                  <Award className="h-5 w-5 text-yellow-400" />
                </div>
                <h3 className="text-xl font-black text-yellow-300">الوعد الكشفي</h3>
              </div>
              <blockquote className="text-lg leading-loose text-green-50 font-semibold border-r-4 border-yellow-400 pr-4 mb-4">
                "أَعِدُّ بشرفي أن أبذل جهدي في القيام بواجبي نحو الله ثم الوطن، وأن أساعد الناس في جميع الظروف، وأن أعمل بقانون الكشافة."
              </blockquote>
              <p className="text-sm text-green-200 leading-relaxed">
                الوعد هو التزام شخصي واجتماعي يقوم به كل شاب عند انضمامه للحركة الكشفية. كل كشاف حول العالم يُقدّم وعداً مماثلاً، مما يعزز الشعور بالوحدة والأخوة الكشفية العالمية.
              </p>

              <div className="mt-6 pt-4 border-t border-white/20">
                <div className="text-sm font-bold text-yellow-300 mb-2">أهداف الوعد والقانون</div>
                <ul className="space-y-2 text-sm text-green-100">
                  {["تعزيز العمل الجماعي والتعاون", "تنمية المسؤولية تجاه الوطن والمجتمع", "بناء نظام قيم روحي واجتماعي وشخصي"].map((t, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-yellow-400 shrink-0" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>

            {/* Law — 10 items */}
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1} variants={fadeUp}
              className="bg-white/10 border border-white/20 rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-full bg-yellow-400/20 flex items-center justify-center">
                  <BookOpen className="h-5 w-5 text-yellow-400" />
                </div>
                <h3 className="text-xl font-black text-yellow-300">قانون الكشافة — 10 بنود</h3>
              </div>
              <ul className="space-y-2.5">
                {SCOUT_OATH_LAW.map(l => (
                  <li key={l.n} className="flex items-start gap-3 text-sm">
                    <span className="shrink-0 h-6 w-6 rounded-full bg-yellow-400/30 text-yellow-300 text-xs font-black flex items-center justify-center mt-0.5">{l.n}</span>
                    <span className="text-green-100 leading-relaxed">{l.text}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══ 4 ASSOCIATIONS ══ */}
      <section id="associations" className="py-16 bg-background" dir="rtl">
        <div className="container mx-auto px-4 md:px-8">
          <SectionHeader
            title="الجمعيات الأربع المركزية"
            subtitle="كل جمعية تتمتع بالشخصية الاعتبارية المستقلة ولها فروع في محافظات مصر الـ26"
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {ASSOCIATIONS.map((a, i) => (
              <button key={a.id} onClick={() => setSelectedAssoc(a.id)}
                className="group block text-right w-full bg-card rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-border hover:border-primary/20 transition-all duration-300">
                <div className={`bg-gradient-to-br ${a.color} p-6 flex items-center justify-center text-white`}>
                  {a.icon}
                </div>
                <div className="p-5">
                  <div className="text-xs font-bold text-muted-foreground mb-1">{a.nameEn} · {a.affiliation}</div>
                  <h3 className="font-black text-base text-primary mb-2 group-hover:text-secondary transition-colors">{a.name}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{a.description}</p>
                  <div className="flex items-center gap-1 text-xs text-secondary font-semibold mt-3">
                    <span>عرض التفاصيل</span><BookOpen className="h-3 w-3" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ══ LEADERSHIP DEVELOPMENT & TRAINING ══ */}
      <section id="training" className="py-16 bg-muted/30" dir="rtl">
        <div className="container mx-auto px-4 md:px-8 max-w-4xl">
          <SectionHeader
            title="التنمية القيادية والتدريب"
            subtitle="برامج تدريبية متخصصة لبناء قادة الكشافة المصرية"
            link={{ text: "صفحة التنمية القيادية", href: "https://egyptscouts.com/%D8%A7%D9%84%D8%AA%D9%86%D9%85%D9%8A%D8%A9-%D8%A7%D9%84%D9%82%D9%8A%D8%A7%D8%AF%D9%8A%D8%A9-%D9%88%D8%A7%D9%84%D8%AA%D8%AF%D8%B1%D9%8A%D8%A8/" }}
          />
          <div className="space-y-4">
            {TRAINING_PROGRAMS.map((p, i) => (
              <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i * 0.4} variants={fadeUp}
                className="bg-card border border-border rounded-2xl p-6 flex gap-5 hover:border-primary/20 transition-colors">
                <div className="shrink-0 bg-primary/10 rounded-xl p-3 text-center min-w-[80px]">
                  <GraduationCap className="h-5 w-5 text-primary mx-auto mb-1" />
                  <div className="text-xs font-bold text-primary leading-tight">{p.date}</div>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="text-xs text-muted-foreground">{p.location}</span>
                  </div>
                  <h3 className="font-black text-base text-foreground mb-1">{p.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{p.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Scout Centers */}
          <div className="mt-12">
            <h3 className="font-black text-xl text-primary text-center mb-6">المراكز الكشفية</h3>
            <div className="grid md:grid-cols-2 gap-5">
              {[
                { icon: "🏢", name: "المركز الكشفي الدولي للقاهرة", desc: "مبنى من 6 طوابق بجوار استاد القاهرة الدولي. مقر المنطقة الكشفية العربية — يضم قاعات مؤتمرات وأماكن إقامة ويرحب بجميع المنظمات.", tags: ["مقر المنطقة الكشفية العربية", "مؤتمرات", "إقامة فندقية"] },
                { icon: "🏕️", name: "المركز الوطني السيلين (El-Seleen)", desc: "المركز الكشفي الوطني المخصص للتدريب والتخييم وإقامة البرامج الكشفية على المستوى الوطني.", tags: ["مركز تدريب وطني", "تخييم", "برامج الكشافة"] },
              ].map((c, i) => (
                <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i} variants={fadeUp}
                  className="bg-card border border-border rounded-2xl p-6">
                  <div className="text-3xl mb-3">{c.icon}</div>
                  <h4 className="font-black text-base text-primary mb-2">{c.name}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-3">{c.desc}</p>
                  <div className="flex flex-wrap gap-2">
                    {c.tags.map(t => <span key={t} className="text-xs bg-primary/10 text-primary font-medium px-2 py-0.5 rounded-full">{t}</span>)}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══ SAFEGUARDING & WELFARE ══ */}
      <section id="safeguarding" className="py-16 bg-background" dir="rtl">
        <div className="container mx-auto px-4 md:px-8 max-w-5xl">
          <SectionHeader
            title="الحماية والرفاه"
            subtitle="مسؤولية مشتركة لبناء بيئة آمنة لكل شاب وفتاة في الحركة الكشفية"
            link={{ text: "صفحة الحماية والرفاه", href: "https://egyptscouts.com/%D8%A7%D9%84%D8%AD%D9%85%D8%A7%D9%8A%D8%A9-%D9%88%D8%A7%D9%84%D8%B1%D9%81%D8%A7%D9%87/" }}
          />

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-6 mb-8 flex gap-4 items-start">
            <Shield className="h-8 w-8 text-blue-600 shrink-0 mt-1" />
            <div>
              <div className="font-black text-base text-blue-800 dark:text-blue-300 mb-2">سياسة الاتحاد للحماية من الأذى</div>
              <p className="text-sm text-blue-700 dark:text-blue-400 leading-relaxed">
                تم اعتماد تدريب الحماية من الأذى وتعزيز الرفاه كجزء أساسي من مقابلات اختيار رؤساء اللجان وأعضائها. يؤمن الاتحاد بأن القيادة الكشفية لا تقوم فقط على الكفاءة الفنية، بل على الوعي الكامل بمسؤوليات حماية الشباب وتهيئة بيئة آمنة لهم — تشمل الفضاء الرقمي.
              </p>
            </div>
          </motion.div>

          <h3 className="font-black text-lg text-primary text-center mb-6">الحماية في الفضاء الرقمي</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {DIGITAL_SAFETY.map((d, i) => (
              <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i * 0.4} variants={fadeUp}
                className="bg-card border border-border rounded-xl p-5 hover:border-blue-200 dark:hover:border-blue-800 transition-all">
                <div className="text-2xl mb-2">{d.icon}</div>
                <h4 className="font-bold text-sm text-primary mb-1">{d.title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">{d.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ NEWS ══ */}
      <section id="news" className="py-16 bg-muted/30" dir="rtl">
        <div className="container mx-auto px-4 md:px-8 max-w-4xl">
          <SectionHeader
            title="آخر الأخبار والفعاليات"
            link={{ text: "صفحة الأخبار الرسمية", href: "https://egyptscouts.com/%D8%A7%D9%84%D8%A3%D8%AE%D8%A8%D8%A7%D8%B1/" }}
          />
          <div className="space-y-4">
            {NEWS.map((n, i) => (
              <motion.a key={i} href={n.href} target="_blank" rel="noopener noreferrer"
                initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i * 0.4} variants={fadeUp}
                className="flex gap-5 items-start bg-card border border-border rounded-2xl p-6 hover:border-primary/20 hover:shadow-md transition-all group">
                <div className="shrink-0 bg-primary/10 rounded-xl p-3 text-center min-w-[72px]">
                  <Newspaper className="h-4 w-4 text-primary mx-auto mb-1" />
                  <div className="text-[10px] font-bold text-primary leading-tight">{n.date}</div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${n.badgeColor}`}>{n.badge}</span>
                  </div>
                  <h3 className="font-black text-sm text-foreground mb-1 group-hover:text-primary transition-colors">{n.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{n.desc}</p>
                </div>
                <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0 group-hover:text-primary transition-colors mt-1" />
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* ══ QUICK LINKS ══ */}
      <section className="py-10 bg-background" dir="rtl">
        <div className="container mx-auto px-4 md:px-8 max-w-4xl">
          <h3 className="font-black text-lg text-primary text-center mb-6">روابط مفيدة من egyptscouts.com</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { icon: "❓", label: "الأسئلة الشائعة", href: "https://egyptscouts.com/%D8%A7%D8%B3%D8%A6%D9%84%D8%A9-%D8%A7%D9%84%D8%B4%D8%A7%D8%A6%D8%B9%D8%A9/" },
              { icon: "👥", label: "مجموعات الكشافة والمرشدات", href: "https://egyptscouts.com/%D8%A7%D9%84%D9%85%D8%AC%D9%85%D9%88%D8%B9%D8%A7%D8%AA/" },
              { icon: "📋", label: "القوانين واللوائح", href: "https://egyptscouts.com/%D8%A7%D9%84%D9%82%D9%88%D8%A7%D9%86%D9%8A%D9%86-%D9%88%D8%A7%D9%84%D9%84%D9%88%D8%A7%D8%A6%D8%AD/" },
              { icon: "🌐", label: "النسخة الإنجليزية", href: "https://egyptscouts.com/en/%D8%A7%D9%84%D8%A7%D8%AA%D8%AD%D8%A7%D8%AF-%D8%A7%D9%84%D8%B9%D8%A7%D9%85-%D9%84%D9%84%D9%83%D8%B4%D8%A7%D9%81%D8%A9-%D9%88-%D8%A7%D9%84%D9%85%D8%B1%D8%B4%D8%AF%D8%A7%D8%AA-%D9%85%D8%B5%D8%B1-engl/" },
              { icon: "📰", label: "أخبار الاتحاد", href: "https://egyptscouts.com/%D8%A7%D9%84%D8%A3%D8%AE%D8%A8%D8%A7%D8%B1/" },
              { icon: "✍️", label: "اشترك في الكشافة", href: "https://egyptscouts.com/%D8%A7%D8%B4%D8%AA%D8%B1%D9%83-%D9%81%D9%8A-%D8%A7%D9%84%D9%83%D8%B4%D8%A7%D9%81%D8%A9/" },
            ].map((l, i) => (
              <motion.a key={i} href={l.href} target="_blank" rel="noopener noreferrer"
                initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i * 0.3} variants={fadeUp}
                className="flex items-center gap-3 bg-card border border-border rounded-xl p-4 hover:border-primary/30 hover:shadow-md transition-all group">
                <span className="text-xl">{l.icon}</span>
                <span className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors flex-1">{l.label}</span>
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CONTACT ══ */}
      <section id="contact" className="py-16 bg-muted/30" dir="rtl">
        <div className="container mx-auto px-4 md:px-8 max-w-4xl">
          <SectionHeader title="بيانات التواصل" />
          <div className="grid md:grid-cols-2 gap-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
              className="bg-card border border-border rounded-2xl p-8 space-y-5">
              {[
                { icon: <MapPin className="h-5 w-5 text-primary" />, label: "العنوان", content: <span className="text-sm text-muted-foreground">5 شارع شنن، متفرع من شارع الجلاء، القاهرة — مصر</span> },
                { icon: <Phone className="h-5 w-5 text-primary" />, label: "تليفون", content: <span className="text-sm text-muted-foreground" dir="ltr">+20 2 2576 6312<br />+20 2 2577 9097</span> },
                { icon: <Printer className="h-5 w-5 text-primary" />, label: "فاكس", content: <span className="text-sm text-muted-foreground" dir="ltr">+20 2 2576 4422</span> },
                { icon: <Mail className="h-5 w-5 text-primary" />, label: "بريد إلكتروني", content: <><a href="mailto:BSE@EgyptScouts.org" className="text-sm text-secondary hover:underline block">BSE@EgyptScouts.org</a><a href="mailto:egyptgirlguides@gmail.com" className="text-sm text-secondary hover:underline block">egyptgirlguides@gmail.com</a></> },
              ].map((r, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">{r.icon}</div>
                  <div><div className="font-bold text-sm text-primary mb-1">{r.label}</div>{r.content}</div>
                </div>
              ))}
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1} variants={fadeUp}
              className="bg-card border border-border rounded-2xl p-8">
              <h3 className="font-black text-lg text-primary mb-5">الروابط الرسمية</h3>
              <div className="space-y-3">
                {[
                  { icon: <Globe className="h-5 w-5" />, label: "الموقع الرسمي", href: "https://egyptscouts.com", text: "egyptscouts.com" },
                  { icon: <Share2 className="h-5 w-5" />, label: "فيسبوك", href: "https://www.facebook.com/egyptscouts.org/", text: "~45,800 متابع" },
                  { icon: <Share2 className="h-5 w-5" />, label: "لينكدإن", href: "https://www.linkedin.com/company/egyptscouts", text: "Egyptian Federation for Scouts" },
                ].map((l, i) => (
                  <a key={i} href={l.href} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted transition-colors group">
                    <div className="h-10 w-10 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary shrink-0">{l.icon}</div>
                    <div className="flex-1">
                      <div className="font-bold text-sm text-foreground group-hover:text-primary">{l.label}</div>
                      <div className="text-xs text-muted-foreground">{l.text}</div>
                    </div>
                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                  </a>
                ))}
              </div>
              <div className="mt-5 pt-5 border-t border-border">
                <a href="https://egyptscouts.com/%D8%A7%D8%B4%D8%AA%D8%B1%D9%83-%D9%81%D9%8A-%D8%A7%D9%84%D9%83%D8%B4%D8%A7%D9%81%D8%A9/" target="_blank" rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-xl transition-colors">
                  <Users className="h-5 w-5" /> انضم إلى الكشافة المصرية
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══ FOOTER NOTE ══ */}
      <div className="py-8 bg-background border-t border-border text-center" dir="rtl">
        <p className="text-xs text-muted-foreground">
          جميع المعلومات مصدرها الموقع الرسمي للاتحاد العام للكشافة والمرشدات —{" "}
          <a href="https://egyptscouts.com" target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline font-semibold">egyptscouts.com</a>
        </p>
      </div>

      {/* Association Details Modal */}
      <AnimatePresence>
        {selectedAssoc && activeAssoc && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 overflow-y-auto">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedAssoc(null)}
              className="fixed inset-0 bg-background/80 backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="relative w-full max-w-4xl bg-card border border-border rounded-3xl shadow-2xl overflow-hidden z-10 my-8"
              dir="rtl"
            >
              {/* Top Colored Bar / Header */}
              <div className={`bg-gradient-to-r ${activeAssoc.color} p-6 md:p-8 text-white relative`}>
                <button
                  onClick={() => setSelectedAssoc(null)}
                  className="absolute top-6 left-6 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
                  aria-label="إغلاق"
                >
                  <X className="h-5 w-5" />
                </button>
                <div className="text-xs font-bold text-white/80 mb-1">{activeAssoc.nameEn} · {activeAssoc.affiliation}</div>
                <h2 className="text-2xl md:text-3xl font-black">{activeAssoc.name}</h2>
                <div className="mt-2 text-xs bg-white/20 inline-block px-3 py-1 rounded-full font-semibold">تأسست عام {activeAssoc.established}</div>
              </div>

              {/* Modal Body */}
              <div className="p-6 md:p-8 space-y-8 max-h-[70vh] overflow-y-auto">
                {/* Overview */}
                <div>
                  <h3 className="text-lg font-black text-primary mb-3 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-primary" /> نبذة تعريفية
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                    {activeAssoc.overview}
                  </p>
                </div>

                {/* Goals & Uniform */}
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Goals */}
                  <div className="bg-muted/40 border border-border rounded-2xl p-5">
                    <h3 className="text-base font-black text-primary mb-3 flex items-center gap-2">
                      <Target className="h-5 w-5 text-secondary" /> أهداف الجمعية الرئيسية
                    </h3>
                    <ul className="space-y-2.5">
                      {activeAssoc.goals.map((goal, idx) => (
                        <li key={idx} className="flex gap-2 text-xs text-muted-foreground font-medium">
                          <span className="shrink-0 h-5 w-5 rounded-full bg-secondary/15 text-secondary text-[10px] font-black flex items-center justify-center mt-0.5">{idx + 1}</span>
                          <span className="leading-relaxed">{goal}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Uniform */}
                  <div className="bg-muted/40 border border-border rounded-2xl p-5 flex flex-col justify-between">
                    <div>
                      <h3 className="text-base font-black text-primary mb-3 flex items-center gap-2">
                        <Award className="h-5 w-5 text-secondary" /> الزي الرسمي والتقاليد
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                        {activeAssoc.uniform}
                      </p>
                    </div>
                    <div className="mt-4 p-3 bg-card border border-border rounded-xl flex items-center gap-3">
                      <div className="text-2xl">🥋</div>
                      <div className="text-[10px] text-muted-foreground leading-normal">يعد الزي الكشفي رمزاً للالتزام والانتماء، ويختلف تصميمه وتفاصيله المعتمدة من جمعية لأخرى تبعاً لطبيعة نشاطها.</div>
                    </div>
                  </div>
                </div>

                {/* Stages */}
                <div>
                  <h3 className="text-lg font-black text-primary mb-4 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-primary" /> المراحل السنية والتربوية
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {activeAssoc.stages.map((stage, idx) => (
                      <div key={idx} className="bg-card border border-border rounded-2xl p-4 hover:border-primary/20 transition-colors">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-black text-primary">{stage.name}</span>
                          <span className="text-[10px] bg-secondary/10 text-secondary font-bold px-2 py-0.5 rounded-full">{stage.age}</span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed font-medium">{stage.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Activities */}
                <div>
                  <h3 className="text-lg font-black text-primary mb-3 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-primary" /> الأنشطة والبرامج المتخصصة
                  </h3>
                  <div className="grid sm:grid-cols-3 gap-4">
                    {activeAssoc.activities.map((act, idx) => (
                      <div key={idx} className="bg-muted/30 border border-border rounded-xl p-4 flex gap-3 items-start">
                        <span className="text-lg shrink-0">✨</span>
                        <p className="text-xs font-semibold text-muted-foreground leading-relaxed">{act}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 md:p-6 border-t border-border bg-muted/20 flex justify-end">
                <button
                  onClick={() => setSelectedAssoc(null)}
                  className="px-6 py-2.5 bg-primary text-white font-bold rounded-xl hover:bg-primary/95 transition-colors text-sm"
                >
                  إغلاق التفاصيل
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </SiteLayout>
  );
}
