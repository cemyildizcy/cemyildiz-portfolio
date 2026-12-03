export type Locale = "tr" | "en";

export type LocalizedText = {
  tr: string;
  en: string;
};

export type ProjectCategory =
  | "ai-agents"
  | "robotics-sim"
  | "applied-ml"
  | "product";

export type ProjectDiagramType = "earendil" | "apex" | "eews" | "verba";

export type ProjectMetric = {
  label: LocalizedText;
  value: string;
  valueLocalized?: LocalizedText;
};

export type ProjectTradeoff = {
  decision: LocalizedText;
  rationale: LocalizedText;
};

export type Project = {
  slug: string;
  aliases?: string[];
  category: ProjectCategory;
  featured?: boolean;
  archived?: boolean;
  year: string;
  title: LocalizedText;
  shortTitle: string;
  shortTitleLocalized?: LocalizedText;
  subtitle: LocalizedText;
  short: LocalizedText;
  status: LocalizedText;
  role: LocalizedText;
  premise: LocalizedText;
  architectureSummary: LocalizedText;
  diagramType?: ProjectDiagramType;
  tradeoffs: ProjectTradeoff[];
  evidence: { tr: string[]; en: string[] };
  contribution: { tr: string[]; en: string[] };
  aiRole: LocalizedText;
  limits: LocalizedText;
  metrics: ProjectMetric[];
  stack: string[];
  links: { label: LocalizedText; href: string }[];
  caseHref: string;
  image?: {
    src: string;
    alt: LocalizedText;
    width: number;
    height: number;
  };
};

export function pickText(text: LocalizedText, locale: Locale = "tr"): string {
  return text[locale];
}

export const primaryProjects: Project[] = [
  {
    slug: "earendil-rover",
    category: "robotics-sim",
    featured: true,
    year: "2026",
    shortTitle: "Earendil Rover",
    title: {
      tr: "Earendil Rover — Otonom Seyrüsefer & Kontrol İstasyonu",
      en: "Earendil Rover — Autonomous Navigation & Control Station",
    },
    subtitle: {
      tr: "IEEE ESTÜ Earendil Rover Team · 4 Profilli Seyrüsefer ve Safety Arbiter",
      en: "IEEE ESTÜ Earendil Rover Team · 4-Profile Navigation & Safety Arbiter",
    },
    short: {
      tr: "IEEE ESTÜ Earendil Rover Team için geliştirilen; SIM, Gazebo Harmonic, ROS 2 Jazzy ve ESP32 TCP profillerini tek sahipli safety arbiter altında birleştiren otonom seyrüsefer ve kontrol istasyonu.",
      en: "Autonomous navigation and ground control station for IEEE ESTÜ Earendil Rover Team, unifying SIM, Gazebo Harmonic, ROS 2 Jazzy, and ESP32 TCP profiles under a single-owner safety arbiter.",
    },
    status: {
      tr: "ARC'26 Simülasyonu Doğrulandı · Saha Testi Açık",
      en: "ARC'26 Simulation Verified · Field Test Open",
    },
    role: {
      tr: "Yazılım Ekibi Üyesi · Otonomi & Kontrol Arayüzü",
      en: "Software Team Member · Autonomy & Control Interface",
    },
    premise: {
      tr: "Simülatörde çalışan bir seyrüsefer döngüsü ile fiziksel rover telemetrisi arasında geçiş yaparken birden fazla kontrol kaynağının komut çakışması üretmesini nasıl önleriz?",
      en: "How do we switch cleanly between kinematic simulation, Gazebo, ROS 2, and hardware links without dual-writer command conflicts on the rover actuators?",
    },
    architectureSummary: {
      tr: "Sistem; üst katmanda 4 profilli operatör GUI'si (SIM, Gazebo Harmonic, ROS 2 Jazzy, ESP32 TCP), ortada tek sahipli bir safety arbiter (hız sınırı, watchdog zaman aşımı, acil durdurma önceliği) ve altta adaptör katmanı üzerinden çalışan ROS 2 donanım köprüsü (M8N GPS/pusula & ESP32 seri telemetri) ile simülatör arayüzlerinden oluşur.",
      en: "A four-profile operator console (SIM, Gazebo Harmonic, ROS 2 Jazzy, ESP32 TCP) routes all motion intents through a single-owner safety arbiter enforcing velocity clamps, heartbeat watchdogs, and e-stop preemption above the ROS 2 hardware bridge (M8N GPS/compass & ESP32 serial telemetry) and simulator adapters.",
    },
    diagramType: "earendil",
    tradeoffs: [
      {
        decision: {
          tr: "Tek sahipli safety arbiter (single-owner gate)",
          en: "Single-owner safety arbiter",
        },
        rationale: {
          tr: "Otonom planlayıcı ile manuel teleop'un aynı anda aktüatörlere yazması yerine tüm komutları tek hakem düğümünden geçirip deterministik öncelik sırası uyguladık.",
          en: "Instead of letting autonomy and manual teleop race on actuator topics, all velocity intents pass through one deterministic arbiter with watchdog preemption.",
        },
      },
      {
        decision: {
          tr: "4 profilli ortak sözleşme (SIM / Gazebo / ROS 2 / ESP32)",
          en: "4-profile unified transport contract",
        },
        rationale: {
          tr: "Fiziksel şasi sahaya çıkmadan önce aynı görev mantığını saf Python simülasyonu ve Gazebo Harmonic üzerinde 95 birim/entegrasyon testiyle doğrulamayı sağladı.",
          en: "Enabled running identical mission state machines across lightweight Python SIM, Gazebo Harmonic, ROS 2 Jazzy, and ESP32 TCP without rewriting planner logic.",
        },
      },
    ],
    evidence: {
      tr: [
        "ARC'26 görev simülasyonunda 200.0/200.0 puan ve 0 çarpışma elde edildi.",
        "4 bağlantı profili (SIM, Gazebo Harmonic, ROS 2 Jazzy, ESP32 TCP) tek kontrol sözleşmesi altında birleştirildi.",
        "95/95 pytest test paketi safety arbiter, durum makinesi ve protokol sınırlarını doğruluyor; M8N GPS/pusula ESP32 firmware'i ve ROS 2 köprüsü canlı telemetride sahte ölçüm üretmeyecek şekilde doğrulandı.",
      ],
      en: [
        "Achieved 200.0/200.0 mission score with 0 collisions in the ARC'26 simulation benchmark.",
        "Unified 4 runtime profiles (SIM, Gazebo Harmonic, ROS 2 Jazzy, ESP32 TCP) behind one transport contract.",
        "95/95 pytest tests pass across safety arbiter invariants, state transitions, and packet framing; M8N GPS/compass ESP32 firmware and ROS 2 bridge verified to suppress stale/invalid measurements.",
      ],
    },
    contribution: {
      tr: [
        "Tek sahipli safety arbiter akışını, görev durum makinesini ve 4 profilli GUI mimarisini geliştirdim.",
        "Simülasyon doğrulama senaryolarını ve 95 testlik pytest doğrulama paketini yazdım.",
      ],
      en: [
        "Built the single-owner safety arbiter flow, mission state machine, and 4-profile control GUI.",
        "Authored simulation verification scenarios and the 95-test pytest suite.",
      ],
    },
    aiRole: {
      tr: "Mimari seçeneklerin karşılaştırılması ve test senaryolarının yapılandırılmasında yapay zekâ araçlarından yararlandım; safety arbiter kuralları ve simülasyon kabul kontrolleri tarafımdan doğrulandı.",
      en: "Used AI tools to explore architecture alternatives and structure test cases; safety arbiter invariants and simulation acceptance checks were verified directly.",
    },
    limits: {
      tr: "200.0/200.0 skoru ve 95/95 test sonucu simülasyon ve masaüstü donanım-in-the-loop doğrulamasıdır; açık hava GPS fix'i, pusula kalibrasyonu ve fiziksel arazi koşullarında saha donanım testi henüz açıktır.",
      en: "The 200.0/200.0 score and 95/95 tests reflect simulation and benchtop verification; open-sky GPS fix, compass calibration, and physical outdoor field validation on the full rover hardware remain open.",
    },
    metrics: [
      { label: { tr: "ARC'26 Sim", en: "ARC'26 Sim" }, value: "200.0/200" },
      { label: { tr: "Çarpışma", en: "Collisions" }, value: "0" },
      { label: { tr: "Pytest", en: "Pytest" }, value: "95/95" },
      { label: { tr: "Profiller", en: "Profiles" }, value: "4" },
    ],
    stack: ["Python", "ROS 2 Jazzy", "Gazebo Harmonic", "ESP32 TCP", "PySide/GUI", "pytest"],
    links: [
      {
        label: { tr: "Rover Vitrini", en: "Rover Showcase" },
        href: "/rover",
      },
    ],
    caseHref: "/work/earendil-rover",
  },
  {
    slug: "gundem-ai",
    aliases: ["gundemai"],
    category: "product",
    featured: true,
    year: "2026",
    shortTitle: "GündemAI",
    shortTitleLocalized: { tr: "GündemAI", en: "GündemAI" },
    title: {
      tr: "GündemAI — Android & Haber Platformu",
      en: "GündemAI — Android & News Platform",
    },
    subtitle: {
      tr: "Google Play Production & v2 Yeniden İnşa · Kotlin, Compose, Room & Fastify/PostgreSQL VPS",
      en: "Google Play Production & v2 Rebuild · Kotlin, Compose, Room & Fastify/PostgreSQL VPS",
    },
    short: {
      tr: "Google Play'de yayındaki Android uygulamasının ardından; kendi VPS'imde Node 24 + Fastify + PostgreSQL API'ye geçişle ve sade editoryal arayüzle yeniden inşa edilen haber platformu.",
      en: "News platform live on Google Play and currently undergoing a full v2 rebuild—migrating from legacy Firebase/edge infrastructure to a self-hosted Node 24 + Fastify + PostgreSQL VPS API.",
    },
    status: {
      tr: "Google Play Yayında · v2 VPS Yeniden İnşa Sürecinde",
      en: "Live on Google Play · v2 VPS Rebuild Active",
    },
    role: {
      tr: "Ürün, Mobil & Backend Mühendisi",
      en: "Product, Mobile & Backend Engineer",
    },
    premise: {
      tr: "Yoğun haber akışını özgün kaynak bağlantısını ve çevrimdışı erişimi koruyarak sunarken, dış bulut bağımlılıklarından kendi VPS sunucumdaki denetlenebilir bir API hattına nasıl taşırız?",
      en: "How can daily news briefings preserve publisher provenance and offline reliability while migrating from third-party serverless dependencies to an auditable self-hosted VPS API?",
    },
    architectureSummary: {
      tr: "Android istemcisi Jetpack Compose + Room offline-first önbellek, WorkManager arka plan eşitlemesi ve Media3 oynatıcıyla çalışır. Sunucu katmanı eski Firebase/Cloudflare yapısından kendi VPS'im üzerinde çalışan Node 24 + Fastify + PostgreSQL API'ye (`/readyz`, `/v2/news`) taşınmaktadır.",
      en: "The Android client pairs Jetpack Compose with a Room offline-first cache, WorkManager sync, and Media3 playback. The backend is migrating from legacy Firebase/Cloudflare infrastructure to a self-hosted VPS running Node 24 + Fastify + PostgreSQL (`/readyz`, `/v2/news`).",
    },
    tradeoffs: [
      {
        decision: {
          tr: "Yönetilen bulut yerine Node 24 + Fastify + PostgreSQL VPS API",
          en: "Self-hosted Node 24 + Fastify + PostgreSQL VPS over managed cloud",
        },
        rationale: {
          tr: "Veri işleme, ingest karantina kurtarma ve API yanıt sözleşmeleri üzerinde tam kontrol sağlamak için sunucu hattı kendi VPS'ime taşındı.",
          en: "Moving ingestion, quarantine recovery, and API contracts onto a self-hosted VPS gives deterministic control without vendor lock-in.",
        },
      },
      {
        decision: {
          tr: "Room tabanlı offline-first önbellek ve zorunlu kaynak atfı",
          en: "Room-backed offline cache + mandatory source attribution",
        },
        rationale: {
          tr: "Ağ kesintilerinde son eşzamanlı akış korunur; özetlenen her başlıkta doğrudan birincil haber kaynağına bağlantı bırakılır.",
          en: "Reading directly from Room prevents blank states on flaky connections, and every topic keeps direct links to original reporting.",
        },
      },
    ],
    evidence: {
      tr: [
        "İlk sürüm Google Play production kanalında (com.gundemai.app) ve gundemai.web.app üzerinde yayında.",
        "Yeniden inşa dalında 76 test paketinde 562+ birim/entegrasyon testi, 0 lintDebug hatası ve Room/WorkManager cihaz doğrulamaları yürütüldü.",
        "Kendi VPS'imde Node 24 + Fastify + PostgreSQL API (`/readyz`, `/v2/news`) canlıya alınarak eski Firebase akışından geçiş başlatıldı.",
      ],
      en: [
        "Initial production release live on Google Play (com.gundemai.app) and web (gundemai.web.app).",
        "Ongoing v2 rebuild maintains 562+ tests across 76 suites, 0 lintDebug errors, and device-verified Room/WorkManager instrumentation.",
        "Self-hosted Node 24 + Fastify + PostgreSQL VPS API (`/readyz`, `/v2/news`) is online, replacing the legacy Firebase pipeline.",
      ],
    },
    contribution: {
      tr: [
        "Jetpack Compose editoryal arayüzünü, Room/WorkManager çevrimdışı veri katmanını ve Media3 oynatım akışını geliştirdim.",
        "Node 24 + Fastify + PostgreSQL VPS API geçişini, ingest hattını ve Android cihaz doğrulamalarını yönetiyorum.",
      ],
      en: [
        "Engineered the Jetpack Compose editorial UI, Room/WorkManager offline data layer, and Media3 playback flow.",
        "Leading the Node 24 + Fastify + PostgreSQL VPS API migration, ingestion pipeline, and Android instrumentation verification.",
      ],
    },
    aiRole: {
      tr: "Araştırma, seçenek üretme, uygulama ve inceleme döngülerinde yapay zekâ desteği kullandım; mimari kararlar ve yayın kapıları bana aittir.",
      en: "Used AI assistance during research, implementation, and review loops; architecture decisions and release gates remain mine.",
    },
    limits: {
      tr: "Buradaki ekran görüntüsü Ağustos 2026 tarihli önceki Google Play (v1.1.6) sürümüne aittir. Yeni editoryal v2 Android arayüzü ve Node 24 + Fastify + PostgreSQL VPS geçişi aktif yeniden inşa ve doğrulama aşamasındadır; henüz final Play Store güncellemesi olarak yayımlanmamıştır.",
      en: "The screenshot shown is from the earlier August 2026 Google Play release (v1.1.6). The redesigned v2 Android UI and Node 24 + Fastify + PostgreSQL VPS backend are actively in rebuild/verification and have not yet shipped as the final Play Store update.",
    },
    metrics: [
      { label: { tr: "Test / Suite", en: "Tests / Suites" }, value: "562+ / 76" },
      {
        label: { tr: "lintDebug", en: "lintDebug" },
        value: "0 hata",
        valueLocalized: { tr: "0 hata", en: "0 errors" },
      },
      {
        label: { tr: "Backend", en: "Backend" },
        value: "Fastify + PG",
        valueLocalized: { tr: "Fastify + PG", en: "Fastify + PG" },
      },
    ],
    stack: ["Kotlin", "Jetpack Compose", "Room", "WorkManager", "Node 24", "Fastify", "PostgreSQL"],
    links: [
      {
        label: { tr: "Google Play'de görüntüle", en: "View on Google Play" },
        href: "https://play.google.com/store/apps/details?id=com.gundemai.app",
      },
      {
        label: { tr: "Web sürümünü aç", en: "Open Web App" },
        href: "https://gundemai.web.app",
      },
    ],
    caseHref: "/work/gundem-ai",
    image: {
      src: "/images/projects/gundemai/bugunun-gundemi.png",
      alt: {
        tr: "GündemAI'nin Ağustos 2026 Google Play üretim sürümüne ait arşiv ekran görüntüsü (v2 yeniden inşa sürüyor)",
        en: "Archive Google Play screenshot from GündemAI's August 2026 release (v2 rebuild in progress)",
      },
      width: 1080,
      height: 1920,
    },
  },
  {
    slug: "apex-agent",
    category: "ai-agents",
    year: "2026",
    shortTitle: "Apex Agent",
    title: {
      tr: "Apex Agent — Bilişsel Bellek & Ajan Harness'ı",
      en: "Apex Agent — Cognitive Memory & Agent Harness",
    },
    subtitle: {
      tr: "3 Katmanlı Bellek, PPMI+PPR Graf Erişimi & İzole Sandbox Yürütme",
      en: "3-Tier Memory, PPMI+PPR Graph Retrieval & Sandboxed Execution",
    },
    short: {
      tr: "Epizodik, anlamsal ve <=250 token kural belleğini PPMI+PPR graf erişimi ve MCDM karar kapısıyla birleştiren; Bubblewrap sandbox ve git worktree izolasyonlu ajan altyapısı.",
      en: "Agent harness combining 3-tier memory (episodic, semantic, and <=250-token rules), PPMI+PPR retrieval, an MCDM decision gate, and Bubblewrap + git worktree isolation.",
    },
    status: {
      tr: "259 Birim Testi Doğrulandı",
      en: "259 Unit Tests Verified",
    },
    role: {
      tr: "Sistem Mimarı & Geliştirici",
      en: "Systems Architect & Developer",
    },
    premise: {
      tr: "Uzun süreli ajan oturumlarında bağlam penceresini şişirmeden geçmiş deneyimleri nasıl geri çağırır ve dosya sistemine zarar vermeden araç çalıştırmayı nasıl sınırlarız?",
      en: "How can an agent retrieve relevant long-horizon memory within strict token budgets while executing code inside deterministic filesystem and git boundaries?",
    },
    architectureSummary: {
      tr: "Bellek katmanı epizodik (M_ep), anlamsal (M_sem) ve sıkı bütçeli kural (M_rule ≤ 250 token) depolarına ayrılır. Erişim motoru PPMI ortak-geçiş grafı üzerinde Personalized PageRank (PPR) koşar; MCDM kapısı eylem maliyet/riskini puanlar ve yürütme Bubblewrap sandbox + git worktree içinde gerçekleşir.",
      en: "Memory splits into episodic (M_ep), semantic (M_sem), and compact rule (M_rule ≤ 250 tokens) stores. Retrieval runs Personalized PageRank over a PPMI co-occurrence graph, an MCDM gate scores action risk, and execution runs inside Bubblewrap + git worktree sandboxes.",
    },
    diagramType: "apex",
    tradeoffs: [
      {
        decision: {
          tr: "Saf vektör RAG yerine PPMI + Personalized PageRank",
          en: "PPMI + Personalized PageRank alongside dense lookup",
        },
        rationale: {
          tr: "Yalnız anlamsal benzerlik çok adımlı nedensel bağları kaçırabildiği için kavramlar arası ilişki grafında PPR yayılımı ile daha kararlı bağlam çekimi sağlandı.",
          en: "Dense similarity alone misses multi-hop structural dependencies; propagating scores over a PPMI graph surfaces linked rules and episodes deterministically.",
        },
      },
      {
        decision: {
          tr: "250 token kural bütçesi ve Bubblewrap + git worktree",
          en: "250-token rule cap + Bubblewrap/worktree isolation",
        },
        rationale: {
          tr: "Kural belleğinin zamanla prompt'u boğmasını engellemek için sert token sınırı konuldu; her kod müdahalesi izole worktree içinde doğrulandı.",
          en: "Hard-capping rule memory prevents prompt bloat over long runs, while Bubblewrap and git worktree keep workspace mutations reversible.",
        },
      },
    ],
    evidence: {
      tr: [
        "3 katmanlı bellek mimarisi: M_ep (epizodik), M_sem (anlamsal) ve M_rule (<= 250 token sınırı).",
        "PPMI + Personalized PageRank (PPR) graf erişimi ve çok kriterli MCDM karar kapısı uygulandı.",
        "Bubblewrap sandbox + git worktree izolasyonu üzerinde 259 birim testi geçiyor.",
      ],
      en: [
        "3-tier memory architecture: M_ep (episodic), M_sem (semantic), and M_rule (≤ 250 token cap).",
        "Implemented PPMI + Personalized PageRank (PPR) retrieval and multi-criteria MCDM decision gating.",
        "259 unit tests passing across memory tiers, retrieval math, and Bubblewrap/git worktree isolation.",
      ],
    },
    contribution: {
      tr: [
        "Bellek şemalarını, PPMI+PPR erişim hattını, MCDM karar kapısını ve sandbox sarmalayıcısını tasarlayıp kodladım.",
        "259 birim testinden oluşan çekirdek doğrulama paketini oluşturdum.",
      ],
      en: [
        "Designed and implemented the memory tiers, PPMI+PPR retriever, MCDM decision gate, and sandbox wrapper.",
        "Built the 259-test unit verification suite.",
      ],
    },
    aiRole: {
      tr: "Modül prototipleme ve test kenar durumlarını genişletmede yapay zekâdan yararlandım; graf matematiği, token bütçesi ve izolasyon sınırları tarafımdan doğrulandı.",
      en: "Used AI assistance for module prototyping and edge-case test generation; graph math, token budgets, and sandbox boundaries were verified directly.",
    },
    limits: {
      tr: "259 test çekirdek birim ve entegrasyon davranışını kapsar; uzun dönem açık uçlu kıyaslama (benchmark) ölçümleri farklı temel modellere göre değişebilir.",
      en: "The 259 tests verify core unit and isolation contracts; end-to-end long-horizon benchmark scores depend on the underlying foundation model used.",
    },
    metrics: [
      { label: { tr: "Birim Test", en: "Unit Tests" }, value: "259" },
      { label: { tr: "Kural Bütçesi", en: "Rule Cap" }, value: "≤250 tok" },
      { label: { tr: "Bellek", en: "Memory" }, value: "3-Tier" },
    ],
    stack: ["Python", "PPMI + PPR", "MCDM", "Bubblewrap", "git worktree", "pytest"],
    links: [],
    caseHref: "/work/apex-agent",
  },
  {
    slug: "deprem-eews",
    category: "robotics-sim",
    year: "2026",
    shortTitle: "Deprem EEWS",
    shortTitleLocalized: { tr: "Deprem EEWS", en: "Earthquake EEWS" },
    title: {
      tr: "Türkiye Deprem Erken Uyarı Sistemi (EEWS)",
      en: "Türkiye Earthquake Early Warning System (EEWS)",
    },
    subtitle: {
      tr: "USGS + EarthScope IU.ANTO · 53 Bloklu Simulink & Çift Deep Learning",
      en: "USGS + EarthScope IU.ANTO · 53-Block Simulink & Dual Deep Learning",
    },
    short: {
      tr: "Gerçek USGS ve EarthScope IU.ANTO (Ankara) 3 eksenli sismogramları üzerinde çalışan; 53 bloklu MATLAB R2026a / Simulink modeli ve çift LSTM + Mw regresyon ağıyla 3 kademeli Uyari_Kodu (0/1/2) üreten erken uyarı simülasyonu.",
      en: "Early-warning simulation operating on real USGS + EarthScope IU.ANTO (Ankara) 3-axis seismograms via a 53-block MATLAB R2026a / Simulink pipeline and dual Deep Learning Toolbox models (LSTM + Mw regression) outputting 3-tier Uyari_Kodu (0/1/2).",
    },
    status: {
      tr: "Simulink Modeli & Gerçek Sismogram Replay",
      en: "Simulink Model & Real Seismogram Replay",
    },
    role: {
      tr: "Sinyal İşleme & Simülasyon Geliştiricisi",
      en: "Signal Processing & Simulation Developer",
    },
    premise: {
      tr: "Ankara IU.ANTO istasyonunun gerçek 3 eksenli sismogram akışında, P-dalgası başlangıç penceresinden yararlanarak yanlış alarmı sınırlayan çok kademeli bir erken uyarı mimarisi Simulink'te nasıl modellenir?",
      en: "How can a multi-tier early warning decision pipeline be modeled in Simulink over real 3-axis IU.ANTO seismograms to classify initial P-wave windows and estimate Mw magnitude?",
    },
    architectureSummary: {
      tr: "3 eksenli (BHZ/BHN/BHE) sismogram sinyalleri 53 bloklu Simulink akışında ön işleme ve STA/LTA tetikleme katmanından geçer; paralel çift Deep Learning Toolbox bloğu (LSTM sınıflandırıcı + Mw regresyonu) çıktıları karar mantığında birleşerek Uyari_Kodu (0, 1, 2) üretir.",
      en: "3-axis (BHZ/BHN/BHE) seismograms feed a 53-block Simulink DSP and STA/LTA trigger pipeline, routing windows into dual Deep Learning Toolbox blocks (LSTM classifier + Mw regressor) fused into a 3-tier Uyari_Kodu (0/1/2).",
    },
    diagramType: "eews",
    tradeoffs: [
      {
        decision: {
          tr: "Tek eşikli STA/LTA yerine çift LSTM + Mw regresyonu",
          en: "Dual LSTM + Mw regression over single-threshold STA/LTA",
        },
        rationale: {
          tr: "Yalnız genlik eşiği yerel gürültülerde yanlış tetik üretebildiği için sekans sınıflandırma ve büyüklük tahminini ayrı ağlara bölerek 3 kademeli uyarı mantığı kuruldu.",
          en: "Amplitude triggers alone are vulnerable to local transient noise; separating sequence detection (LSTM) and magnitude estimation (Mw) stabilizes the 0/1/2 alert code.",
        },
      },
      {
        decision: {
          tr: "Sentetik dalga yerine gerçek EarthScope IU.ANTO kayıtları",
          en: "Real EarthScope IU.ANTO waveforms over synthetic sine bursts",
        },
        rationale: {
          tr: "Gerçek istasyon gürültü tabanı ve 3 eksen faz gecikmeleri altında sistem davranışını görmek için USGS olay kataloğuyla eşleştirilmiş gerçek sismogramlar kullanıldı.",
          en: "Replaying real USGS-indexed IU.ANTO recordings exposes authentic station noise floors and 3-axis phase behavior.",
        },
      },
    ],
    evidence: {
      tr: [
        "Gerçek USGS olay kataloğu ve EarthScope IU.ANTO (Ankara) 3 eksenli sismogram verileri üzerinde çalıştırıldı.",
        "MATLAB R2026a / Simulink ortamında 53 bloklu uçtan uca sinyal işleme ve karar modeli kuruldu.",
        "Çift Deep Learning Toolbox ağı (LSTM + Mw regresyonu) ile 3 kademeli Uyari_Kodu (0/1/2) üretimi doğrulandı.",
      ],
      en: [
        "Evaluated on real USGS event records paired with EarthScope IU.ANTO (Ankara) 3-axis seismograms.",
        "Built a 53-block end-to-end DSP and decision pipeline in MATLAB R2026a / Simulink.",
        "Integrated dual Deep Learning Toolbox networks (LSTM + Mw regression) driving 3-tier Uyari_Kodu (0/1/2).",
      ],
    },
    contribution: {
      tr: [
        "USGS + EarthScope veri çekim/replay hattını, 53 bloklu Simulink modelini ve çift ağ karar mantığını oluşturdum.",
        "Uyarı eşiklerini ve yanlış tetik davranışını simülasyon senaryolarında inceledim.",
      ],
      en: [
        "Built the USGS + EarthScope waveform ingestion pipeline, 53-block Simulink model, and dual-network decision logic.",
        "Analyzed alert thresholds and false-trigger behavior across replay scenarios.",
      ],
    },
    aiRole: {
      tr: "MATLAB/Simulink blok parametrelerinin dokümantasyonu ve veri hazırlama betiklerinde yapay zekâ desteği kullandım; sinyal akışı ve model çalıştırma çıktıları doğrudan gözlendi.",
      en: "Used AI support for MATLAB/Simulink scripting and documentation; signal routing and simulation runs were verified directly in MATLAB R2026a.",
    },
    limits: {
      tr: "Bu çalışma akademik/simülasyon prototipidir ve tek istasyon (IU.ANTO) replay verisine dayanır; gerçek zamanlı sismik ağ operasyonu veya resmi afet uyarısı yerine geçmez.",
      en: "This is an academic simulation prototype based on single-station (IU.ANTO) historical replay; it is not a certified operational public warning system.",
    },
    metrics: [
      { label: { tr: "Simulink", en: "Simulink" }, value: "53" },
      { label: { tr: "İstasyon", en: "Station" }, value: "IU.ANTO" },
      { label: { tr: "Uyarı", en: "Alert Tier" }, value: "0 / 1 / 2" },
    ],
    stack: ["MATLAB R2026a", "Simulink", "Deep Learning Toolbox", "LSTM", "USGS / EarthScope"],
    links: [],
    caseHref: "/work/deprem-eews",
  },
  {
    slug: "verba",
    category: "product",
    year: "2026",
    shortTitle: "VERBA",
    shortTitleLocalized: { tr: "VERBA v4.0.0", en: "VERBA v4.0.0" },
    title: {
      tr: "VERBA v4.0.0 — ESOGÜ Erasmus+ Çevrimdışı Hazırlık Uygulaması",
      en: "VERBA v4.0.0 — Offline-First ESOGÜ Erasmus+ Exam App",
    },
    subtitle: {
      tr: "Expo / React Native · 375 Resmî ESOGÜ Sorusu, 51 Günlük Plan & FSRS v4.5",
      en: "Expo / React Native · 375 Official ESOGÜ Items, 51-Day Plan & FSRS v4.5",
    },
    short: {
      tr: "ESOGÜ Erasmus+ İngilizce Sınavı'nın Cloze + Reading ağırlıklı 80 soruluk güncel formatı için geliştirilen; 375 resmî soru, 51 günlük plan, 8 ünite × 4 düğüm patikası ve 4 davranış bilimi aktivasyon mekaniği içeren imzalı Release APK (v4.0.0) Android uygulaması.",
      en: "Signed Release APK (v4.0.0) offline-first Android app built for ESOGÜ's 80-question Cloze + Reading weighted Erasmus+ English Exam, featuring 375 official ESOGÜ questions, a 51-day plan, an 8×4 interactive path, and 4 behavioral activation mechanics.",
    },
    status: {
      tr: "v4.0.0 İmzalı Release APK Doğrulandı",
      en: "v4.0.0 Signed Release APK Verified",
    },
    role: {
      tr: "Ürün Araştırması & Mobil Geliştirici",
      en: "Product Research & Mobile Developer",
    },
    premise: {
      tr: "80 soruluk, yanlışın doğruyu götürmediği ESOGÜ Erasmus+ formatında (Cloze + Reading ağırlıklı) başlama üşengeçliğini mekanik olarak kıran, tamamen çevrimdışı çalışan ve ilerlemeyi kanıtlı puan projeksiyonuna bağlayan bir hazırlık sistemi nasıl kurulur?",
      en: "How can an offline-first mobile app break study-initiation friction for ESOGÜ's 80-question, no-penalty Erasmus+ exam format while grounding progress in empirical Bayesian score projections?",
    },
    architectureSummary: {
      tr: "Expo / React Native istemcisi yerel SQLite/AsyncStorage üzerinde FSRS v4.5 aralıklı tekrar motorunu, 375 resmî ESOGÜ sorusunu (2018–2024 havuzu), 51 günlük çalışma planını ve 8 ünite × 4 düğümlük (32 düğüm) etkileşimli patikayı tamamen çevrimdışı çalıştırır. Başlama sürtünmesini azaltmak için 4 davranış bilimi aktivasyon mekaniği içerir.",
      en: "The Expo / React Native app runs completely offline over local storage, pairing an FSRS v4.5 scheduler with 375 official ESOGÜ items (2018–2024 format), a 51-day plan, an 8-unit × 4-node (32-node) interactive path, and 4 behavioral activation mechanics.",
    },
    diagramType: "verba",
    tradeoffs: [
      {
        decision: {
          tr: "Yapay motivasyon yerine 4 davranış bilimi aktivasyon mekaniği",
          en: "4 behavioral activation mechanics over motivational clichés",
        },
        rationale: {
          tr: "Klişe teşvik metinleri yerine 2 dakikalık tek-tık ısınma, 10 dakikalık seri kurtarma, kademeli 'şimdiki 1 adım' kartı ve Empirical Bayes (Laplace α=10) puan projeksiyonu kuruldu.",
          en: "Replaced generic motivational copy with a 2-minute 3-item warmup, 10-minute streak rescue, single-step progressive disclosure, and Empirical Bayes (Laplace α=10) score projection.",
        },
      },
      {
        decision: {
          tr: "ESOGÜ 2018–2024 formatına odaklanan saf offline-first Release APK",
          en: "ESOGÜ 2018–2024 focused pure offline-first Release APK",
        },
        rationale: {
          tr: "Eski genel sınav kalıntıları temizlenerek 4 şıklı (A–D) 80 soruluk güncel ESOGÜ Cloze + Reading ağırlığına ve FSRS v4.5 tekrar motoruna odaklanıldı.",
          en: "Stripped legacy multi-exam clutter to focus strictly on ESOGÜ's 4-option, 80-question Cloze + Reading format and local FSRS v4.5 scheduling.",
        },
      },
    ],
    evidence: {
      tr: [
        "375 resmî ESOGÜ sorusu (Cloze + Reading ağırlıklı 80 soruluk güncel format), 51 günlük çalışma planı ve 8 ünite × 4 düğüm etkileşimli patika içerir.",
        "4 davranış bilimi aktivasyon mekaniği (2 dk ısınma, 10 dk seri kurtarma, kademeli tek adım, Empirical Bayes puan projeksiyonu) ve FSRS v4.5 motoru entegre edildi.",
        "İmzalı Release APK (v4.0.0) üretildi; TypeScript (`tsc --noEmit`: 0 hata) ve 8 grupluk smoke test paketi %100 PASS ile doğrulandı.",
      ],
      en: [
        "Contains 375 official ESOGÜ questions (80-question Cloze + Reading weighted format), a 51-day study plan, and an 8-unit × 4-node interactive path.",
        "Integrates 4 behavioral activation mechanics (2-min warmup, 10-min streak rescue, single-step progressive disclosure, Empirical Bayes score projection) alongside FSRS v4.5.",
        "Built as a signed Release APK (v4.0.0) verified with `tsc --noEmit` (0 errors) and an 8-group smoke test suite (100% PASS).",
      ],
    },
    contribution: {
      tr: [
        "ESOGÜ 2018–2024 sınav ROI elemesini, 51 günlük 8×4 düğümlü yol haritasını ve 4 aktivasyon mekaniğini tasarlayıp kodladım.",
        "FSRS v4.5 motorunu, zamanlı 80/40 soruluk deneme stüdyosunu ve imzalı Release APK (v4.0.0) yayın kapısını tamamladım.",
      ],
      en: [
        "Engineered the ESOGÜ 2018–2024 ROI curation, 51-day 8×4 node roadmap, and 4 behavioral activation mechanics.",
        "Implemented the FSRS v4.5 engine, timed 80/40-question mock studio, and signed Release APK (v4.0.0) pipeline.",
      ],
    },
    aiRole: {
      tr: "Soru/ROI analizi düzenleme ve test senaryolarında yapay zekâ desteği kullandım; tüm ESOGÜ format kuralları, puan formülü ve smoke test kapıları tarafımdan doğrulandı.",
      en: "Used AI support for ROI structuring and test scaffolding; ESOGÜ format constraints, scoring math, and smoke test gates were verified directly.",
    },
    limits: {
      tr: "Bireysel ve odaklanmış bir ESOGÜ Erasmus+ hazırlık sürümüdür (v4.0.0); geniş öğrenci kohortu üzerinde uzun dönem resmî sınav puanı artışı henüz ölçülmemiştir.",
      en: "Focused personal/cohort ESOGÜ Erasmus+ release (v4.0.0); longitudinal official exam score gains across a broad student cohort have not yet been empirically measured.",
    },
    metrics: [
      {
        label: { tr: "Soru Havuzu", en: "Question Pool" },
        value: "375 resmî soru",
        valueLocalized: { tr: "375 resmî soru", en: "375 official questions" },
      },
      {
        label: { tr: "Yol Haritası", en: "Roadmap" },
        value: "51 gün · 8×4 düğüm",
        valueLocalized: { tr: "51 gün · 8×4 düğüm", en: "51 days · 8×4 nodes" },
      },
      { label: { tr: "Sürüm & Motor", en: "Release & Engine" }, value: "v4.0.0 · FSRS v4.5" },
    ],
    stack: ["Expo", "React Native", "TypeScript", "FSRS v4.5", "Empirical Bayes", "Android APK"],
    links: [],
    caseHref: "/work/verba",
  },
  {
    slug: "bike-demand-temporal-ml",
    aliases: ["bike-demand"],
    category: "applied-ml",
    year: "2026",
    shortTitle: "Bike Demand ML",
    title: {
      tr: "Bike Demand — Temporal ML",
      en: "Bike Demand — Temporal ML",
    },
    subtitle: {
      tr: "Kronolojik %70/%15/%15 Ayrım · Ridge Regresyonu vs Mevsimsel Taban Çizgisi",
      en: "Chronological 70/15/15 Split · Ridge Regression vs Seasonal Baseline",
    },
    short: {
      tr: "17.379 saatlik UCI verisinde kronolojik %70/%15/%15 ayrımla çalışan; sızıntısız ön işleme sonrası final testte MAE 77.79 (taban çizgisi 103.54) elde eden zaman sıralı regresyon çalışması.",
      en: "Leakage-free temporal regression study on 17,379 hourly UCI records using a strict chronological 70/15/15 split, achieving final test MAE 77.79 vs 103.54 seasonal baseline.",
    },
    status: {
      tr: "Kronolojik Test Raporlandı",
      en: "Temporal Holdout Reported",
    },
    role: {
      tr: "ML Araştırmacısı & Geliştirici",
      en: "ML Researcher & Developer",
    },
    premise: {
      tr: "Takvim ve gözlenen hava durumu özellikleri, rastgele karıştırma (data leakage) olmadan sonraki dönem saatlik talep tahminlerini mevsimsel taban çizgisinden daha iyi hâle getiriyor mu?",
      en: "Without random shuffling leakage, do calendar and observed weather features outperform a seasonal hour-of-week baseline on future hourly demand?",
    },
    architectureSummary: {
      tr: "Washington DC 2011–2012 verisi kronolojik olarak %70 eğitim / %15 doğrulama / %15 test olarak bölünür. Tüm ölçekleme ve kodlama adımları yalnız eğitim bölümüne uydurulur; doğrulamada seçilen Ridge modeli 2.607 satırlık final test bölümünde bir kez değerlendirilir.",
      en: "Washington DC 2011–2012 records split chronologically (70% train / 15% val / 15% test). All scalers and encoders fit strictly on train; the validation-selected Ridge model runs once on the 2,607-row holdout.",
    },
    tradeoffs: [
      {
        decision: {
          tr: "Rastgele K-Fold yerine katı kronolojik %70/%15/%15 ayrım",
          en: "Strict chronological 70/15/15 split over random K-Fold",
        },
        rationale: {
          tr: "Zaman serilerinde rastgele karıştırma gelecekteki saatlerin bilgisini eğitime sızdırır; kronolojik ayrım gerçek ileriye dönük hatayı dürüstçe ölçer.",
          en: "Random shuffling leaks adjacent hours across train and test; chronological holdout enforces realistic temporal generalization.",
        },
      },
    ],
    evidence: {
      tr: [
        "UCI Bike Sharing veri setindeki Washington, DC'den 2011–2012 yıllarına ait 17.379 saatlik kayıt kullanılıyor; veri CC BY 4.0 lisanslı.",
        "Veri, eğitim/doğrulama/test bölümlerine zaman sırasını koruyan %70/%15/%15 oranıyla ayrılıyor; ön işleme yalnızca eğitim verisine uyduruluyor.",
        "2.607 satırlık final test bölümünde, doğrulamada seçilen takvim+gözlenen hava durumu Ridge modeli MAE 77.79 bisiklet/saat bildirdi; mevsimsel taban çizgisi 103.54 oldu.",
      ],
      en: [
        "Uses 17,379 hourly Washington, DC records (2011–2012) from the CC BY 4.0 UCI Bike Sharing dataset.",
        "Chronological 70%/15%/15% train/val/test split with preprocessing fit exclusively on training data.",
        "On the 2,607-row final test holdout, validation-selected calendar + observed weather Ridge achieved MAE 77.79 bikes/hr vs 103.54 seasonal baseline.",
      ],
    },
    contribution: {
      tr: [
        "Takvim ve hava durumu özellikli Ridge modellerini haftanın günü/saatine dayalı mevsimsel taban çizgisiyle karşılaştırdım.",
        "Zaman sırasını koruyan ayrım kullandım ve ön işlemeyi yalnızca eğitim verisine uydurdum.",
      ],
      en: [
        "Benchmarked calendar + weather Ridge models against a day-of-week/hour-of-day seasonal baseline.",
        "Enforced chronological splitting and train-only preprocessing pipelines.",
      ],
    },
    aiRole: {
      tr: "Depo, kod ve değerlendirme iskeletinin AI yardımıyla geliştirildiğini belirtiyor; yöntem ve ölçümler sürüm kontrolündeki raporda yer alıyor.",
      en: "Code and evaluation scaffolding used AI assistance; methodology and holdout metrics are documented in version-controlled reports.",
    },
    limits: {
      tr: "Bu çalışma tek bir şehrin iki yıllık verisinden ayrılan kronolojik bir testtir; başka şehirler veya dönemler için dış doğrulama değildir. Hava durumu girdileri geçmiş gözlemlerdir; geleceğe dönük tahmin becerisini kanıtlamaz.",
      en: "Single-city two-year chronological test; not an external validation across cities. Weather features are observed historical readings rather than weather forecasts.",
    },
    metrics: [
      { label: { tr: "Test MAE", en: "Test MAE" }, value: "77.79" },
      { label: { tr: "Taban MAE", en: "Baseline MAE" }, value: "103.54" },
      {
        label: { tr: "Kayıt", en: "Records" },
        value: "17.379",
        valueLocalized: { tr: "17.379", en: "17,379" },
      },
    ],
    stack: ["Python", "scikit-learn", "Ridge Regression", "Temporal Split", "pandas"],
    links: [
      {
        label: { tr: "GitHub deposunu aç", en: "Open GitHub Repo" },
        href: "https://github.com/cemyildizcy/bike-demand-temporal-ml",
      },
      {
        label: { tr: "Test sonuçlarını gör", en: "View Test Results" },
        href: "https://github.com/cemyildizcy/bike-demand-temporal-ml/blob/main/reports/2026-09-22-bike-demand-results.md",
      },
      {
        label: { tr: "UCI veri kaynağını gör", en: "View UCI Dataset" },
        href: "https://doi.org/10.24432/C5W894",
      },
    ],
    caseHref: "/work/bike-demand-temporal-ml",
    image: {
      src: "/images/projects/bike-demand/temporal-test-mae.svg",
      alt: {
        tr: "Kronolojik test MAE karşılaştırması: mevsimsel taban çizgisi 103.54, takvim ve gözlenen hava durumu Ridge modeli 77.79; düşük değer daha iyi.",
        en: "Chronological test MAE comparison: seasonal baseline 103.54 vs calendar and observed weather Ridge model 77.79; lower is better.",
      },
      width: 860,
      height: 480,
    },
  },
  {
    slug: "fashion-mnist-numpy-capacity",
    aliases: ["fashion-mnist"],
    category: "applied-ml",
    year: "2026",
    shortTitle: "Fashion-MNIST NumPy",
    title: {
      tr: "Fashion-MNIST — Saf NumPy ile MLP",
      en: "Fashion-MNIST — Pure NumPy MLP",
    },
    subtitle: {
      tr: "Framework Olmadan 128–64 ReLU MLP vs Lineer Softmax & Gürültü Testi",
      en: "Zero-Framework 128–64 ReLU MLP vs Linear Softmax & Noise Study",
    },
    short: {
      tr: "PyTorch/TensorFlow kullanmadan saf NumPy ile yazılmış 128–64 ReLU MLP ile doğrusal softmax taban çizgisini karşılaştıran; resmi 10.000 testte %87.03 (macro-F1 0.8692) vs %83.56 sonucu raporlayan deney.",
      en: "Pure NumPy implementation comparing a 128–64 ReLU MLP against linear softmax on the official 10,000-sample Fashion-MNIST test split: 87.03% (macro-F1 0.8692) vs 83.56%.",
    },
    status: {
      tr: "Dondurulmuş Deney Raporu Yayında",
      en: "Frozen Experiment Report Published",
    },
    role: {
      tr: "Matematik & Derin Öğrenme Uygulayıcısı",
      en: "Math & Deep Learning Implementer",
    },
    premise: {
      tr: "Eğitim verisi azaldığında ve sentetik piksel gürültüsü eklendiğinde, sıfırdan yazılmış iki gizli katmanlı bir MLP doğrusal sınıflandırıcıya göre kapasite ve dayanıklılık açısından nasıl davranır?",
      en: "How does a from-scratch two-hidden-layer MLP compare to a linear classifier under reduced sample budgets and synthetic pixel corruption?",
    },
    architectureSummary: {
      tr: "İleri yayılım, çapraz entropi kaybı, ReLU türevleri ve geri yayılım gradyanları yalnızca NumPy matris işlemleriyle yazıldı. Checkpoint seçimi validation macro-F1 ile yapıldı; resmi 10.000 görüntülük test kümesi seçim sonrası tek sefer değerlendirildi.",
      en: "Forward pass, cross-entropy loss, ReLU derivatives, and backpropagation are written strictly in NumPy. Checkpoints are selected by validation macro-F1; the official 10,000-image test set is evaluated once post-selection.",
    },
    tradeoffs: [
      {
        decision: {
          tr: "Autograd framework yerine saf NumPy geri yayılımı",
          en: "Hand-derived NumPy backprop over autograd frameworks",
        },
        rationale: {
          tr: "Matris boyutlarını, sayısal kararlılığı (log-sum-exp) ve L2 düzenlileştirme gradyanlarını doğrudan doğrulamak için derin öğrenme kütüphaneleri dışarıda bırakıldı.",
          en: "Omitting PyTorch/TF enforces direct verification of Jacobian shapes, log-sum-exp stability, and gradient updates.",
        },
      },
    ],
    evidence: {
      tr: [
        "Zalando Research Fashion-MNIST'in resmi 10.000 görüntülük test kümesi kullanıldı; resmi veri arşivleri yayımlanmış MD5 değerleriyle doğrulandı.",
        "54.000 eğitim örneğiyle temiz test doğruluğu, softmax lojistik regresyonda %83.56; 128–64 ReLU MLP'de %87.03 (macro-F1 0.8692) oldu.",
        "Aynı testte sentetik Gaussian gürültüsünde (σ=0.20) doğruluk %77.70'e karşı %81.76; %10 salt-and-pepper bozulmasında %78.47'ye karşı %82.91 oldu.",
        "Checkpoint'ler validation macro-F1 ile seçildi; resmi test kümesi model seçimi bittikten sonra bir kez değerlendirildi.",
      ],
      en: [
        "Uses the official 10,000-sample Zalando Research Fashion-MNIST test split with MD5-verified archives.",
        "With 54,000 training samples, clean test accuracy reached 87.03% (macro-F1 0.8692) on the 128–64 ReLU MLP vs 83.56% on linear softmax.",
        "Under synthetic Gaussian noise (σ=0.20): 81.76% vs 77.70%; under 10% salt-and-pepper corruption: 82.91% vs 78.47%.",
        "Checkpoints selected via validation macro-F1; official test split evaluated once after model selection.",
      ],
    },
    contribution: {
      tr: [
        "Eşlenmiş veri bütçelerinde lineer softmax baseline ile iki gizli katmanlı MLP karşılaştırmasını kurup sonuçları raporladım.",
        "Veri kaynağı, doğrulama protokolü, metrikler ve sınırlamaları yeniden incelenebilir biçimde yayımladım.",
      ],
      en: [
        "Built the matched-budget comparison between linear softmax and the 128–64 ReLU MLP in pure NumPy.",
        "Published reproducible protocol, data checksums, metrics, and limitations.",
      ],
    },
    aiRole: {
      tr: "Uygulama ve dokümantasyonun bazı bölümlerinde AI desteği kullandım. Rapor; deney protokolünü, testleri, kaynak veriyi ve üretilen metrikleri incelemeye açıyor.",
      en: "Used AI support for portions of implementation and documentation; all protocols, tests, checksums, and metrics are published for inspection.",
    },
    limits: {
      tr: "Sonuç tek seed ve tek train/validation split üzerindeki tek çalışmadır; anlamlılık veya güven aralığı iddiası taşımaz. Gürültü koşulları sentetik iki piksel bozulmasıdır; gerçek perakende fotoğraflarına ya da dağıtımdaki performansa genellenemez.",
      en: "Single-seed, single train/validation split study without confidence intervals. Synthetic pixel corruptions do not generalize directly to real-world retail photography.",
    },
    metrics: [
      {
        label: { tr: "MLP Doğruluk", en: "MLP Accuracy" },
        value: "%87.03",
        valueLocalized: { tr: "%87.03", en: "87.03%" },
      },
      { label: { tr: "Macro-F1", en: "Macro-F1" }, value: "0.8692" },
      {
        label: { tr: "Taban Çizgisi", en: "Baseline" },
        value: "%83.56",
        valueLocalized: { tr: "%83.56", en: "83.56%" },
      },
    ],
    stack: ["Python", "NumPy", "Backpropagation", "Macro-F1", "MD5 Verification"],
    links: [
      {
        label: { tr: "GitHub deposunu aç", en: "Open GitHub Repo" },
        href: "https://github.com/cemyildizcy/fashion-mnist-numpy-capacity",
      },
      {
        label: { tr: "Dondurulmuş sonuç raporunu gör", en: "View Frozen Results JSON" },
        href: "https://github.com/cemyildizcy/fashion-mnist-numpy-capacity/blob/36ac847/reports/results.json",
      },
      {
        label: { tr: "Deney yöntemini oku", en: "Read Experiment Protocol" },
        href: "https://github.com/cemyildizcy/fashion-mnist-numpy-capacity/blob/36ac847/README.md",
      },
    ],
    caseHref: "/work/fashion-mnist-numpy-capacity",
    image: {
      src: "/images/projects/fashion-mnist/clean-test-accuracy.svg",
      alt: {
        tr: "Fashion-MNIST resmi 10.000 örnekli test kümesinde temiz görüntü doğruluğu: lineer softmax %83.56, 128–64 ReLU MLP %87.03. Tek seed ve tek split.",
        en: "Fashion-MNIST official 10,000-sample clean test accuracy: linear softmax 83.56%, 128–64 ReLU MLP 87.03%.",
      },
      width: 760,
      height: 330,
    },
  },
];

export const archiveProjects: Project[] = [
  {
    slug: "wc2026-ai-simulator",
    category: "applied-ml",
    archived: true,
    year: "2026",
    shortTitle: "WC2026 Simulator",
    title: {
      tr: "WC2026 AI Simulator",
      en: "WC2026 AI Simulator",
    },
    subtitle: {
      tr: "Arşiv · Poisson & Monte Carlo Turnuva Simülasyonu",
      en: "Archive · Poisson & Monte Carlo Tournament Simulation",
    },
    short: {
      tr: "Özellik ağırlıkları, Poisson ve Monte Carlo yöntemleriyle çalışan eğitim amaçlı istatistiksel turnuva tahmin motoru.",
      en: "Educational statistical tournament simulation engine powered by feature weights, Poisson scoring, and Monte Carlo trials.",
    },
    status: {
      tr: "Arşiv · Kaynak Kodu Yayında",
      en: "Archive · Source Published",
    },
    role: {
      tr: "Modelleme & Simülasyon Geliştiricisi",
      en: "Modeling & Simulation Developer",
    },
    premise: {
      tr: "Eğitim amaçlı bir istatistiksel model, özellik ağırlıkları, Poisson ve Monte Carlo ile 48 takımlı turnuva belirsizliğini nasıl görünür kılar?",
      en: "How can feature weights, Poisson match scoring, and Monte Carlo trials visualize uncertainty across a 48-team tournament?",
    },
    architectureSummary: {
      tr: "Takım güç katsayıları Poisson gol beklentilerine dönüştürülür; binlerce Monte Carlo turnuva akışı çalıştırılarak şampiyonluk ve tur geçme olasılıkları hesaplanır.",
      en: "Team strength coefficients feed Poisson expected-goal models across thousands of Monte Carlo tournament bracket simulations.",
    },
    tradeoffs: [
      {
        decision: {
          tr: "Kara kutu ML yerine şeffaf Poisson + Monte Carlo",
          en: "Transparent Poisson + Monte Carlo over black-box ML",
        },
        rationale: {
          tr: "Turnuva sonucunun tek bir deterministik skor yerine olasılık dağılımı olarak okunması hedeflendi.",
          en: "Designed to communicate outcome distributions clearly rather than false-certainty point predictions.",
        },
      },
    ],
    evidence: {
      tr: [
        "Simülasyon şampiyonluk olasılıklarını ve turnuva senaryolarını karşılaştırmalı üretiyor.",
        "Kaynak kodu ve örnek çıktı grafiği herkese açık.",
      ],
      en: [
        "Produces comparative championship probabilities and bracket progression scenarios.",
        "Source code and sample probability output charts are publicly available.",
      ],
    },
    contribution: {
      tr: [
        "Futbol verilerini istatistiksel turnuva akışında bir araya getirdim.",
        "Varsayımları, sonuç arayüzünü ve çıktıların nasıl okunacağını belgeledim.",
      ],
      en: [
        "Combined team data into a statistical tournament bracket pipeline.",
        "Documented modeling assumptions and probability interpretation.",
      ],
    },
    aiRole: {
      tr: "Yapay zekâdan araştırma, üretim ve iyileştirmede destek aldım. Modelleme tercihleri ve yayımlanan sonuçların son kontrolü bana ait.",
      en: "Used AI support during research and implementation; modeling assumptions and published results were verified directly.",
    },
    limits: {
      tr: "Bu eğitilmiş bir makine öğrenmesi modeli değildir; sonuçlar varsayımlara bağlı olasılık tahminleridir.",
      en: "Not a trained predictive ML model; outputs are assumption-dependent statistical probability estimates.",
    },
    metrics: [
      { label: { tr: "Yöntem", en: "Method" }, value: "Poisson + MC" },
      { label: { tr: "Takım", en: "Teams" }, value: "48" },
    ],
    stack: ["Python", "Poisson", "Monte Carlo", "Statistics"],
    links: [
      {
        label: { tr: "GitHub deposunu aç", en: "Open GitHub Repo" },
        href: "https://github.com/cemyildizcy/wc2026-ai-simulator",
      },
    ],
    caseHref: "/work/wc2026-ai-simulator",
    image: {
      src: "/images/projects/wc2026/champion-probabilities.png",
      alt: {
        tr: "WC2026 istatistiksel simülasyonunun şampiyonluk olasılıkları çıktı grafiği",
        en: "Champion probabilities output chart from WC2026 statistical simulation",
      },
      width: 1971,
      height: 1382,
    },
  },
  {
    slug: "sleepinfo",
    category: "product",
    archived: true,
    year: "2026",
    shortTitle: "SleepInfo",
    title: {
      tr: "SleepInfo",
      en: "SleepInfo",
    },
    subtitle: {
      tr: "Arşiv · Eğitim Amaçlı Uyku Verisi Web Projesi",
      en: "Archive · Educational Sleep Data Web Project",
    },
    short: {
      tr: "Uyku verilerinden tahmin üreten modeli anlaşılır bir web deneyimine taşıyan eğitim projesi.",
      en: "Educational web project translating sleep-data modeling into an accessible interactive web interface.",
    },
    status: {
      tr: "Arşiv · Ürün ve Kaynak Kodu Yayında",
      en: "Archive · Product & Source Published",
    },
    role: {
      tr: "Geliştirici",
      en: "Developer",
    },
    premise: {
      tr: "Yanıtı doğrudan ele veren değişkenler çıkarıldığında uyku verilerinden yararlı bir tahmin üretilebilir mi?",
      en: "Can useful predictions be generated from sleep metrics once target-leaking variables are removed?",
    },
    architectureSummary: {
      tr: "Veri hazırlama ve model karşılaştırma süreci Python'da yürütüldü; sonuçlar sleepinfo.com.tr web arayüzünde erişilebilir hâle getirildi.",
      en: "Data preparation and model comparisons were implemented in Python and surfaced in the sleepinfo.com.tr web app.",
    },
    tradeoffs: [
      {
        decision: {
          tr: "Hedef sızıntılı sütunların çıkarılması",
          en: "Removing target-leaking features",
        },
        rationale: {
          tr: "Gerçekçi öğrenme davranışı görmek için sonucu doğrudan kodlayan öznitelikler elendi.",
          en: "Eliminated attributes that leaked the target variable directly to preserve honest evaluation.",
        },
      },
    ],
    evidence: {
      tr: [
        "Çalışan ürün sleepinfo.com.tr adresinde, kaynak kodu GitHub'da yayımlanıyor.",
        "Kaynak deposunda veri hazırlama ve model değerlendirme süreci belgeleniyor.",
      ],
      en: [
        "Live educational web app at sleepinfo.com.tr with public source code on GitHub.",
        "Repository documents preprocessing and model comparison steps.",
      ],
    },
    contribution: {
      tr: [
        "Problemi tanımladım, modelleri karşılaştırdım ve tahmini web ürününe dönüştürdüm.",
        "Sonucu kullanıcıların anlayabileceği bir deneyimde birleştirdim.",
      ],
      en: [
        "Defined the problem, compared models, and built the web product interface.",
      ],
    },
    aiRole: {
      tr: "Yapay zekâyı uygulama, hata ayıklama ve ürün iyileştirmede kullandım; bu destek çerçeve uzmanlığı iddiası değildir.",
      en: "Used AI for implementation, debugging, and UI polish without claiming clinical or framework expertise.",
    },
    limits: {
      tr: "Bu bir eğitim projesidir. Yayımlanmış model metriklerini bağımsız doğrulamadım; sonuçlar tıbbi tavsiye veya klinik değerlendirme değildir.",
      en: "Educational project only. Published metrics were not independently clinically validated; outputs are not medical advice.",
    },
    metrics: [
      {
        label: { tr: "Kapsam", en: "Scope" },
        value: "Eğitim",
        valueLocalized: { tr: "Eğitim", en: "Education" },
      },
    ],
    stack: ["Python", "Web", "Data Prep"],
    links: [
      { label: { tr: "Ürünü aç", en: "Open App" }, href: "https://sleepinfo.com.tr" },
      {
        label: { tr: "GitHub deposunu aç", en: "Open GitHub Repo" },
        href: "https://github.com/cemyildizcy/uyku-sagligi-tahmincisi",
      },
    ],
    caseHref: "/work/sleepinfo",
    image: {
      src: "/images/projects/sleepinfo/hero.png",
      alt: {
        tr: "SleepInfo ürün deposundaki özgün hero illüstrasyonu: uyuyan kişi ve gece manzarası",
        en: "Original hero illustration from the SleepInfo repository",
      },
      width: 343,
      height: 361,
    },
  },
];

export const projects: Project[] = primaryProjects;
export const allProjects: Project[] = [...primaryProjects, ...archiveProjects];

export function getProject(slug: string): Project | undefined {
  return allProjects.find(
    (project) => project.slug === slug || project.aliases?.includes(slug),
  );
}
