"use client";

/**
 * PROTOTYPE — proposed new admin design (mock data only, no backend).
 * Direction: light hairline shell (Linear/Ashby-style ATS), dense candidate
 * table + board, candidate drawer, ⌘K palette, AR/FR with short mobile
 * labels. Everything here is disposable demo code under .proto styles;
 * it does not touch the live admin pages or data.
 */
import { useEffect, useMemo, useState } from "react";

type Lang = "ar" | "fr";
type View = "dashboard" | "candidates" | "interviews" | "jobs" | "settings";
type Tab = "form" | "eval" | "track";
type Bi = Record<Lang, string>;

const ICON = {
  home: "M3 11l9-8 9 8v10h-6v-6H9v6H3z",
  list: "M6 3h9l4 4v14H6zM9 12h7M9 16h7",
  cal: "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",
  jobs: "M4 8h16v12H4zM9 8V4h6v4",
  shield: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z",
  search: "M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15.5 15.5L20 20",
  bell: "M6 16v-5a6 6 0 1 1 12 0v5l1.5 3h-15zM10 21a2 2 0 0 0 4 0",
  phone: "M5 3h4l2 5-3 2c1.5 3 3 4.5 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2",
  chat: "M4 5h16v12H9l-5 4z",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  x: "M6 6l12 12M18 6L6 18",
  download: "M12 4v11M7 11l5 5 5-5M5 20h14",
  table: "M4 5h16v14H4zM4 10h16M10 10v9M16 10v9",
  board: "M5 4h4v16H5zM11 4h4v10h-4zM17 4h3v13h-3z",
  plus: "M12 5v14M5 12h14",
  file: "M6 3h9l4 4v14H6zM15 3v4h4",
  pin: "M12 21s-6-5.5-6-10a6 6 0 1 1 12 0c0 4.5-6 10-6 10zM12 13a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  userPlus: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M16 11h6",
  check: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9 12l2 2 4-4",
  trendUp: "M22 7l-8.5 8.5-5-5L2 17M16 7h6v6",
  trendDown: "M22 17L13.5 8.5l-5 5L2 7M16 17h6v-6",
  sliders: "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4",
  moon: "M20 13.5A8 8 0 1 1 10.5 4a6.5 6.5 0 0 0 9.5 9.5z",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  smartphone: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM12 18h.01",
  monitor: "M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM2 20h20M12 16v4",
} as const;
type IconName = keyof typeof ICON;

function Ico({ name, sm }: { name: IconName; sm?: boolean }) {
  return (
    <svg className={sm ? "pt-icon-sm" : "pt-icon"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICON[name]} />
    </svg>
  );
}

const T = {
  ar: {
    mockNote: "معاينة تصميم — بيانات تجريبية، ليست بيانات حقيقية. الإدمن الحالي لم يتغيّر.",
    searchPh: "ابحث عن مرشّح، وظيفة، صفحة…",
    newJob: "وظيفة جديدة",
    nav: { menu: "الرئيسية", main: "القائمة الرئيسية", dashboard: "لوحة التحكم", candidates: "طلبات الترشح", interviews: "المقابلات المجدولة", jobs: "الوظائف المفتوحة", rights: "الصلاحيات والإعدادات" },
    team: "فريق التوظيف",
    adminRole: "مدير النظام",
    hello: "مرحباً ياسين",
    helloSub: (n: number) => `${n} طلبات تنتظر أول قراءة · المنستير`,
    kpi: { total: "كل الترشّحات", fresh: "جديدة", interview: "في مقابلة", accepted: "مقبولة" },
    funnel: "تقدّم التوظيف",
    toProcess: "للمعالجة الآن",
    upcoming: "المقابلات القادمة",
    viewAll: "عرض الكل",
    stages: ["جديد", "قيد الدراسة", "مقابلة", "مقبول", "مرفوض"],
    appsTitle: "طلبات الترشّح",
    appsSub: "ابحث، فلتر، وانقر أي مرشّح لفتح ملفّه في اللوحة الجانبية.",
    exportCsv: "تصدير CSV",
    searchCand: "ابحث بالاسم أو الوظيفة أو المدينة…",
    all: "الكل",
    listView: "قائمة",
    boardView: "مسار",
    cols: { cand: "المرشّح", job: "الوظيفة", city: "المدينة", exp: "الخبرة", date: "التاريخ", stage: "المرحلة", score: "النقاط" },
    emptyCand: "لا توجد طلبات بهذه المعايير.",
    byJob: "الطلبات حسب الوظيفة",
    applicants: "مرشّح",
    published: "منشورة",
    call: "اتصال",
    whatsapp: "واتساب",
    write: "مراسلة",
    tabs: { form: "الاستمارة", eval: "التقييم", track: "المتابعة" },
    fields: { job: "الوظيفة", exp: "الخبرة", city: "مكان الإقامة", phone: "الهاتف", email: "البريد الإلكتروني" },
    presentation: "التقديم",
    cv: "السيرة الذاتية",
    openCv: "فتح السيرة الذاتية (PDF)",
    criteria: ["الخبرة", "التواصل", "الدافعية", "الملاءمة مع المنصب"],
    overall: "المعدّل العام",
    evalHint: "انقر على الأزرار للتقييم — يتحوّل المعدّل تلقائياً.",
    decision: "القرار",
    toInterview: "نقل للمقابلة",
    accept: "قبول",
    reject: "رفض",
    updated: "تم حفظ القرار وتحديث المرحلة ✓",
    trackEntries: (d: string): [string, string][] => [
      ["تم استلام الطلب", d],
      ["نُقل إلى قيد الدراسة", "اليوم 10:15"],
      ["أُضيف تقييم أولي", "اليوم 11:02"],
    ],
    intTitle: "المقابلات المجدولة",
    intSub: "أقرب المواعيد أولاً — النقر على أي موعد يفتح ملف المرشّح.",
    jobsTitle: "الوظائف المفتوحة",
    jobsSub: "عدد الترشّحات لكل منصب، محسوب من البيانات التجريبية.",
    rightsTitle: "الصلاحيات والإعدادات",
    rightsSub: "نموذج الأدوار كما سيظهر في التصميم الجديد.",
    palettePh: "ابحث عن صفحة أو مرشّح…",
    paletteNav: "تنقّل",
    paletteCand: "المرشّحون",
    noResult: "لا توجد نتيجة",
    roles: [
      { name: "مدير النظام", desc: "صلاحيات كاملة: الوظائف، الفريق، التصدير، والإعدادات.", members: 2, perms: ["إنشاء وتعديل الوظائف", "إدارة الفريق والأدوار", "تصدير البيانات", "حذف الطلبات"] },
      { name: "مسيّر التوظيف", desc: "يعالج الترشّحات يومياً: تقييم، مقابلات، وقرارات.", members: 4, perms: ["تغيير المراحل", "تقييم المرشّحين", "جدولة المقابلات", "تصدير محدود"] },
      { name: "مشاهدة فقط", desc: "اطّلاع على التقارير والقوائم دون أي تعديل.", members: 3, perms: ["عرض الطلبات", "عرض الإحصائيات"] },
    ],
    membersCount: (n: number) => `${n} أعضاء`,
    quickCreate: "إنشاء سريع",
    suggestTitle: "عندك فكرة؟",
    suggestText: "اقترح تحسيناً على لوحة التحكم وسنضيفه في النسخة القادمة.",
    prefsTitle: "التفضيلات",
    prefsSub: "خصّص مظهر لوحة التحكم حسب ذوقك.",
    themePreset: "ثيم القالب",
    fonts: "الخط",
    themeMode: "وضع الثيم",
    light: "فاتح", dark: "داكن", system: "النظام",
    pageLayout: "تخطيط الصفحة",
    centered: "مُركّز", full: "كامل العرض",
    navbarBehavior: "سلوك الشريط العلوي",
    sticky: "ثابت", scrollNav: "يتحرك",
    sidebarStyle: "نمط الشريط الجانبي",
    inset: "Inset", floating: "Floating", sidebarStyleName: "Sidebar",
    collapseMode: "وضع الطيّ",
    iconMode: "أيقونات", offCanvas: "Off-canvas",
    restoreDefaults: "إعادة الافتراضي",
    activityTitle: "نشاط الترشّحات",
    activitySub: "الترشّحات الجديدة خلال آخر 30 يوماً",
    viewReport: "عرض التقرير",
    seriesNew: "طلبات جديدة",
    seriesReview: "قيد الدراسة",
    chartLabels: ["قبل 30 يوماً", "قبل 25", "قبل 20", "قبل 15", "قبل 10", "قبل 5", "اليوم"],
    kpiSubs: ["مجموع الترشّحات منذ الإطلاق", "تنتظر أول قراءة", "مقابلات مجدولة قادمة", "عروض مقبولة من الكل"],
    userEmail: "yassine@click26.tn",
    deviceMobile: "عرض الهاتف",
    deviceDesktop: "عرض الحاسوب",
    mOverview: "نظرة عامة",
    mPeriod: (d: number) => `آخر ${d} يوم`,
    mVs: "مقارنة بالشهر الماضي",
    mToday: (n: number) => `${n} طلبات جديدة اليوم!`,
    mNewLeads: "ترشّحات جديدة",
    mNetwork: "المرشّحون",
    mInc1: "+9.1% هذا الأسبوع",
    mInc2: "+12.1% هذا الأسبوع",
    mInc3: "+12% هذا الأسبوع",
    mQuick: "إجراءات سريعة",
    qaNew: "مرشّح جديد",
    qaNote: "ملاحظة",
    qaMail: "إرسال بريد",
    qaAct: "تسجيل نشاط",
  },
  fr: {
    mockNote: "Aperçu design — données fictives, l'admin actuel n'a pas changé.",
    searchPh: "Rechercher un candidat, un poste, une page…",
    newJob: "Nouveau poste",
    nav: { menu: "Accueil", main: "Menu principal", dashboard: "Tableau de bord", candidates: "Candidatures", interviews: "Entretiens planifiés", jobs: "Offres ouvertes", rights: "Droits et paramètres" },
    team: "Équipe recrutement",
    adminRole: "Administrateur",
    hello: "Bonjour Yassine",
    helloSub: (n: number) => `${n} candidatures en attente de première lecture · Monastir`,
    kpi: { total: "Total candidatures", fresh: "Nouvelles", interview: "En entretien", accepted: "Acceptées" },
    funnel: "Avancement du recrutement",
    toProcess: "À traiter maintenant",
    upcoming: "Entretiens à venir",
    viewAll: "Tout voir",
    stages: ["Nouveau", "En examen", "Entretien", "Accepté", "Refusé"],
    appsTitle: "Candidatures",
    appsSub: "Recherchez, filtrez, puis cliquez un candidat pour ouvrir son dossier latéral.",
    exportCsv: "Exporter CSV",
    searchCand: "Nom, poste ou ville…",
    all: "Tout",
    listView: "Liste",
    boardView: "Pipeline",
    cols: { cand: "Candidat", job: "Poste", city: "Ville", exp: "Expérience", date: "Date", stage: "Étape", score: "Score" },
    emptyCand: "Aucune candidature avec ces critères.",
    byJob: "Candidatures par poste",
    applicants: "candidats",
    published: "Publiée",
    call: "Appeler",
    whatsapp: "WhatsApp",
    write: "Écrire",
    tabs: { form: "Formulaire", eval: "Évaluation", track: "Suivi" },
    fields: { job: "Poste", exp: "Expérience", city: "Résidence", phone: "Téléphone", email: "E-mail" },
    presentation: "Présentation",
    cv: "CV",
    openCv: "Ouvrir le CV (PDF)",
    criteria: ["Expérience", "Communication", "Motivation", "Adéquation au poste"],
    overall: "Moyenne générale",
    evalHint: "Cliquez les boutons pour noter — la moyenne se met à jour.",
    decision: "Décision",
    toInterview: "Passer en entretien",
    accept: "Accepter",
    reject: "Refuser",
    updated: "Décision enregistrée, étape mise à jour ✓",
    trackEntries: (d: string): [string, string][] => [
      ["Candidature reçue", d],
      ["Passée en examen", "Aujourd'hui 10:15"],
      ["Première évaluation ajoutée", "Aujourd'hui 11:02"],
    ],
    intTitle: "Entretiens planifiés",
    intSub: "Les plus proches d'abord — cliquez un rendez-vous pour ouvrir le dossier.",
    jobsTitle: "Offres ouvertes",
    jobsSub: "Nombre de candidatures par poste, calculé sur les données fictives.",
    rightsTitle: "Droits et paramètres",
    rightsSub: "Aperçu des rôles dans le nouveau design.",
    palettePh: "Rechercher une page ou un candidat…",
    paletteNav: "Navigation",
    paletteCand: "Candidats",
    noResult: "Aucun résultat",
    roles: [
      { name: "Administrateur", desc: "Accès complet : postes, équipe, export et paramètres.", members: 2, perms: ["Créer et modifier les postes", "Gérer l'équipe et les rôles", "Exporter les données", "Supprimer les candidatures"] },
      { name: "Recruteur", desc: "Traite les candidatures au quotidien : évaluation, entretiens, décisions.", members: 4, perms: ["Changer les étapes", "Évaluer les candidats", "Planifier les entretiens", "Export limité"] },
      { name: "Lecture seule", desc: "Consultation des rapports et des listes, sans modification.", members: 3, perms: ["Voir les candidatures", "Voir les statistiques"] },
    ],
    membersCount: (n: number) => `${n} membres`,
    quickCreate: "Quick Create",
    suggestTitle: "Have something in mind?",
    suggestText: "Suggest a feature or improvement and we'll add it in the next version.",
    prefsTitle: "Preferences",
    prefsSub: "Customize your dashboard layout preferences.",
    themePreset: "Theme Preset",
    fonts: "Fonts",
    themeMode: "Theme Mode",
    light: "Light", dark: "Dark", system: "System",
    pageLayout: "Page Layout",
    centered: "Centered", full: "Full Width",
    navbarBehavior: "Navbar Behavior",
    sticky: "Sticky", scrollNav: "Scroll",
    sidebarStyle: "Sidebar Style",
    inset: "Inset", floating: "Floating", sidebarStyleName: "Sidebar",
    collapseMode: "Sidebar Collapse Mode",
    iconMode: "Icon", offCanvas: "Off-canvas",
    restoreDefaults: "Restore Defaults",
    activityTitle: "Application activity",
    activitySub: "New applications for the last 30 days",
    viewReport: "View report",
    seriesNew: "New applications",
    seriesReview: "In review",
    chartLabels: ["30 days ago", "25", "20", "15", "10", "5", "Today"],
    kpiSubs: ["Total since launch", "Waiting for first reading", "Upcoming scheduled interviews", "Accepted offers overall"],
    userEmail: "yassine@click26.tn",
    deviceMobile: "Mobile view",
    deviceDesktop: "Desktop view",
    mOverview: "Overview",
    mPeriod: (d: number) => `Last ${d} days`,
    mVs: "vs last month",
    mToday: (n: number) => `${n} nouvelles candidatures aujourd'hui !`,
    mNewLeads: "Nouvelles candidatures",
    mNetwork: "Candidats",
    mInc1: "+9.1% this week",
    mInc2: "+12.1% this week",
    mInc3: "+12% this week",
    mQuick: "Actions rapides",
    qaNew: "Nouveau candidat",
    qaNote: "Ajouter une note",
    qaMail: "Send email",
    qaAct: "Log activity",
  },
} as const;

type Stage = 0 | 1 | 2 | 3 | 4;
interface Candidate {
  id: string; ref: string; name: string; phone: string; email: string; stage: Stage;
  job: Bi; city: Bi; exp: Bi; date: Bi; present: string; place: Bi; when: Bi;
  evals: [number, number, number, number];
}
const SEED: Candidate[] = [
  { id: "c1", ref: "C26-2701", name: "أحمد بن سالم", phone: "+216 98 412 770", email: "ahmed.bensalem@gmail.com", stage: 0, job: { ar: "سائق توصيل", fr: "Chauffeur livreur" }, city: { ar: "المنستير", fr: "Monastir" }, exp: { ar: "3 – 5 سنوات", fr: "3 – 5 ans" }, date: { ar: "اليوم 09:41", fr: "Aujourd'hui 09:41" }, present: "سائق توصيل بخبرة أربع سنوات في التجارة الإلكترونية، أعرف جيداً طرق المنستير والساحل وأحرص على احترام مواعيد التسليم.", place: { ar: "مكتب المنستير", fr: "Bureau Monastir" }, when: { ar: "الخميس 10:00", fr: "Jeudi 10:00" }, evals: [0, 0, 0, 0] },
  { id: "c2", ref: "C26-2698", name: "مريم الطرابلسي", phone: "+216 55 208 114", email: "maryem.trabelsi@outlook.com", stage: 1, job: { ar: "مسؤولة خدمة الحرفاء", fr: "Chargée relation client" }, city: { ar: "سوسة", fr: "Sousse" }, exp: { ar: "1 – 2 سنة", fr: "1 – 2 ans" }, date: { ar: "اليوم 08:17", fr: "Aujourd'hui 08:17" }, present: "متخرّجة حديثاً في التسويق، اشتغلت في خدمة الحرفاء عن بُعد لمدة سنة، وأجيد العربية والفرنسية.", place: { ar: "مكتب سوسة", fr: "Bureau Sousse" }, when: { ar: "الجمعة 11:30", fr: "Vendredi 11:30" }, evals: [3, 4, 4, 3] },
  { id: "c3", ref: "C26-2691", name: "يوسف الحمداوي", phone: "+216 22 764 390", email: "youssef.hamdaoui@gmail.com", stage: 2, job: { ar: "أمين مخزن لوجستيك", fr: "Magasinier logistique" }, city: { ar: "المنستير", fr: "Monastir" }, exp: { ar: "5 سنوات+", fr: "5 ans et +" }, date: { ar: "أمس 16:03", fr: "Hier 16:03" }, present: "أمين مخزن في شركة توزيع بالساحل منذ خمس سنوات. أتحكّم في الجرد وأنظمة التخزين، وشهادة رافعة شوكية سارية.", place: { ar: "مستودع المنستير", fr: "Entrepôt Monastir" }, when: { ar: "غداً 09:00", fr: "Demain 09:00" }, evals: [5, 3, 4, 5] },
  { id: "c4", ref: "C26-2684", name: "سارة بن عمر", phone: "+216 97 331 058", email: "sara.benomar@gmail.com", stage: 2, job: { ar: "مسؤولة خدمة الحرفاء", fr: "Chargée relation client" }, city: { ar: "تونس", fr: "Tunis" }, exp: { ar: "3 – 5 سنوات", fr: "3 – 5 ans" }, date: { ar: "أمس 13:26", fr: "Hier 13:26" }, present: "ثلاث سنوات في مراكز الاتصال، تخصص في معالجة الشكاوى وحلّ المشاكل بسرعة مع الحفاظ على رضا الحريف.", place: { ar: "عن بُعد — فيديو", fr: "Visio" }, when: { ar: "غداً 14:00", fr: "Demain 14:00" }, evals: [4, 5, 4, 4] },
  { id: "c5", ref: "C26-2677", name: "محمد النّفزي", phone: "+216 20 915 442", email: "mohamed.nefzi@gmail.com", stage: 3, job: { ar: "سائق شاحنة", fr: "Chauffeur poids lourd" }, city: { ar: "صفاقس", fr: "Sfax" }, exp: { ar: "5 سنوات+", fr: "5 ans et +" }, date: { ar: "قبل يومين", fr: "Il y a 2 jours" }, present: "سائق شاحنة بخبرة سبع سنوات في النقل بين المدن، رخصة قيادة سارية وسجلّ نظيف بدون حوادث.", place: { ar: "مكتب صفاقس", fr: "Bureau Sfax" }, when: { ar: "تم الإجراء", fr: "Effectué" }, evals: [5, 4, 5, 5] },
  { id: "c6", ref: "C26-2670", name: "نور الهدى قاسم", phone: "+216 58 640 227", email: "nour.kacem@outlook.com", stage: 1, job: { ar: "محضّرة طلبات", fr: "Préparatrice de commandes" }, city: { ar: "نابل", fr: "Nabeul" }, exp: { ar: "أقل من سنة", fr: "Moins d'un an" }, date: { ar: "قبل يومين", fr: "Il y a 2 jours" }, present: "اشتغلت في التغليف والتحضير في مصنع بالحمّامات، سريعة ودقيقة في العمل ومتوفرة للعمل بنظام المناوبة.", place: { ar: "مستودع المنستير", fr: "Entrepôt Monastir" }, when: { ar: "الجمعة 09:30", fr: "Vendredi 09:30" }, evals: [2, 3, 4, 3] },
  { id: "c7", ref: "C26-2663", name: "خالد العيادي", phone: "+216 98 502 881", email: "khaled.ayadi@gmail.com", stage: 0, job: { ar: "مندوب مبيعات", fr: "Commercial terrain" }, city: { ar: "المنستير", fr: "Monastir" }, exp: { ar: "1 – 2 سنة", fr: "1 – 2 ans" }, date: { ar: "قبل 3 أيام", fr: "Il y a 3 jours" }, present: "مندوب مبيعات ميداني، أغطّي محلات الساحل وأملك سيارة شخصية. أبحث عن تحدّي جديد في التجارة الإلكترونية.", place: { ar: "مكتب المنستير", fr: "Bureau Monastir" }, when: { ar: "الخميس 15:00", fr: "Jeudi 15:00" }, evals: [0, 0, 0, 0] },
  { id: "c8", ref: "C26-2655", name: "فاطمة الزهراء مرزوقي", phone: "+216 55 117 306", email: "fatma.marzouki@gmail.com", stage: 4, job: { ar: "محضّرة طلبات", fr: "Préparatrice de commandes" }, city: { ar: "سوسة", fr: "Sousse" }, exp: { ar: "1 – 2 سنة", fr: "1 – 2 ans" }, date: { ar: "قبل 4 أيام", fr: "Il y a 4 jours" }, present: "خبرة سنة في تحضير الطلبات، غير متوفرة للمناوبة الليلية حالياً.", place: { ar: "—", fr: "—" }, when: { ar: "—", fr: "—" }, evals: [3, 3, 2, 2] },
  { id: "c9", ref: "C26-2649", name: "أمين الشريف", phone: "+216 22 408 693", email: "Amine.cherif@gmail.com", stage: 2, job: { ar: "سائق توصيل", fr: "Chauffeur livreur" }, city: { ar: "بن عروس", fr: "Ben Arous" }, exp: { ar: "3 – 5 سنوات", fr: "3 – 5 ans" }, date: { ar: "قبل 4 أيام", fr: "Il y a 4 jours" }, present: "سائق توصيل في العاصمة الكبرى، أعرف الأحياء والطرق المختصرة، ونسبة تسليم في الوقت تجاوزت 98%.", place: { ar: "مكتب تونس", fr: "Bureau Tunis" }, when: { ar: "الاثنين 09:00", fr: "Lundi 09:00" }, evals: [4, 4, 3, 4] },
  { id: "c10", ref: "C26-2640", name: "هالة بن يوسف", phone: "+216 97 226 510", email: "hala.benyoussef@gmail.com", stage: 1, job: { ar: "أمين مخزن لوجستيك", fr: "Magasinier logistique" }, city: { ar: "المنستير", fr: "Monastir" }, exp: { ar: "3 – 5 سنوات", fr: "3 – 5 ans" }, date: { ar: "قبل 5 أيام", fr: "Il y a 5 jours" }, present: "أعمل حالياً في لوجستيك التوزيع بالمنستير، أبحث عن فريق أكثر تنظيماً ومسار تطوّر أوضح.", place: { ar: "مستودع المنستير", fr: "Entrepôt Monastir" }, when: { ar: "الثلاثاء 10:30", fr: "Mardi 10:30" }, evals: [4, 3, 3, 4] },
];

const AV_COLORS = ["#101c36", "#1173c9", "#147a4d", "#9a5b00", "#5b4bc4", "#b3352f", "#0e7490", "#6d28d9"];
function avColor(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AV_COLORS[h % AV_COLORS.length];
}
function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "•";
}
const CHART_NEW = [4, 6, 5, 8, 7, 10, 9, 12, 8, 7, 11, 13, 10, 9, 14, 12, 10, 13, 15, 11, 12, 14, 13, 16, 12, 14, 15, 13, 17, 15];
const CHART_REVIEW = [3, 4, 4, 5, 4, 6, 5, 6, 5, 5, 6, 7, 6, 6, 7, 6, 7, 7, 6, 8, 7, 7, 8, 7, 8, 8, 7, 8, 9, 8];
function AreaChart() {
  const W = 720, H = 240, PAD = 10;
  const max = Math.max(...CHART_NEW, ...CHART_REVIEW) * 1.15;
  const line = (data: number[]) => data.map((v, i) => `${(((i / (data.length - 1)) * (W - PAD * 2)) + PAD).toFixed(1)},${(H - PAD - (v / max) * (H - PAD * 2)).toFixed(1)}`).join(" ");
  return (
    <svg className="pt-chart-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <polygon points={`${line(CHART_NEW)} ${W - PAD},${H} ${PAD},${H}`} fill="currentColor" opacity="0.07" />
      <polyline points={line(CHART_REVIEW)} fill="none" stroke="#a3a3a3" strokeWidth="1.6" strokeDasharray="5 5" />
      <polyline points={line(CHART_NEW)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
function PrefSeg<T extends string>({ value, options, onChange }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="pt-pref-seg">
      {options.map((o) => (
        <button key={o.v} type="button" className={value === o.v ? "on" : ""} onClick={() => onChange(o.v)} aria-pressed={value === o.v}>{o.label}</button>
      ))}
    </div>
  );
}
function Stars({ score }: { score: number }) {
  const n = Math.max(0, Math.min(5, Math.round(score)));
  return <span className="pt-stars" aria-label={`${score.toFixed ? score.toFixed(1) : score}/5`}>{"★".repeat(n)}<span className="off">{"★".repeat(5 - n)}</span></span>;
}

export default function Prototype() {
  const [lang, setLang] = useState<Lang>("ar");
  const t = T[lang];
  const [view, setView] = useState<View>("dashboard");
  const [cands, setCands] = useState<Candidate[]>(SEED);
  const [evals, setEvals] = useState<Record<string, [number, number, number, number]>>(() => Object.fromEntries(SEED.map((c) => [c.id, c.evals])));
  const [stageFilter, setStageFilter] = useState<Stage | null>(null);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"list" | "board">("list");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("form");
  const [savedMsg, setSavedMsg] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQ, setPaletteQ] = useState("");
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [themeMode, setThemeMode] = useState<"light" | "dark" | "system">("light");
  const [pageLayout, setPageLayout] = useState<"centered" | "full">("centered");
  const [navbarMode, setNavbarMode] = useState<"sticky" | "scroll">("sticky");
  const [sideStyle, setSideStyle] = useState<"sidebar" | "inset" | "floating">("sidebar");
  const [collapse, setCollapse] = useState<"icon" | "offcanvas">("offcanvas");
  const [fontChoice, setFontChoice] = useState<"c26" | "system">("c26");
  const [periodDays, setPeriodDays] = useState(30);
  const [forceMobile, setForceMobile] = useState(false);
  const resetPrefs = () => { setThemeMode("light"); setPageLayout("centered"); setNavbarMode("sticky"); setSideStyle("sidebar"); setCollapse("offcanvas"); setFontChoice("c26"); };

  const counts = useMemo(() => [0, 1, 2, 3, 4].map((s) => cands.filter((c) => c.stage === s).length), [cands]);
  const newCount = counts[0] ?? 0;
  const selected = cands.find((c) => c.id === selectedId) ?? null;
  const scoreOf = (c: Candidate) => {
    const e = evals[c.id] ?? c.evals;
    const rated = e.filter((v) => v > 0);
    return rated.length ? e.reduce((a, b) => a + b, 0) / rated.length : 0;
  };
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cands.filter((c) => {
      if (stageFilter !== null && c.stage !== stageFilter) return false;
      if (!q) return true;
      const hay = `${c.name} ${c.job.ar} ${c.job.fr} ${c.city.ar} ${c.city.fr}`.toLowerCase();
      return hay.includes(q);
    });
  }, [cands, stageFilter, query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPaletteOpen((o) => !o); }
      if (e.key === "Escape") { setPaletteOpen(false); setSelectedId(null); setPrefsOpen(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openCandidate = (id: string) => { setSelectedId(id); setTab("form"); setSavedMsg(false); setPaletteOpen(false); };
  const goStage = (stage: Stage | null) => { setStageFilter(stage); setView("candidates"); };
  const setStage = (id: string, stage: Stage) => {
    setCands((prev) => prev.map((c) => (c.id === id ? { ...c, stage } : c)));
    setSavedMsg(true);
  };
  const setEval = (id: string, idx: number, v: number) => {
    setEvals((prev) => { const cur = [...(prev[id] ?? [0, 0, 0, 0])] as [number, number, number, number]; cur[idx] = v; return { ...prev, [id]: cur }; });
    setSavedMsg(false);
  };

  const NAV: { view: View; icon: IconName; label: string; badge?: number }[] = [
    { view: "dashboard", icon: "home", label: t.nav.dashboard },
    { view: "candidates", icon: "list", label: t.nav.candidates, badge: newCount },
    { view: "interviews", icon: "cal", label: t.nav.interviews, badge: counts[2] },
    { view: "jobs", icon: "jobs", label: t.nav.jobs },
    { view: "settings", icon: "shield", label: t.nav.rights },
  ];
  const paletteActions = NAV.map((n) => ({ label: n.label, icon: n.icon, hint: t.paletteNav, run: () => { setView(n.view); setPaletteOpen(false); } }));
  const paletteCands = cands.filter((c) => !paletteQ.trim() || `${c.name} ${c.job.ar} ${c.job.fr}`.toLowerCase().includes(paletteQ.trim().toLowerCase())).slice(0, 6);
  const jobGroups = useMemo(() => {
    const map = new Map<string, { job: Bi; n: number }>();
    for (const c of cands) { const cur = map.get(c.job.ar) ?? { job: c.job, n: 0 }; cur.n++; map.set(c.job.ar, cur); }
    return [...map.values()].sort((a, b) => b.n - a.n);
  }, [cands]);
  const maxJob = Math.max(1, ...jobGroups.map((j) => j.n));

  const kpis = [
    { label: t.kpi.total, value: cands.length, delta: "+12.5%", cls: "up", icon: "users" as IconName, sub: t.kpiSubs[0] },
    { label: t.kpi.fresh, value: newCount, delta: "-20%", cls: "down", icon: "userPlus" as IconName, sub: t.kpiSubs[1] },
    { label: t.kpi.interview, value: counts[2], delta: "+8.4%", cls: "up", icon: "cal" as IconName, sub: t.kpiSubs[2] },
    { label: t.kpi.accepted, value: counts[3], delta: "+18.2%", cls: "up", icon: "check" as IconName, sub: t.kpiSubs[3] },
  ];

  const stageBadge = (s: Stage) => <span className={`pt-badge pt-b${s}`}>{t.stages[s]}</span>;

  return (
    <div className={`proto${forceMobile ? " pt-force-mobile" : ""}`} dir={lang === "ar" ? "rtl" : "ltr"} lang={lang} data-theme={themeMode} data-layout={pageLayout} data-navbar={navbarMode} data-side={sideStyle} data-collapse={collapse} data-font={fontChoice}>
      <div className="pt-shell">
        {/* Sidebar */}
        <div className="pt-side" aria-label={t.nav.main}>
          <div className="pt-logo">
            <span className="pt-logo-badge">C26</span>
            <span className="pt-logo-text"><span className="pt-logo-name">Click26</span><br /><span className="pt-logo-sub">{t.team}</span></span>
          </div>
          <button type="button" className="pt-quick" onClick={() => setView("jobs")}><span className="pt-quick-plus"><Ico name="plus" sm /></span><span className="pt-nav-label">{t.quickCreate}</span></button>
          <nav className="pt-nav">
            <div className="pt-section-label">{t.nav.main}</div>
            {NAV.map((n) => (
              <button key={n.view} type="button" className={`pt-navitem${view === n.view ? " on" : ""}`} onClick={() => setView(n.view)} aria-current={view === n.view ? "page" : undefined}>
                <Ico name={n.icon} /><span className="pt-nav-label">{n.label}</span>
                {typeof n.badge === "number" && n.badge > 0 ? <span className="pt-count">{n.badge}</span> : null}
              </button>
            ))}
          </nav>
          <div className="pt-promo"><b>{t.suggestTitle}</b><p>{t.suggestText}</p></div>
          <div className="pt-side-foot">
            <div className="pt-user">
              <span className="pt-user-av">Y</span>
              <span className="pt-user-text"><span className="pt-user-name">Yassine</span><br /><span className="pt-user-role">{t.userEmail}</span></span>
              <span className="pt-user-dots" aria-hidden="true">•••</span>
              <button type="button" className="pt-lang" onClick={() => setLang(lang === "ar" ? "fr" : "ar")}>{lang === "ar" ? "Français" : "العربية"}</button>
            </div>
          </div>
        </div>

        <div className="pt-main">
          {/* Topbar */}
          <div className="pt-topbar">
            <button type="button" className="pt-cmdk" onClick={() => setPaletteOpen(true)}>
              <Ico name="search" sm /><span>{t.searchPh}</span><kbd>⌘K</kbd>
            </button>
            <div className="pt-top-actions">
              <button type="button" className="pt-device-btn" aria-pressed={forceMobile} onClick={() => setForceMobile((f) => !f)}><Ico name={forceMobile ? "monitor" : "smartphone"} sm /><span className="pt-device-label">{forceMobile ? t.deviceDesktop : t.deviceMobile}</span></button>
              <button type="button" className="pt-iconbtn black" aria-label={t.prefsTitle} aria-expanded={prefsOpen} onClick={() => setPrefsOpen((o) => !o)}><Ico name="sliders" sm /></button>
              <button type="button" className="pt-iconbtn black pt-hide-sm" aria-label={t.themeMode} onClick={() => setThemeMode(themeMode === "dark" ? "light" : "dark")}><Ico name={themeMode === "dark" ? "sun" : "moon"} sm /></button>
              <button type="button" className="pt-iconbtn" aria-label={t.nav.interviews} onClick={() => setView("interviews")}><Ico name="bell" sm /><span className="pt-dot" /></button>
              <span className="pt-top-avatar" aria-hidden="true">Y</span>
            </div>
            {prefsOpen && (
              <div className="pt-prefs" role="dialog" aria-label={t.prefsTitle}>
                <div className="pt-prefs-head"><b>{t.prefsTitle}</b><p>{t.prefsSub}</p></div>
                <div className="pt-pref-row"><span>{t.themePreset}</span><button type="button" className="pt-pref-select"><span className="pt-pref-dot" />Default<span className="pt-pref-chev">⌄</span></button></div>
                <div className="pt-pref-row"><span>{t.fonts}</span><PrefSeg value={fontChoice} options={[{ v: "c26", label: "C26" }, { v: "system", label: "System" }]} onChange={setFontChoice} /></div>
                <div className="pt-pref-row"><span>{t.themeMode}</span><PrefSeg value={themeMode} options={[{ v: "light", label: t.light }, { v: "dark", label: t.dark }, { v: "system", label: t.system }]} onChange={setThemeMode} /></div>
                <div className="pt-pref-row"><span>{t.pageLayout}</span><PrefSeg value={pageLayout} options={[{ v: "centered", label: t.centered }, { v: "full", label: t.full }]} onChange={setPageLayout} /></div>
                <div className="pt-pref-row"><span>{t.navbarBehavior}</span><PrefSeg value={navbarMode} options={[{ v: "sticky", label: t.sticky }, { v: "scroll", label: t.scrollNav }]} onChange={setNavbarMode} /></div>
                <div className="pt-pref-row"><span>{t.sidebarStyle}</span><PrefSeg value={sideStyle} options={[{ v: "inset", label: t.inset }, { v: "sidebar", label: t.sidebarStyleName }, { v: "floating", label: t.floating }]} onChange={setSideStyle} /></div>
                <div className="pt-pref-row"><span>{t.collapseMode}</span><PrefSeg value={collapse} options={[{ v: "icon", label: t.iconMode }, { v: "offcanvas", label: t.offCanvas }]} onChange={setCollapse} /></div>
                <button type="button" className="pt-pref-reset" onClick={resetPrefs}>{t.restoreDefaults}</button>
              </div>
            )}
          </div>

          <div className="pt-note"><Ico name="shield" sm /><span>{t.mockNote}</span></div>

          {view === "dashboard" && (
            <>
              {/* Mobile dashboard — copied from the CRM mobile-app reference */}
              <section className="pt-mdash" aria-label={t.mOverview}>
                <div className="pt-mdash-top">
                  <span className="pt-mdash-logo">C26</span>
                  <span className="pt-mdash-tools">
                    <button type="button" aria-label={t.nav.interviews} onClick={() => setView("interviews")}><Ico name="bell" sm /></button>
                    <button type="button" aria-label={t.prefsTitle} onClick={() => setPrefsOpen(true)}><span className="pt-mdash-dots">•••</span></button>
                    <span className="pt-mdash-avatar" aria-hidden="true">Y</span>
                  </span>
                </div>
                <div className="pt-mdash-kpis">
                  {[
                    { label: t.mNewLeads, value: newCount, icon: "file" as IconName, inc: t.mInc1 },
                    { label: t.mNetwork, value: cands.length, icon: "users" as IconName, inc: t.mInc2 },
                    { label: t.nav.interviews, value: counts[2], icon: "cal" as IconName, inc: t.mInc3 },
                  ].map((k) => (
                    <div className="pt-mdash-kpi" key={k.label}>
                      <span className="pt-mdash-kpi-top"><span>{k.label}</span><span aria-hidden="true">•••</span></span>
                      <span className="pt-mdash-kpi-mid"><span className="pt-mdash-circle"><Ico name={k.icon} /></span><b>{k.value}</b></span>
                      <span className="pt-mdash-inc">{k.inc}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-mdash-overview">
                  <div className="pt-mdash-ov-head">
                    <h2>{t.mOverview}</h2>
                    <button type="button" className="pt-mdash-period" onClick={() => setPeriodDays((d) => (d === 30 ? 7 : d === 7 ? 90 : 30))}>{t.mPeriod(periodDays)}<span aria-hidden="true">⌄</span></button>
                  </div>
                  <div className="pt-mdash-ov-grid">
                    <div className="pt-mdash-blue">
                      <span className="pt-mdash-ov-label"><Ico name="check" sm />{t.kpi.accepted}</span>
                      <b className="pt-mdash-ov-value">{counts[3]}</b><br />
                      <span className="pt-mdash-pill up"><Ico name="trendUp" sm />4.6%</span>
                      <span className="pt-mdash-vs">{t.mVs}</span>
                    </div>
                    <div className="pt-mdash-white">
                      <span className="pt-mdash-ov-label"><Ico name="cal" sm />{t.kpi.interview}</span>
                      <b className="pt-mdash-ov-value">{counts[2]}</b><br />
                      <span className="pt-mdash-pill down"><Ico name="trendDown" sm />4.6%</span>
                      <span className="pt-mdash-vs">{t.mVs}</span>
                    </div>
                  </div>
                </div>
                <h3>{t.mToday(newCount)}</h3>
                <div className="pt-mdash-faces">
                  {cands.slice(0, 4).map((c) => (
                    <button key={c.id} type="button" className="pt-mdash-face" onClick={() => openCandidate(c.id)}>
                      <span className="pt-av" style={{ ["--av" as string]: avColor(c.name) }}>{initials(c.name)}</span>
                      <span>{c.name.split(/\s+/)[0]}</span>
                    </button>
                  ))}
                </div>
                <h3>{t.mQuick}</h3>
                <div className="pt-mdash-actions">
                  <button type="button" className="pt-mdash-action" onClick={() => setView("candidates")}><span className="pt-mdash-circle"><Ico name="userPlus" /></span><span>{t.qaNew}</span></button>
                  <button type="button" className="pt-mdash-action" onClick={() => { const f = cands[0]; if (f) { openCandidate(f.id); setTab("track"); } }}><span className="pt-mdash-circle"><Ico name="file" /></span><span>{t.qaNote}</span></button>
                  <button type="button" className="pt-mdash-action" onClick={() => { const f = cands[0]; if (f) openCandidate(f.id); }}><span className="pt-mdash-circle"><Ico name="mail" /></span><span>{t.qaMail}</span></button>
                  <button type="button" className="pt-mdash-action" onClick={() => setView("interviews")}><span className="pt-mdash-circle"><Ico name="trendUp" /></span><span>{t.qaAct}</span></button>
                </div>
              </section>
              <div className="pt-head pt-dash-head">
                <div><h1>{t.hello}</h1><p>{t.helloSub(newCount)}</p></div>
                <div className="pt-head-actions"><button type="button" className="pt-btn" onClick={() => goStage(null)}>{t.viewAll}</button></div>
              </div>
              <div className="pt-kpis pt-dash-kpis">
                {kpis.map((k) => (
                  <div className="pt-kpi" key={k.label}>
                    <span className="pt-kpi-tile"><Ico name={k.icon} sm /></span>
                    <span className="pt-kpi-label">{k.label}</span>
                    <div className="pt-kpi-row">
                      <span className="pt-kpi-value">{k.value}</span>
                      <span className={`pt-trend ${k.cls}`}><Ico name={k.cls === "down" ? "trendDown" : "trendUp"} sm />{k.delta}</span>
                    </div>
                    <span className="pt-kpi-sub">{k.sub}</span>
                  </div>
                ))}
              </div>
              <section className="pt-panel pt-chart-card">
                <div className="pt-panel-head">
                  <span><h2>{t.activityTitle}</h2><p className="pt-mini-meta">{t.activitySub}</p></span>
                  <button type="button" className="pt-btn sm" onClick={() => goStage(null)}>{t.viewReport}</button>
                </div>
                <div className="pt-chart-legend"><span><i className="pt-lg-solid" />{t.seriesNew}</span><span><i className="pt-lg-dash" />{t.seriesReview}</span></div>
                <AreaChart />
                <div className="pt-chart-axis">{t.chartLabels.map((l) => <span key={l}>{l}</span>)}</div>
              </section>
              <div className="pt-grid2">
                <section className="pt-panel">
                  <div className="pt-panel-head"><h2>{t.toProcess}</h2><button type="button" className="pt-linklike" onClick={() => goStage(0)}>{t.viewAll}</button></div>
                  {cands.filter((c) => c.stage === 0).map((c) => (
                    <button key={c.id} type="button" className="pt-mini-row" onClick={() => openCandidate(c.id)}>
                      <span className="pt-av" style={{ ["--av" as string]: avColor(c.name) }}>{initials(c.name)}</span>
                      <span><span className="pt-mini-name">{c.name}</span><br /><span className="pt-mini-meta">{c.job[lang]} · {c.city[lang]} · {c.exp[lang]}</span></span>
                      <span className="pt-when"><b>{c.date[lang]}</b><span className="pt-ref">{c.ref}</span></span>
                    </button>
                  ))}
                  {newCount === 0 && <p className="pt-mini-meta">✓</p>}
                </section>
                <div>
                  <section className="pt-panel">
                    <div className="pt-panel-head"><h2>{t.funnel}</h2></div>
                    {t.stages.map((label, i) => (
                      <button key={label} type="button" className="pt-funnel-row" onClick={() => goStage(i as Stage)}>
                        <span>{label}</span>
                        <span className="pt-track"><i style={{ width: `${(counts[i]! / Math.max(1, ...counts)) * 100}%` }} /></span>
                        <strong>{counts[i]}</strong>
                      </button>
                    ))}
                  </section>
                  <section className="pt-panel" style={{ marginTop: 14 }}>
                    <div className="pt-panel-head"><h2>{t.upcoming}</h2><button type="button" className="pt-linklike" onClick={() => setView("interviews")}>{t.viewAll}</button></div>
                    {cands.filter((c) => c.stage === 2).slice(0, 3).map((c) => (
                      <button key={c.id} type="button" className="pt-mini-row" onClick={() => openCandidate(c.id)}>
                        <span className="pt-av" style={{ ["--av" as string]: avColor(c.name) }}>{initials(c.name)}</span>
                        <span><span className="pt-mini-name">{c.name}</span><br /><span className="pt-mini-meta">{c.job[lang]}</span></span>
                        <span className="pt-when"><b>{c.when[lang]}</b><span>{c.place[lang]}</span></span>
                      </button>
                    ))}
                  </section>
                </div>
              </div>
              <section className="pt-panel" style={{ marginTop: 14 }}>
                <div className="pt-panel-head"><h2>{t.byJob}</h2></div>
                {jobGroups.map((j) => (
                  <button key={j.job.ar} type="button" className="pt-funnel-row" onClick={() => { setQuery(j.job[lang]); setView("candidates"); }}>
                    <span>{j.job[lang]}</span>
                    <span className="pt-track"><i style={{ width: `${(j.n / maxJob) * 100}%` }} /></span>
                    <strong>{j.n}</strong>
                  </button>
                ))}
              </section>
            </>
          )}

          {view === "candidates" && (
            <>
              <div className="pt-head">
                <div><h1>{t.appsTitle}</h1><p>{t.appsSub}</p></div>
                <div className="pt-head-actions"><button type="button" className="pt-btn"><Ico name="download" sm />{t.exportCsv}</button></div>
              </div>
              <div className="pt-toolbar">
                <label className="pt-search"><Ico name="search" sm /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.searchCand} aria-label={t.searchCand} /></label>
                <div className="pt-seg" role="group" aria-label={mode}>
                  <button type="button" className={mode === "list" ? "on" : ""} onClick={() => setMode("list")}><Ico name="table" sm />{t.listView}</button>
                  <button type="button" className={mode === "board" ? "on" : ""} onClick={() => setMode("board")}><Ico name="board" sm />{t.boardView}</button>
                </div>
              </div>
              <div className="pt-chips">
                <button type="button" className={`pt-chip${stageFilter === null ? " on" : ""}`} onClick={() => setStageFilter(null)}>{t.all}<span className="n">{cands.length}</span></button>
                {t.stages.map((label, i) => (
                  <button key={label} type="button" className={`pt-chip${stageFilter === i ? " on" : ""}`} onClick={() => setStageFilter(i as Stage)}>{label}<span className="n">{counts[i]}</span></button>
                ))}
              </div>

              {mode === "list" ? (
                <div className="pt-tablewrap">
                  <table className="pt-table">
                    <thead><tr><th>{t.cols.cand}</th><th>{t.cols.job}</th><th>{t.cols.city}</th><th>{t.cols.exp}</th><th>{t.cols.date}</th><th>{t.cols.stage}</th><th>{t.cols.score}</th></tr></thead>
                    <tbody>
                      {filtered.map((c) => {
                        const s = scoreOf(c);
                        return (
                          <tr key={c.id} onClick={() => openCandidate(c.id)}>
                            <td><span className="pt-cand-cell"><span className="pt-av" style={{ ["--av" as string]: avColor(c.name) }}>{initials(c.name)}</span><span><span className="pt-cand-name">{c.name}</span><br /><span className="pt-cand-sub pt-ref">{c.ref}</span></span></span></td>
                            <td>{c.job[lang]}</td><td>{c.city[lang]}</td><td>{c.exp[lang]}</td><td>{c.date[lang]}</td>
                            <td>{stageBadge(c.stage)}</td>
                            <td><span className="pt-score">{s > 0 ? s.toFixed(1) : "–"} <small>/ 5</small></span>{" "}<Stars score={s} /></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {filtered.length === 0 && <div className="pt-empty">{t.emptyCand}</div>}
                </div>
              ) : (
                <div className="pt-board">
                  {t.stages.map((label, s) => {
                    const col = filtered.filter((c) => c.stage === s);
                    return (
                      <div className="pt-col" key={label}>
                        <div className="pt-col-head">{stageBadge(s as Stage)}<span className="n">{col.length}</span></div>
                        {col.map((c) => {
                          const sc = scoreOf(c);
                          return (
                            <button key={c.id} type="button" className="pt-bcard" onClick={() => openCandidate(c.id)}>
                              <span className="pt-bcard-name">{c.name}</span>
                              <div className="pt-bcard-meta">{c.job[lang]} · {c.city[lang]}</div>
                              <span className="pt-bcard-foot"><Stars score={sc} /><span className="pt-score">{sc > 0 ? sc.toFixed(1) : "–"}<small> /5</small></span></span>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {view === "interviews" && (
            <>
              <div className="pt-head"><div><h1>{t.intTitle}</h1><p>{t.intSub}</p></div></div>
              <section className="pt-panel">
                {cands.filter((c) => c.stage === 2).map((c) => (
                  <button key={c.id} type="button" className="pt-mini-row" onClick={() => openCandidate(c.id)}>
                    <span className="pt-av" style={{ ["--av" as string]: avColor(c.name) }}>{initials(c.name)}</span>
                    <span><b>{c.name}</b><br /><span className="pt-mini-meta">{c.job[lang]} · {c.date[lang]}</span></span>
                    <span className="pt-when"><b>{c.when[lang]}</b><span>{c.place[lang]}</span></span>
                  </button>
                ))}
              </section>
            </>
          )}

          {view === "jobs" && (
            <>
              <div className="pt-head">
                <div><h1>{t.jobsTitle}</h1><p>{t.jobsSub}</p></div>
                <div className="pt-head-actions"><button type="button" className="pt-btn pri"><Ico name="plus" sm />{t.newJob}</button></div>
              </div>
              <div className="pt-kpis" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))" }}>
                {jobGroups.map((j) => (
                  <button key={j.job.ar} type="button" className="pt-kpi" style={{ textAlign: "start", cursor: "pointer", font: "inherit" }} onClick={() => { setQuery(j.job[lang]); setView("candidates"); }}>
                    <span className="pt-kpi-label">{j.job[lang]} <span className="pt-badge pt-b3 plain">{t.published}</span></span>
                    <span className="pt-kpi-value" style={{ fontSize: 24 }}>{j.n} <small style={{ fontSize: 13, color: "var(--mute)", fontWeight: 500 }}>{t.applicants}</small></span>
                  </button>
                ))}
              </div>
            </>
          )}

          {view === "settings" && (
            <>
              <div className="pt-head"><div><h1>{t.rightsTitle}</h1><p>{t.rightsSub}</p></div></div>
              <div className="pt-grid2" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", marginTop: 0 }}>
                {t.roles.map((r) => (
                  <section className="pt-panel" key={r.name}>
                    <div className="pt-panel-head"><h2>{r.name}</h2><span className="pt-badge pt-b0 plain">{t.membersCount(r.members)}</span></div>
                    <p className="pt-mini-meta" style={{ marginBottom: 12 }}>{r.desc}</p>
                    {r.perms.map((p) => <div key={p} className="pt-mini-meta" style={{ padding: "6px 0", borderTop: "1px solid var(--line2)" }}>✓ {p}</div>)}
                  </section>
                ))}
              </div>
            </>
          )}

          {/* Mobile bottom bar */}
          <nav className="pt-bottombar" aria-label={t.nav.main}>
            {NAV.map((n) => (
              <button key={n.view} type="button" className={view === n.view ? "on" : ""} onClick={() => setView(n.view)} aria-current={view === n.view ? "page" : undefined}>
                <Ico name={n.icon} /><span>{n.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Candidate drawer */}
      <div className={`pt-scrim${selected ? " open" : ""}`} onClick={() => setSelectedId(null)} />
      {selected && (
        <div className="pt-drawer open" role="dialog" aria-modal="true" aria-label={selected.name}>
          <div className="pt-drawer-head">
            <div className="pt-drawer-top">
              <span className="pt-av pt-drawer-av" style={{ ["--av" as string]: avColor(selected.name) }}>{initials(selected.name)}</span>
              <span>
                <span className="pt-drawer-name">{selected.name}</span><br />
                <span className="pt-drawer-sub">{selected.job[lang]} · {selected.city[lang]} · <span className="pt-ref">{selected.ref}</span></span><br />
                <Stars score={scoreOf(selected)} /> {stageBadge(selected.stage)}
              </span>
              <button type="button" className="pt-iconbtn pt-drawer-close" onClick={() => setSelectedId(null)} aria-label="×"><Ico name="x" sm /></button>
            </div>
            <div className="pt-contact-row">
              <a className="pt-btn" href={`tel:${selected.phone.replace(/\s/g, "")}`} style={{ textDecoration: "none" }}><Ico name="phone" sm />{t.call}</a>
              <a className="pt-btn wa" href={`https://wa.me/${selected.phone.replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}><Ico name="chat" sm />{t.whatsapp}</a>
              <a className="pt-btn" href={`mailto:${selected.email}`} style={{ textDecoration: "none" }}><Ico name="mail" sm />{t.write}</a>
            </div>
          </div>
          <div className="pt-tabs" role="tablist">
            {(["form", "eval", "track"] as Tab[]).map((tb) => (
              <button key={tb} type="button" role="tab" aria-selected={tab === tb} className={tab === tb ? "on" : ""} onClick={() => setTab(tb)}>{t.tabs[tb]}</button>
            ))}
          </div>
          <div className="pt-drawer-body">
            {tab === "form" && (
              <>
                <h3 className="pt-sec-title">{t.tabs.form}</h3>
                <dl className="pt-dl">
                  <div className="pt-dl-row"><dt>{t.fields.job}</dt><dd>{selected.job[lang]}</dd></div>
                  <div className="pt-dl-row"><dt>{t.fields.exp}</dt><dd>{selected.exp[lang]}</dd></div>
                  <div className="pt-dl-row"><dt>{t.fields.city}</dt><dd>{selected.city[lang]}</dd></div>
                  <div className="pt-dl-row"><dt>{t.fields.phone}</dt><dd className="pt-ltr">{selected.phone}</dd></div>
                  <div className="pt-dl-row"><dt>{t.fields.email}</dt><dd className="pt-ltr">{selected.email}</dd></div>
                </dl>
                <h3 className="pt-sec-title">{t.presentation}</h3>
                <p className="pt-present">{selected.present}</p>
                <h3 className="pt-sec-title">{t.cv}</h3>
                <button type="button" className="pt-btn pt-cvbtn"><Ico name="file" sm />{t.openCv}</button>
              </>
            )}
            {tab === "eval" && (
              <>
                <div className="pt-criteria">
                  {t.criteria.map((label, i) => {
                    const v = (evals[selected.id] ?? selected.evals)[i]!;
                    return (
                      <div key={label}>
                        <div className="pt-criterion-head"><span style={{ color: "var(--ink)" }}>{label}</span><span>{v > 0 ? `${v}/5` : "—"}</span></div>
                        <div className="pt-scale">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button key={n} type="button" className={v === n ? "on" : ""} onClick={() => setEval(selected.id, i, n)} aria-label={`${label} ${n}/5`}>{n}</button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="pt-overall">
                  <b>{scoreOf(selected) > 0 ? scoreOf(selected).toFixed(1) : "–"}</b>
                  <span><b style={{ fontSize: 14 }}>{t.overall}</b><br /><span className="pt-mini-meta">{t.evalHint}</span></span>
                  <span style={{ marginInlineStart: "auto" }}><Stars score={scoreOf(selected)} /></span>
                </div>
                <h3 className="pt-sec-title">{t.decision}</h3>
                <div className="pt-decision">
                  <button type="button" className="pt-btn" onClick={() => setStage(selected.id, 2)}>{t.toInterview}</button>
                  <button type="button" className="pt-btn pri" onClick={() => setStage(selected.id, 3)}>{t.accept}</button>
                  <button type="button" className="pt-btn" style={{ color: "var(--red)" }} onClick={() => setStage(selected.id, 4)}>{t.reject}</button>
                </div>
                {savedMsg && <p style={{ marginTop: 12, color: "var(--green)", fontWeight: 600, fontSize: 13 }}>{t.updated}</p>}
              </>
            )}
            {tab === "track" && (
              <ol className="pt-timeline">
                {t.trackEntries(selected.date[lang]).map(([b, w]) => (
                  <li key={b}><b>{b}</b><p>{w}</p></li>
                ))}
                <li><b>{t.stages[selected.stage]}</b><p>{selected.date[lang]}</p></li>
              </ol>
            )}
          </div>
        </div>
      )}

      {/* ⌘K palette */}
      {paletteOpen && (
        <div className="pt-palette-wrap" onClick={() => setPaletteOpen(false)}>
          <div className="pt-palette" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <label className="pt-palette-input"><Ico name="search" /><input autoFocus value={paletteQ} onChange={(e) => setPaletteQ(e.target.value)} placeholder={t.palettePh} /></label>
            <div className="pt-palette-list">
              {paletteActions.filter((a) => !paletteQ.trim() || a.label.includes(paletteQ.trim())).map((a) => (
                <button key={a.label} type="button" className="pt-palette-item" onClick={a.run}><Ico name={a.icon} sm />{a.label}<span className="hint">{a.hint}</span></button>
              ))}
              {paletteCands.length > 0 && <div className="pt-section-label">{t.paletteCand}</div>}
              {paletteCands.map((c) => (
                <button key={c.id} type="button" className="pt-palette-item" onClick={() => openCandidate(c.id)}>
                  <span className="pt-av" style={{ ["--av" as string]: avColor(c.name), width: 30, height: 30, fontSize: 11 }}>{initials(c.name)}</span>
                  {c.name}<span className="hint">{c.job[lang]}</span>
                </button>
              ))}
              {paletteCands.length === 0 && paletteQ.trim() && <div className="pt-empty" style={{ padding: 22 }}>{t.noResult}</div>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
