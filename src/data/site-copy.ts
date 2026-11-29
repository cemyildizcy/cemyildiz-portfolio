import type { Locale, ProjectCategory } from "./projects";

export type TopologyNodeId = "ai-agents" | "rover-sw" | "simulation" | "applied-ml";

export interface TopologyNode {
  id: TopologyNodeId;
  label: { tr: string; en: string };
  code: string;
  filter: ProjectCategory;
  x: number;
  y: number;
  summary: { tr: string; en: string };
  metrics: { tr: string; en: string };
  projects: string[];
}

export const topologyNodes: TopologyNode[] = [
  {
    id: "ai-agents",
    label: { tr: "AI Ajanlar", en: "AI Agents" },
    code: "SYS-01",
    filter: "ai-agents",
    x: 84,
    y: 66,
    summary: {
      tr: "3 katmanlı bilişsel bellek (M_ep, M_sem, M_rule <= 250 tok), PPMI+PPR graf erişimi, MCDM karar kapısı ve Bubblewrap/worktree izolasyonu.",
      en: "3-tier cognitive memory (M_ep, M_sem, M_rule <= 250 tok), PPMI+PPR graph retrieval, MCDM decision gate, and Bubblewrap/worktree isolation.",
    },
    metrics: { tr: "259 birim test · <=250 tok kural bütçesi", en: "259 unit tests · <=250 tok rule cap" },
    projects: ["Apex Agent", "AI İnceleme Masası"],
  },
  {
    id: "rover-sw",
    label: { tr: "Rover Yazılımı", en: "Rover SW" },
    code: "SYS-02",
    filter: "robotics-sim",
    x: 276,
    y: 66,
    summary: {
      tr: "IEEE ESTÜ Earendil Rover Team için 4 profilli kontrol istasyonu (SIM, Gazebo Harmonic, ROS 2 Jazzy, ESP32 TCP) ve tek sahipli safety arbiter.",
      en: "4-profile control station (SIM, Gazebo Harmonic, ROS 2 Jazzy, ESP32 TCP) and single-owner safety arbiter for IEEE ESTÜ Earendil Rover Team.",
    },
    metrics: { tr: "ARC'26 Sim 200.0/200 · 0 çarpışma · 95/95 pytest", en: "ARC'26 Sim 200.0/200 · 0 collisions · 95/95 pytest" },
    projects: ["Earendil Rover"],
  },
  {
    id: "simulation",
    label: { tr: "Simülasyon", en: "Simulation" },
    code: "SYS-03",
    filter: "robotics-sim",
    x: 84,
    y: 186,
    summary: {
      tr: "Gerçek USGS + EarthScope IU.ANTO 3 eksenli sismogramlarıyla 53 bloklu MATLAB/Simulink deprem erken uyarı modeli ve çift LSTM+Mw hattı.",
      en: "53-block MATLAB/Simulink earthquake early warning pipeline replaying real USGS + EarthScope IU.ANTO 3-axis seismograms with dual LSTM+Mw models.",
    },
    metrics: { tr: "53 Simulink blok · 3 kademeli Uyari_Kodu", en: "53 Simulink blocks · 3-tier Uyari_Kodu" },
    projects: ["Türkiye Deprem EEWS", "Earendil Rover"],
  },
  {
    id: "applied-ml",
    label: { tr: "Uygulamalı ML", en: "Applied ML" },
    code: "SYS-04",
    filter: "applied-ml",
    x: 276,
    y: 186,
    summary: {
      tr: "Sızıntısız kronolojik değerlendirme, saf NumPy ileri/geri yayılım deneyleri, FSRS v4.5 hafıza modelleme ve canlı Android/React Native ürünleri.",
      en: "Leakage-free temporal evaluation, pure NumPy MLP experiments, FSRS v4.5 memory scheduling, and production mobile applications.",
    },
    metrics: { tr: "MAE 77.79 vs 103.54 · %87.03 vs %83.56", en: "MAE 77.79 vs 103.54 · 87.03% vs 83.56%" },
    projects: ["Bike Demand ML", "Fashion-MNIST NumPy", "GündemAI", "VERBA"],
  },
];

export interface TimelineEntry {
  id: string;
  period: { tr: string; en: string };
  title: { tr: string; en: string };
  org: { tr: string; en: string };
  summary: { tr: string; en: string };
  details: { tr: string[]; en: string[] };
  tags: string[];
}

export const timelineEntries: TimelineEntry[] = [
  {
    id: "earendil-team",
    period: { tr: "2026 — DEVAM", en: "2026 — PRESENT" },
    title: {
      tr: "Yazılım Ekibi Üyesi · Otonom Seyrüsefer & Kontrol",
      en: "Software Team Member · Autonomous Navigation & Control",
    },
    org: {
      tr: "IEEE ESTÜ Earendil Rover Team · Eskişehir",
      en: "IEEE ESTÜ Earendil Rover Team · Eskişehir",
    },
    summary: {
      tr: "4 profilli yer kontrol arayüzü (SIM, Gazebo Harmonic, ROS 2 Jazzy, ESP32 TCP) ve tek sahipli safety arbiter mimarisi.",
      en: "4-profile control station (SIM, Gazebo Harmonic, ROS 2 Jazzy, ESP32 TCP) and single-owner safety arbiter.",
    },
    details: {
      tr: [
        "Otonom planlayıcı ile manuel kontrol arasındaki aktüatör çakışmalarını önlemek için tek sahipli safety arbiter ve watchdog katmanı geliştirildi.",
        "ARC'26 görev simülasyonunda 200.0/200.0 puan ve 0 çarpışma; 95/95 pytest doğrulama paketi.",
      ],
      en: [
        "Engineered a single-owner safety arbiter and watchdog layer preventing actuator command conflicts between autonomy and teleop.",
        "Achieved 200.0/200.0 score with 0 collisions in ARC'26 simulation and 95/95 passing pytest checks.",
      ],
    },
    tags: ["ROS 2 Jazzy", "Gazebo Harmonic", "ESP32 TCP", "Python", "pytest"],
  },
  {
    id: "esogu-math-cs",
    period: { tr: "2024 — 2028", en: "2024 — 2028" },
    title: {
      tr: "Matematik ve Bilgisayar Bilimleri (3. Sınıf)",
      en: "Mathematics & Computer Science (3rd Year)",
    },
    org: {
      tr: "Eskişehir Osmangazi Üniversitesi (ESOGÜ)",
      en: "Eskişehir Osmangazi University (ESOGÜ)",
    },
    summary: {
      tr: "Beklenen mezuniyet 2028. Lineer cebir, olasılık, analiz ve algoritma temelini ajan sistemleri, simülasyon ve ML uygulamalarıyla birleştiriyorum.",
      en: "Expected graduation 2028. Combining linear algebra, probability, calculus, and algorithms with agent systems, simulation, and applied ML.",
    },
    details: {
      tr: [
        "Matematiksel modelleme (PID kontrol, diferansiyel denklemler, matris gradyanları, zaman serileri) ile yazılım mühendisliği pratiğini aynı potada yürütüyorum.",
        "Simülasyon ve sinyal işleme çalışmalarımda MATLAB R2026a / Simulink ve Python bilimsel yığınını kullanıyorum.",
      ],
      en: [
        "Bridging mathematical modeling (PID control, differential equations, matrix gradients, temporal statistics) with practical software systems.",
        "Applying MATLAB R2026a / Simulink and scientific Python across simulation and signal processing coursework and projects.",
      ],
    },
    tags: ["Linear Algebra", "Probability", "Algorithms", "MATLAB / Simulink"],
  },
  {
    id: "independent-engineering",
    period: { tr: "2025 — 2026", en: "2025 — 2026" },
    title: {
      tr: "Bağımsız AI/ML, Ajan Harness & Ürün Mühendisliği",
      en: "Independent AI/ML, Agent Harness & Product Engineering",
    },
    org: {
      tr: "Eskişehir · Açık Kaynak & Canlı Ürünler",
      en: "Eskişehir · Open Source & Production Releases",
    },
    summary: {
      tr: "GündemAI (Google Play yayında), CemYildizOS, Apex Agent, Türkiye Deprem EEWS, VERBA ve sızıntısız ML karşılaştırma deneyleri.",
      en: "GündemAI (live on Google Play), CemYildizOS, Apex Agent, Türkiye Earthquake EEWS, VERBA, and leakage-free ML benchmark studies.",
    },
    details: {
      tr: [
        "GündemAI Android uygulamasını Kotlin, Jetpack Compose, Room, WorkManager, Media3 ve Firebase ile Google Play production kanalına çıkardım (562 test / 76 suite, 0 lintDebug hatası).",
        "Apex Agent'ta 3 katmanlı bellek + PPMI+PPR + Bubblewrap sandbox'ı 259 birim testiyle kurdum; Bike Demand ve Fashion-MNIST deneylerini açık sınırlarıyla yayımladım.",
      ],
      en: [
        "Shipped GündemAI to Google Play production using Kotlin, Jetpack Compose, Room, WorkManager, Media3, and Firebase (562 tests / 76 suites, 0 lintDebug errors).",
        "Built Apex Agent's 3-tier memory + PPMI+PPR + Bubblewrap sandbox (259 unit tests) and published reproducible ML studies with explicit limitations.",
      ],
    },
    tags: ["Kotlin", "Python", "React Native", "NumPy", "Bubblewrap"],
  },
  {
    id: "nhbvu-math",
    period: { tr: "2023 — 2024", en: "2023 — 2024" },
    title: {
      tr: "Matematik Lisans Başlangıcı",
      en: "Undergraduate Mathematics Foundation",
    },
    org: {
      tr: "Nevşehir Hacı Bektaş Veli Üniversitesi (NHBVÜ)",
      en: "Nevşehir Hacı Bektaş Veli University (NHBVÜ)",
    },
    summary: {
      tr: "ESOGÜ Matematik ve Bilgisayar Bilimleri'ne geçiş öncesi soyut matematik, analiz ve temel programlama başlangıcı.",
      en: "Foundational calculus, discrete math, and programming coursework prior to transferring to ESOGÜ Mathematics & Computer Science.",
    },
    details: {
      tr: [
        "Temel analiz ve soyut cebir disiplini kazanarak bilgisayar bilimleriyle birleşen ESOGÜ programına geçiş yaptım.",
      ],
      en: [
        "Built core mathematical proof habits before transitioning into ESOGÜ's dual Mathematics & Computer Science curriculum.",
      ],
    },
    tags: ["Calculus", "Discrete Math", "Proofs"],
  },
];

export interface CompetencyColumn {
  id: string;
  code: string;
  title: { tr: string; en: string };
  items: { name: { tr: string; en: string }; detail: { tr: string; en: string } }[];
}

export const competencyMatrix: CompetencyColumn[] = [
  {
    id: "ai-agents",
    code: "01",
    title: { tr: "AI & Ajan Sistemleri", en: "AI & Agent Systems" },
    items: [
      {
        name: { tr: "Bilişsel Bellek Mimarisi", en: "Cognitive Memory" },
        detail: { tr: "M_ep / M_sem / M_rule ≤250 tok", en: "M_ep / M_sem / M_rule ≤250 tok" },
      },
      {
        name: { tr: "Graf Tabanlı Erişim", en: "Graph Retrieval" },
        detail: { tr: "PPMI + Personalized PageRank", en: "PPMI + Personalized PageRank" },
      },
      {
        name: { tr: "Karar & Doğrulama", en: "Decision & Evals" },
        detail: { tr: "MCDM Kapısı, SSE İddia Sınama", en: "MCDM Gate, SSE Claim Verification" },
      },
      {
        name: { tr: "Yürütme İzolasyonu", en: "Execution Isolation" },
        detail: { tr: "Bubblewrap Sandbox, git worktree", en: "Bubblewrap Sandbox, git worktree" },
      },
    ],
  },
  {
    id: "robotics-sim",
    code: "02",
    title: { tr: "Robotik & Simülasyon", en: "Robotics & Simulation" },
    items: [
      {
        name: { tr: "ROS 2 Jazzy & Gazebo", en: "ROS 2 Jazzy & Gazebo" },
        detail: { tr: "Gazebo Harmonic, 4 profilli köprü", en: "Gazebo Harmonic, 4-profile bridge" },
      },
      {
        name: { tr: "Güvenlik & Kontrol", en: "Safety & Control" },
        detail: { tr: "Tek sahipli arbiter, PID döngüsü", en: "Single-owner arbiter, PID loop" },
      },
      {
        name: { tr: "MATLAB / Simulink", en: "MATLAB / Simulink" },
        detail: { tr: "53 bloklu DSP, Deep Learning Toolbox", en: "53-block DSP, Deep Learning Toolbox" },
      },
      {
        name: { tr: "Gömülü İletişim", en: "Embedded Link" },
        detail: { tr: "ESP32 TCP telemetri & paketleme", en: "ESP32 TCP telemetry & framing" },
      },
    ],
  },
  {
    id: "math-cs",
    code: "03",
    title: { tr: "Matematik & Temel CS", en: "Mathematics & Core CS" },
    items: [
      {
        name: { tr: "Lineer Cebir & Analiz", en: "Linear Algebra & Calc" },
        detail: { tr: "Geri yayılım, Jacobian, NumPy", en: "Backprop, Jacobian, NumPy matrices" },
      },
      {
        name: { tr: "Zamansal Değerlendirme", en: "Temporal Evaluation" },
        detail: { tr: "Sızıntısız kronolojik ayrım", en: "Leakage-free chronological splits" },
      },
      {
        name: { tr: "Aralıklı Tekrar", en: "Spaced Repetition" },
        detail: { tr: "FSRS v4.5 hatırlama modelleme", en: "FSRS v4.5 retention modeling" },
      },
      {
        name: { tr: "Olasılık & İstatistik", en: "Probability & Stats" },
        detail: { tr: "Kalibrasyon, Poisson, Monte Carlo", en: "Calibration, Poisson, Monte Carlo" },
      },
    ],
  },
  {
    id: "systems-product",
    code: "04",
    title: { tr: "Sistemler & Ürün", en: "Systems & Product" },
    items: [
      {
        name: { tr: "Canlı Android Ürünleri", en: "Android Production" },
        detail: { tr: "Kotlin, Jetpack Compose, Room, Media3", en: "Kotlin, Jetpack Compose, Room, Media3" },
      },
      {
        name: { tr: "Çevrimdışı Mobil", en: "Offline-First Mobile" },
        detail: { tr: "Expo / React Native, AST X-Ray", en: "Expo / React Native, AST X-Ray" },
      },
      {
        name: { tr: "Web & TypeScript", en: "Web & TypeScript" },
        detail: { tr: "Next.js App Router, Tailwind, SSE", en: "Next.js App Router, Tailwind, SSE" },
      },
      {
        name: { tr: "Doğrulama Kültürü", en: "Verification Culture" },
        detail: { tr: "pytest, Vitest, Playwright, lintDebug", en: "pytest, Vitest, Playwright, lintDebug" },
      },
    ],
  },
];

export const currentFocusItems = [
  {
    label: { tr: "Robotik", en: "Robotics" },
    value: { tr: "IEEE ESTÜ Earendil Rover · ARC'26 & ROS 2", en: "IEEE ESTÜ Earendil Rover · ARC'26 & ROS 2" },
  },
  {
    label: { tr: "AI & Sistem", en: "AI & Systems" },
    value: { tr: "CemYildizOS v3 · Apex Agent bellek & eval", en: "CemYildizOS v3 · Apex Agent memory & evals" },
  },
  {
    label: { tr: "Akademik", en: "Academic" },
    value: { tr: "ESOGÜ Matematik & Bilgisayar Bilimleri ('28)", en: "ESOGÜ Math & Computer Science ('28)" },
  },
];

export const uiCopy = {
  header: {
    status: {
      tr: "Eskişehir · AI & Robotik",
      en: "Eskişehir · AI & Robotics",
    },
    nav: {
      projects: { tr: "Projeler", en: "Projects" },
      lab: { tr: "Lab", en: "Lab" },
      updates: { tr: "Güncellemeler", en: "Updates" },
      blog: { tr: "Yazılar", en: "Writing" },
    },
    cmdButton: { tr: "Komut Paleti", en: "Command Palette" },
    menuToggle: { tr: "Menüyü aç/kapat", en: "Toggle navigation" },
  },
  hero: {
    eyebrow: {
      tr: "ESOGÜ Matematik & Bilgisayar Bilimleri · Eskişehir",
      en: "ESOGÜ Math & Computer Science · Eskişehir",
    },
    titlePre: {
      tr: "Merakı ",
      en: "Turning curiosity into ",
    },
    titleItalic: {
      tr: "ölçülebilir",
      en: "verifiable",
    },
    titlePost: {
      tr: " mühendisliğe dönüştürmek.",
      en: " engineering systems.",
    },
    description: {
      tr: "Cem Yıldız — ESOGÜ Matematik ve Bilgisayar Bilimleri 3. sınıf öğrencisi (beklenen mezuniyet 2028) ve IEEE ESTÜ Earendil Rover Team Yazılım Ekibi üyesi. AI ajan sistemleri, robotik/simülasyon yazılımları ve gerçek dünyaya çıkan ürünler geliştiriyorum.",
      en: "Cem Yıldız — 3rd-year Mathematics & Computer Science student at ESOGÜ (expected 2028) and Software Team member at IEEE ESTÜ Earendil Rover Team. Building AI agent harnesses, robotics/simulation software, and shipping products.",
    },
    ctaProjects: { tr: "Projeleri İncele", en: "Explore Projects" },
    ctaCv: { tr: "CV Önizle", en: "Preview CV" },
    ctaPalette: { tr: "Komut Paleti", en: "Command Palette" },
    ctaCopyEmail: { tr: "E-posta Kopyala", en: "Copy Email" },
    ctaCopied: { tr: "Kopyalandı", en: "Copied" },
    ctaLlms: "/llms.txt",
    focusHeading: { tr: "Şu an masada", en: "Current focus" },
    topologyTitle: { tr: "SİSTEM TOPOLOJİSİ", en: "SYSTEM TOPOLOGY" },
    topologyHint: {
      tr: "Bir düğüme tıkla veya üzerine gel — mimari odak ve proje filtresi güncellenir.",
      en: "Click or hover a node to inspect domain focus and jump to filtered projects.",
    },
    topologyJump: { tr: "Bu alandaki projeleri filtrele", en: "Filter projects in this domain" },
  },
  showcase: {
    kicker: { tr: "Seçilmiş İşler", en: "Selected Work" },
    title: { tr: "Doğrulanmış sistemler ve deneyler.", en: "Verified systems and experiments." },
    subtitle: {
      tr: "Her kart gerçek kod, test sonucu, simülasyon çıktısı ve açık sınırlamalarıyla listelenir.",
      en: "Each entry pairs real code, measured benchmarks, or live artifacts with explicit limitations.",
    },
    filters: {
      all: { tr: "Tümü", en: "All" },
      "ai-agents": { tr: "AI & Ajanlar", en: "AI & Agents" },
      "robotics-sim": { tr: "Robotik & Simülasyon", en: "Robotics & Sim" },
      "applied-ml": { tr: "Uygulamalı ML", en: "Applied ML" },
      product: { tr: "Ürün", en: "Product" },
    } as Record<"all" | ProjectCategory, { tr: string; en: string }>,
    featuredBadge: { tr: "Öne Çıkan", en: "Featured" },
    openDrawer: { tr: "Hızlı İncele", en: "Quick Inspect" },
    fullPage: { tr: "Tam Vaka", en: "Full Case" },
    limitLabel: { tr: "Sınır", en: "Limitation" },
  },
  drawer: {
    close: { tr: "Kapat", en: "Close" },
    sections: {
      problem: { tr: "1. Problem & Kısıtlar", en: "1. Problem & Constraints" },
      architecture: { tr: "2. Sistem Mimarisi", en: "2. System Architecture" },
      tradeoffs: { tr: "3. Mühendislik Kararları (Trade-off)", en: "3. Engineering Trade-offs" },
      evidence: { tr: "4. Doğrulanmış Sonuçlar & Sınırlamalar", en: "4. Verified Results & Limitations" },
      links: { tr: "5. Tam Vaka Sayfası & Dış Bağlantılar", en: "5. Full Case Page & External Links" },
    },
    openFullCase: { tr: "Tam vaka sayfasını aç", en: "Open full case study" },
  },
  lab: {
    kicker: { tr: "İnteraktif Lab", en: "Interactive Lab" },
    title: { tr: "Tarayıcıda çalışan iki matematiksel model.", en: "Two live mathematical models in the browser." },
    subtitle: {
      tr: "Statik ekran görüntüleri yerine gerçek zamanlı ayrık Euler PID çözücüsü ve FSRS v4.5 unutma eğrisi simülatörü.",
      en: "Interactive discrete-time Euler PID step-response solver and FSRS v4.5 memory retention scheduler.",
    },
    pid: {
      tag: "LAB 01 · PID",
      title: { tr: "PID Kontrol Tepkisi Simülatörü", en: "PID Control Response Simulator" },
      desc: {
        tr: "2. mertebe kütle-yay-sönümleyici / rover hız-yönelim modelinde Kp, Ki, Kd kazançlarının birim basamak tepkisine etkisini anlık hesaplar.",
        en: "Real-time discrete Euler step-response simulation on a 2nd-order plant (mass-spring-damper / rover heading-velocity loop).",
      },
      presets: {
        critical: { tr: "Critically Damped", en: "Critically Damped" },
        underdamped: { tr: "Underdamped", en: "Underdamped" },
        overdamped: { tr: "Overdamped", en: "Overdamped" },
      },
      metrics: {
        overshoot: { tr: "Aşım (Overshoot)", en: "Overshoot" },
        settling: { tr: "Yerleşme (Settling)", en: "Settling Time" },
        sse: { tr: "Kalıcı Hata", en: "Steady-State Err" },
      },
    },
    fsrs: {
      tag: "LAB 02 · FSRS v4.5",
      title: { tr: "FSRS Bellek Unutma Eğrisi & Tekrar Zamanlayıcı", en: "FSRS Memory Forgetting Curve & Scheduler" },
      desc: {
        tr: "VERBA motorunda kullanılan R(t) = (1 + t/(9S))⁻¹ modeliyle kararlılık (S) ve hedef hatırlama eşiğine (R_target) göre optimum tekrar gününü hesaplar.",
        en: "Computes R(t) = (1 + t/(9S))⁻¹ used in VERBA to determine the optimal next review interval from stability S and target recall R_target.",
      },
      stabilityLabel: { tr: "Bellek Kararlılığı (S · gün)", en: "Memory Stability (S · days)" },
      targetLabel: { tr: "Hedef Hatırlama (R_target)", en: "Target Recall (R_target)" },
      optimalDay: { tr: "Optimum Tekrar Günü", en: "Optimal Next Review" },
      daysUnit: { tr: "gün", en: "days" },
    },
  },
  timeline: {
    kicker: { tr: "Deneyim & Eğitim", en: "Experience & Education" },
    title: { tr: "Eğitim, ekip üretimi ve mühendislik hattı.", en: "Education, team engineering, and build log." },
    expand: { tr: "Detayları aç", en: "Expand details" },
    collapse: { tr: "Detayları gizle", en: "Hide details" },
  },
  stack: {
    kicker: { tr: "Yetkinlik Matrisi", en: "Capability Matrix" },
    title: { tr: "Dört ana eksende üretim araçları.", en: "Four engineering pillars without fake percentages." },
  },
  journal: {
    kicker: { tr: "Güncellemeler & Yazılar", en: "Updates & Writing" },
    title: { tr: "Masanın üstünde ve teknik notlar.", en: "Active journal and technical notes." },
    allUpdates: { tr: "Tüm güncellemeler", en: "All updates" },
    allPosts: { tr: "Tüm yazılar", en: "All articles" },
    reviewDeskTitle: { tr: "AI İnceleme Masası", en: "AI Review Desk" },
    reviewDeskDesc: {
      tr: "Sınırlandırılmış iddiaları Araştırmacı, Kuşkucu ve Doğrulayıcı rolleriyle kaynaklara karşı sınayan canlı SSE inceleme tezgâhı.",
      en: "Experimental live SSE verification bench testing bounded claims against primary citations across Researcher, Skeptic, and Verifier roles.",
    },
    reviewDeskCta: { tr: "İnceleme Masasını Aç", en: "Open Review Desk" },
  },
  contact: {
    kicker: { tr: "İletişim", en: "Contact" },
    title: {
      tr: "AI mühendisliği, robotik yazılım veya araştırma işbirliği için ulaşabilirsin.",
      en: "Open to AI engineering, robotics software, and research collaborations.",
    },
    desc: {
      tr: "Staj, proje ortaklığı veya teknik bir soru için doğrudan e-posta atabilir ya da CV'mi inceleyebilirsin.",
      en: "Reach out directly by email for internships, technical collaborations, or preview my CV.",
    },
  },
  footer: {
    updated: { tr: "Son güncelleme: 29.11.2026", en: "Last updated: 29.11.2026" },
    location: { tr: "Cem Yıldız · Eskişehir, TR", en: "Cem Yıldız · Eskişehir, TR" },
    copyEmail: { tr: "E-postayı kopyala", en: "Copy email" },
    copied: { tr: "Kopyalandı", en: "Copied" },
    cv: { tr: "CV (PDF)", en: "CV (PDF)" },
    reviewDesk: { tr: "AI İnceleme Masası", en: "AI Review Desk" },
  },
};

export function localize<T extends { tr: string; en: string }>(obj: T, locale: Locale): string {
  return obj[locale];
}
