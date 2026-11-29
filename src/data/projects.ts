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
      tr: "Sistem; üst katmanda 4 profilli operatör GUI'si (SIM, Gazebo Harmonic, ROS 2 Jazzy, ESP32 TCP), ortada tek sahipli bir safety arbiter (hız sınırı, watchdog zaman aşımı, acil durdurma önceliği) ve altta adaptör katmanı üzerinden çalışan sürücü/simülatör arayüzlerinden oluşur.",
      en: "A four-profile operator console (SIM, Gazebo Harmonic, ROS 2 Jazzy, ESP32 TCP) routes all motion intents through a single-owner safety arbiter enforcing velocity clamps, heartbeat watchdogs, and e-stop preemption before reaching transport adapters.",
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
        "95/95 pytest test paketi safety arbiter, durum makinesi ve protokol sınırlarını doğruluyor.",
      ],
      en: [
        "Achieved 200.0/200.0 mission score with 0 collisions in the ARC'26 simulation benchmark.",
        "Unified 4 runtime profiles (SIM, Gazebo Harmonic, ROS 2 Jazzy, ESP32 TCP) behind one transport contract.",
        "95/95 pytest tests pass across safety arbiter invariants, state transitions, and packet framing.",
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
      tr: "200.0/200.0 skoru ve 95/95 test sonucu simülasyon ve masaüstü donanım-in-the-loop doğrulamasıdır; fiziksel arazi koşullarında saha donanım testi henüz açıktır.",
      en: "The 200.0/200.0 score and 95/95 tests reflect simulation and benchtop verification; physical outdoor field validation on the full rover hardware remains open.",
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
    title: {
      tr: "GündemAI — Android & Haber Platformu",
      en: "GündemAI — Android & News Platform",
    },
    subtitle: {
      tr: "Google Play Production · Kotlin, Jetpack Compose, Room & Firebase",
      en: "Google Play Production · Kotlin, Jetpack Compose, Room & Firebase",
    },
    short: {
      tr: "Günün öne çıkan haberlerini kaynak bağlantılarını kaybetmeden, ses/metin ve çevrimdışı önbellek desteğiyle sakin bir Android deneyiminde sunan canlı haber platformu.",
      en: "Production Android & web news platform delivering daily briefings with preserved publisher citations, Room offline caching, Media3 playback, and WorkManager sync.",
    },
    status: {
      tr: "Google Play & Web'de Yayında",
      en: "Live on Google Play & Web",
    },
    role: {
      tr: "Ürün & Mobil Mühendisi",
      en: "Product & Mobile Engineer",
    },
    premise: {
      tr: "Yoğun ve tekrar eden haber akışı, özgün kaynak bağlantıları ve bağlam kaybedilmeden daha sakin, çevrimdışı dayanıklı bir mobil ürüne nasıl dönüştürülür?",
      en: "How can noisy daily news feeds be distilled into a calm, offline-resilient mobile briefing while preserving original publisher provenance?",
    },
    architectureSummary: {
      tr: "Jetpack Compose arayüzü; yerel tek doğruluk kaynağı olarak Room veritabanını okur. WorkManager arka plan eşitlemesi, Media3 ses/medya oynatımı ve Firebase içerik akışıyla koordineli çalışır.",
      en: "Jetpack Compose UI observes a Room single-source-of-truth cache synchronized by WorkManager workers, paired with Media3 audio playback and Firebase backend feeds.",
    },
    tradeoffs: [
      {
        decision: {
          tr: "Room tabanlı offline-first yerel önbellek",
          en: "Room-backed offline-first local cache",
        },
        rationale: {
          tr: "Ağ bağlantısı dalgalandığında arayüzün boş kalması yerine son senkronize edilmiş gündem akışını anında açıp arka planda WorkManager ile güncellemeyi tercih ettim.",
          en: "Reading directly from Room avoids blank loading states on flaky mobile networks while WorkManager reconciles updates in the background.",
        },
      },
      {
        decision: {
          tr: "Özet yanında zorunlu özgün kaynak linki",
          en: "Mandatory source attribution beside summaries",
        },
        rationale: {
          tr: "Özetleme katmanının bağlam kaybını telafi etmek için her konu başlığında doğrudan birincil haber kaynağına geçiş bırakıldı.",
          en: "To counterbalance summarization compression, every topic keeps direct links to original reporting.",
        },
      },
    ],
    evidence: {
      tr: [
        "Google Play production kanalında (com.gundemai.app) ve gundemai.web.app üzerinde yayında.",
        "76 test paketinde 562 test geçiyor; lintDebug 0 hata ile tamamlanıyor.",
        "Kotlin, Jetpack Compose, Room, WorkManager, Media3 ve Firebase ile uçtan uca kuruldu.",
      ],
      en: [
        "Published on Google Play production (com.gundemai.app) and web (gundemai.web.app).",
        "562 passing tests across 76 test suites with 0 lintDebug errors.",
        "Built end-to-end with Kotlin, Jetpack Compose, Room, WorkManager, Media3, and Firebase.",
      ],
    },
    contribution: {
      tr: [
        "Ürün problemini, bilgi mimarisini, Jetpack Compose arayüzünü ve Room/WorkManager veri katmanını tasarlayıp geliştirdim.",
        "562 testlik doğrulama kapsamını ve Google Play yayın sürecini yönettim.",
      ],
      en: [
        "Designed and built the information architecture, Jetpack Compose UI, and Room/WorkManager data pipeline.",
        "Maintained the 562-test verification suite and managed Google Play production releases.",
      ],
    },
    aiRole: {
      tr: "Araştırma, seçenek üretme, uygulama ve hata inceleme döngülerinde yapay zekâ desteği kullandım; mimari kararlar ve yayın onayı bana aittir.",
      en: "Used AI assistance during research, option generation, implementation, and review loops; product architecture and release sign-off remain mine.",
    },
    limits: {
      tr: "Google Play erişimi ülke ve cihaz uyumluluğuna göre değişebilir. Otomatik haber özetleri nüans kaybedebilir; kritik ayrıntılar için özgün kaynak okunmalıdır.",
      en: "Play Store availability varies by region and device compatibility. Automated summaries can lose nuance; readers should verify details via the linked source.",
    },
    metrics: [
      { label: { tr: "Test / Suite", en: "Tests / Suites" }, value: "562 / 76" },
      { label: { tr: "lintDebug", en: "lintDebug" }, value: "0 hata" },
      { label: { tr: "Kanal", en: "Channel" }, value: "Play Prod" },
    ],
    stack: ["Kotlin", "Jetpack Compose", "Room", "WorkManager", "Media3", "Firebase"],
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
        tr: "GündemAI'nin bugünün gündemi akışını gösteren gerçek Google Play ekran görüntüsü",
        en: "Actual Google Play screenshot of GündemAI daily briefing feed",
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
    title: {
      tr: "VERBA — Offline-First Dil Sınavı Uygulaması",
      en: "VERBA — Offline-First Language Exam App",
    },
    subtitle: {
      tr: "Expo / React Native · FSRS v4.5, AST Sözdizimi Röntgeni & 360 Kart",
      en: "Expo / React Native · FSRS v4.5, AST Syntax X-Ray & 360 Cards",
    },
    short: {
      tr: "4.619 ÖSYM sorusu, 96 video ve 44 forum analizinden damıtılan; FSRS v4.5 aralıklı tekrar algoritması, AST sözdizimi röntgeni, 60 kanonik taktik ve 360 kart içeren offline-first Expo / React Native uygulaması.",
      en: "Offline-first Expo / React Native exam prep app distilled from 4,619 ÖSYM questions, 96 videos, and 44 forum threads, featuring FSRS v4.5 scheduling, AST syntax x-ray, 60 canonical tactics, and 360 cards.",
    },
    status: {
      tr: "İçerik Korpusu & Çekirdek Motor Hazır",
      en: "Corpus & Scheduling Engine Built",
    },
    role: {
      tr: "Ürün Araştırması & Mobil Geliştirici",
      en: "Product Research & Mobile Developer",
    },
    premise: {
      tr: "YDS/YÖKDİL hazırlığında ezber listeleri yerine gerçek sınav örüntülerini, cümle sözdizimini ve kişiselleştirilmiş unutma eğrisini internetsiz çalışan tek bir mobil araçta nasıl birleştiririz?",
      en: "How can exam preparation replace rote vocabulary lists with corpus-grounded tactics, clause structure visualization, and offline spaced repetition?",
    },
    architectureSummary: {
      tr: "Araştırma hattında 4.619 ÖSYM sorusu, 96 eğitim videosu ve 44 forum tartışması analiz edilerek 60 kanonik taktik ve 360 yapılandırılmış kart üretildi. Uygulama tarafında yerel FSRS v4.5 zamanlayıcı ve AST tabanlı cümle sözdizimi röntgeni tamamen çevrimdışı çalışır.",
      en: "An upstream analysis of 4,619 ÖSYM items, 96 videos, and 44 forum threads distilled 60 canonical tactics and 360 cards. On device, an FSRS v4.5 scheduler and AST syntax x-ray renderer run completely offline.",
    },
    diagramType: "verba",
    tradeoffs: [
      {
        decision: {
          tr: "SM-2 yerine FSRS v4.5 aralıklı tekrar modeli",
          en: "FSRS v4.5 over legacy SM-2 scheduling",
        },
        rationale: {
          tr: "Sabit çarpanlı SM-2 yerine bellek kararlılığı ve geri çağırma olasılığına dayalı FSRS v4.5 eğrisiyle gereksiz tekrar yükü azaltıldı.",
          en: "FSRS v4.5 models memory stability and target recall probability explicitly, reducing redundant reviews compared to fixed-factor SM-2.",
        },
      },
      {
        decision: {
          tr: "Bulut bağımlılığı olmayan offline-first yapı",
          en: "Zero-cloud offline-first runtime",
        },
        rationale: {
          tr: "Öğrencilerin metroda veya bağlantısız ortamda kesintisiz çalışabilmesi için AST röntgeni, taktik indeksleri ve FSRS durumu cihaz içinde tutulur.",
          en: "Keeping the AST syntax tree data, 60 tactics, and FSRS review state locally on-device guarantees instant zero-latency study anywhere.",
        },
      },
    ],
    evidence: {
      tr: [
        "4.619 ÖSYM sorusu, 96 ders videosu ve 44 forum başlığı analiz edilerek içerik omurgası çıkarıldı.",
        "60 kanonik soru çözme taktiği ve 360 yapılandırılmış çalışma kartı üretildi.",
        "FSRS v4.5 tekrar motoru ve cümle ögelerini ayrıştıran AST sözdizimi röntgeni Expo / React Native içinde çevrimdışı çalışıyor.",
      ],
      en: [
        "Grounded in empirical analysis of 4,619 ÖSYM questions, 96 instructional videos, and 44 forum discussions.",
        "Structured into 60 canonical exam tactics and 360 study cards.",
        "Offline-first Expo / React Native client running FSRS v4.5 scheduling and AST syntax x-ray.",
      ],
    },
    contribution: {
      tr: [
        "4.619 soruluk korpus analizini, 60 kanonik taktik taksonomisini ve Expo / React Native uygulamasını geliştirdim.",
        "FSRS v4.5 tekrar zamanlayıcısını ve AST sözdizimi görselleştiricisini kurdum.",
      ],
      en: [
        "Conducted the 4,619-question corpus analysis, built the 60-tactic taxonomy, and engineered the Expo / React Native app.",
        "Implemented the FSRS v4.5 scheduling engine and AST syntax x-ray UI.",
      ],
    },
    aiRole: {
      tr: "Korpus sınıflandırma taslakları ve AST şema üretiminde yapay zekâdan yararlandım; taktik doğrulaması ve uygulama mantığı tarafımdan kontrol edildi.",
      en: "Used AI for corpus clustering drafts and AST schema generation; tactic accuracy and mobile runtime logic were verified manually.",
    },
    limits: {
      tr: "Uygulama şu an kapalı ürün geliştirme aşamasındadır; geniş ölçekli öğrenci kohortu üzerinde uzun dönem sınav puanı artışı ölçümü henüz yapılmamıştır.",
      en: "Currently in pre-release development; longitudinal exam score gains across a broad student cohort have not yet been empirically measured.",
    },
    metrics: [
      { label: { tr: "Korpus", en: "Corpus" }, value: "4.619 soru" },
      { label: { tr: "Taktik / Kart", en: "Tactics / Cards" }, value: "60 / 360" },
      { label: { tr: "Algoritma", en: "Scheduler" }, value: "FSRS v4.5" },
    ],
    stack: ["Expo", "React Native", "TypeScript", "FSRS v4.5", "AST Parser", "Offline SQLite"],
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
      { label: { tr: "Kayıt", en: "Records" }, value: "17.379" },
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
      { label: { tr: "MLP Doğruluk", en: "MLP Accuracy" }, value: "%87.03" },
      { label: { tr: "Macro-F1", en: "Macro-F1" }, value: "0.8692" },
      { label: { tr: "Baseline", en: "Baseline" }, value: "%83.56" },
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
      { label: { tr: "Kapsam", en: "Scope" }, value: "Eğitim" },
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
