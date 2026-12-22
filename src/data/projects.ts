export type Locale = "tr" | "en";
export type Text = Record<Locale, string>;

export interface ProjectLink {
  label: Text;
  href: string;
}

export interface ProjectMedia {
  kind: "image" | "video";
  src: string;
  poster?: string;
  captions?: Text;
  width: number;
  height: number;
  alt: Text;
  note: Text;
}

export interface Project {
  slug: string;
  aliases?: string[];
  name: Text;
  /** where the work stands today, in plain words */
  state: Text;
  /** the text beside the object on the table */
  short: Text;
  /** one line that explains what the object itself shows */
  object?: Text;
  facts: { label: Text; value: Text }[];
  why: Text;
  how: Record<Locale, string[]>;
  results: Record<Locale, string[]>;
  mine: Text;
  ai: Text;
  limits: Text;
  stack: string[];
  links: ProjectLink[];
  media: ProjectMedia[];
  updated: string;
}

const t = (tr: string, en: string): Text => ({ tr, en });

/** The five projects on the table, in the same order as SETS in components/masa/sets.ts */
export const tableProjects: Project[] = [
  {
    slug: "exomind",
    name: t("ExoMind", "ExoMind"),
    state: t("Şu an üzerinde çalışıyorum", "What I'm working on now"),
    short: t(
      "Yapay zekâ ajanlarına kalıcı hafıza. Claude Code, Codex ya da Cursor'a bir kararı bir kez söylüyorsun; haftalar sonra açtığın yeni sohbette de biliyor. Notlar düz dosyalar hâlinde kendi bilgisayarında duruyor.",
      "A lasting memory for AI agents. Tell Claude Code, Codex or Cursor a decision once, and a new chat weeks later still knows it. The notes stay on your own computer as plain files.",
    ),
    facts: [
      { label: t("Son sürüm", "Latest release"), value: t("1.0.5, 22 Aralık 2026", "1.0.5, 22 December 2026") },
      { label: t("Lisans", "License"), value: t("MIT, açık kaynak", "MIT, open source") },
      { label: t("Kurulum", "Install"), value: t("uv tool install exomind", "uv tool install exomind") },
    ],
    why: t(
      "Bir yapay zekâ ajanıyla açtığın her yeni sohbet sıfırdan başlıyor. Projeyi yeniden anlatıyor, aynı kararları tekrar veriyor, nerede kaldığını yine söylüyorsun. Birden çok ajan kullanınca bu iş ikiye katlanıyor.",
      "Every new chat with an AI agent starts from zero. You explain the project again, repeat the same decisions and say where you left off. Using more than one agent doubles the work.",
    ),
    how: {
      tr: [
        "Kurallar, kararlar ve açık işler Markdown dosyalarında duruyor. Dosyaları açıp okuyabilir, değiştirebilir, silebilirsin. Arama için yanlarında bir SQLite dizini var; dosyalardan yeniden kurulabiliyor.",
        "Sohbet açılırken ajan kuralları ve son oturumu alıyor. Sen bir şey yazınca ilgili notlar aranıyor, iş bitince ne değiştiği kaydediliyor. Bunu ajanların kendi kancaları ve 13 araçlı bir MCP sunucusu yapıyor.",
        "Bir karar değişirse yenisi eskisinin yerine geçiyor; ama yalnızca ikisi gerçekten aynı şeyden söz ediyorsa.",
      ],
      en: [
        "Rules, decisions and open work live in Markdown files that you can read, edit and delete. A SQLite index sits next to them for search and can be rebuilt from the files.",
        "When a chat opens, the agent gets the rules and the last session. When you write, related notes are looked up. When work ends, what changed is saved. The agents' own hooks and an MCP server with 13 tools do this.",
        "When a decision changes, the new one replaces the old one, but only if both are really about the same thing.",
      ],
    },
    results: {
      tr: [
        "464 diyalog ve 3.257 soruluk testte doğru notu bulma puanı (MRR) 0,858. Yalnız anlam aramasıyla aynı test 0,671 veriyor.",
        "1.0 öncesi denemelerde aynı anda biten ajanlar birbirinin kaydını silebiliyordu. Tek yazma kilidiyle sekiz paralel kayıtta kayıp kalmadı.",
        "PyPI'da, MCP Registry'de ve GitHub'da yayında. Linux, Windows ve macOS'ta test ediliyor.",
      ],
      en: [
        "Across 464 dialogues and 3,257 questions, the right note scored 0.858 on MRR. Semantic search alone scores 0.671 on the same test.",
        "Before 1.0, agents finishing at the same moment could erase each other's notes. With one write lock, eight parallel saves lose nothing.",
        "Published on PyPI, the MCP Registry and GitHub, and tested on Linux, Windows and macOS.",
      ],
    },
    mine: t(
      "Fikir, mimari kararlar, sürüm kapsamı ve yayın kararı bana ait. Ürünü her gün kendi işimde kullanıyorum; hataların çoğu oradan çıktı.",
      "The idea, the architecture, the scope of each release and the decision to ship are mine. I use it every day in my own work, which is where most bugs were found.",
    ),
    ai: t(
      "Kodlama, test ve denetimde yapay zekâ ajanlarıyla çalışıyorum. Bağımsız denetim 1.0 yayınını iki kez durdurdu; bulunan hatalar düzelmeden çıkmadı.",
      "I work with AI agents on coding, testing and review. An independent review stopped the 1.0 release twice, and it shipped only after those bugs were fixed.",
    ),
    limits: t(
      "Hafıza, zayıf bir modeli kurala uyduramıyor. Küçük yerel modellerle yapılan testte cevapların yarısından fazlası, önünde duran bir kuralı çiğnedi.",
      "Memory can't make a weak model follow a rule. In a test with small local models, more than half of the answers broke a rule that was right in front of them.",
    ),
    stack: ["Python", "SQLite FTS5", "MCP", "Markdown"],
    links: [
      { label: t("exomind.tr", "exomind.tr"), href: "https://www.exomind.tr" },
      { label: t("GitHub", "GitHub"), href: "https://github.com/cemyildizcy/exomind" },
      { label: t("PyPI", "PyPI"), href: "https://pypi.org/project/exomind/" },
    ],
    media: [
      {
        kind: "video",
        src: "https://www.exomind.tr/exomind/film/exomind-film-{lang}.mp4",
        poster: "/media/exomind-film-{lang}.webp",
        captions: t("/media/exomind-film-tr.vtt", "/media/exomind-film-en.vtt"),
        width: 1920,
        height: 1080,
        alt: t("ExoMind tanıtım filmi", "ExoMind product film"),
        note: t("ExoMind'ın bir dakikalık filmi. Görüntü ve kurgu da bu projenin parçası.", "The one-minute ExoMind film, made as part of the project."),
      },
    ],
    updated: "2026-12-22",
  },
  {
    slug: "earendil-rover",
    aliases: ["earendil-rover-m8n"],
    name: t("Earendil Rover", "Earendil Rover"),
    state: t("Takım projesi, ARC'27'ye hazırlanıyoruz", "Team project, preparing for ARC'27"),
    short: t(
      "IEEE ESTÜ Earendil Rover Team'in yazılım ekibindeyim. Aracın ARC'27 otonom görev paketini, görev hafızasını ve simülasyon testlerini yazdım; üçü de takımın ana koduna girdi.",
      "I'm on the software team of IEEE ESTÜ Earendil Rover. I wrote the rover's autonomous mission package for ARC'27, its mission memory and its simulation tests. All three are in the team's main code.",
    ),
    object: t("Model, takımın gerçek aracına bakılarak yapıldı.", "The model follows the team's real vehicle."),
    facts: [
      { label: t("Görevim", "Role"), value: t("Yazılım, otonomi ve kontrol", "Software, autonomy and control") },
      { label: t("Ortam", "Platform"), value: t("ROS 2 Jazzy, Gazebo, ESP32", "ROS 2 Jazzy, Gazebo, ESP32") },
      { label: t("Durum", "Status"), value: t("Simülasyonda çalışıyor, arazi testi sırada", "Works in simulation, field test is next") },
    ],
    why: t(
      "Rover'a hem otonom görev hem de kumandadaki kişi komut gönderebiliyor. İkisi aynı anda konuşursa araç yanlış hareket eder. Üstelik yazılımın çoğu, araç atölyedeyken denenmek zorunda.",
      "Both the autonomous mission and the person at the controls can command the rover. If they speak at the same time, the vehicle does the wrong thing. And most of the software has to be tested while the vehicle is still in the workshop.",
    ),
    how: {
      tr: [
        "Bütün hareket komutları tek bir güvenlik katmanından geçiyor. Bu katman hızı sınırlıyor, bağlantı kesilirse aracı durduruyor ve acil durdurmaya her zaman öncelik veriyor.",
        "Aynı görev kodu düz Python simülasyonunda, Gazebo'da ve ROS 2'de çalışıyor; aracın ESP32 kartına da aynı arayüzden bağlanılıyor. Araç hazır değilken bile görev baştan sona denenebiliyor.",
        "Görev hafızası her adımı diske yazıyor. Yazılım çökerse rover göreve baştan değil, kaldığı yerden devam ediyor.",
      ],
      en: [
        "Every motion command goes through one safety layer. It limits speed, stops the vehicle when the link drops and always gives the emergency stop priority.",
        "The same mission code runs in a plain Python simulation, in Gazebo and on ROS 2, and the same interface connects to the ESP32 board on the vehicle. So a full mission can be tried before the vehicle is ready.",
        "Mission memory writes every step to disk. If the software crashes, the rover continues where it stopped instead of starting over.",
      ],
    },
    results: {
      tr: [
        "ARC'26 görev simülasyonunda 200 üzerinden 200 puan, sıfır çarpışma.",
        "ARC'27 otonom görev paketi, görev hafızası ve Gazebo test ortamı takımın deposuna birleştirildi.",
        "GPS ve pusula köprüsü, sensör bağlı değilken uydurma ölçüm yayınlamıyor.",
      ],
      en: [
        "200 out of 200 points and no collisions in the ARC'26 mission simulation.",
        "The ARC'27 mission package, mission memory and Gazebo test bed were merged into the team's repository.",
        "The GPS and compass bridge never publishes made-up readings when a sensor is missing.",
      ],
    },
    mine: t(
      "Güvenlik katmanını, görev akışını, kontrol arayüzünü ve testleri ben geliştirdim. Mekanik ve elektronik takım arkadaşlarımın işi.",
      "I built the safety layer, the mission flow, the control interface and the tests. The mechanics and electronics are my teammates' work.",
    ),
    ai: t(
      "Mimari seçenekleri karşılaştırırken ve test senaryoları yazarken yapay zekâ araçları kullandım. Güvenlik kurallarını ve simülasyon sonuçlarını kendim kontrol ettim.",
      "I used AI tools to compare designs and write test scenarios. I checked the safety rules and simulation results myself.",
    ),
    limits: t(
      "Puan ve testler simülasyondan. Açık havada GPS, pusula ayarı ve arazide sürüş henüz denenmedi.",
      "The score and tests come from simulation. Outdoor GPS, compass calibration and driving on real terrain are still untested.",
    ),
    stack: ["Python", "ROS 2 Jazzy", "Gazebo Harmonic", "ESP32", "SQLite"],
    links: [{ label: t("Takımın sayfası", "Team page"), href: "/rover" }],
    media: [
      {
        kind: "image",
        src: "/media/rover-saha.webp",
        width: 1400,
        height: 1867,
        alt: t("Earendil Rover gün batımında açık alanda", "Earendil Rover outdoors at sunset"),
        note: t("Takımın büyük aracı.", "The team's full-size vehicle."),
      },
    ],
    updated: "2026-12-19",
  },
  {
    slug: "nerede-yanildim",
    name: t("Nerede yanıldım?", "Nerede yanıldım?"),
    state: t("Yayında, ilk iki ders hazır", "Live, the first two courses are ready"),
    short: t(
      "Çözümünü satır satır yazıyorsun, ilk yanlış satırı kırmızı kalemle bulup nedenini gösteriyor. Bölümümün iki dersi için: Analiz III ve Modern Cebir. Kararı yapay zekâ değil, matematik motoru veriyor.",
      "“Where did I go wrong?” You write your solution line by line, and a red pen finds the first wrong line and shows why. It covers two courses of my mathematics degree, Analysis III and Modern Algebra, and a maths engine decides, not an AI.",
    ),
    object: t("Defterdeki çözümde hızın üçüncü bileşeni unutulmuş.", "The solution in the notebook forgot the third component of the speed."),
    facts: [
      { label: t("Dersler", "Courses"), value: t("Analiz III, Modern Cebir", "Analysis III, Modern Algebra") },
      { label: t("Kararı veren", "The judge"), value: t("Sembolik hesap motoru, sohbet modeli değil", "A symbolic engine, not a chat model") },
      { label: t("Gizlilik", "Privacy"), value: t("Yazdıkların cihazından çıkmaz", "What you write stays on your device") },
    ],
    why: t(
      "Cevap tutmayınca hatayı bulmak bazen soruyu çözmekten uzun sürüyor. Yapay zekâ sohbetleri de çoğu zaman soruyu baştan çözüyor ve hangi satırda yanıldığını göstermiyor.",
      "When the answer is wrong, finding the mistake can take longer than solving the problem. AI chats usually solve the whole problem again and don't show which line went wrong.",
    ),
    how: {
      tr: [
        "Satırları kendi yazdığımız okuyucu çözüyor, matematik motoru iki satırı karşılaştırıyor. Bir satıra ancak elle sınanabilecek bir kanıt bulunursa yanlış deniyor; emin olamazsa bunu söylüyor.",
        "Soru bankası var, sözle sorulan sorularda yanlış kurulan denklem hesaptan önce yakalanıyor. Bilinen teoremler için adım adım ispat bölümü de var.",
        "Motor tarayıcıda çalışıyor, bu yüzden internetsiz de kullanılabiliyor. Aynı motor, Claude Code gibi ajanlara skill olarak kurulabiliyor.",
      ],
      en: [
        "A parser of our own reads the lines and a maths engine compares them. A line is only called wrong when there is proof that can be checked by hand; when it isn't sure, it says so.",
        "There is a question bank, and in questions told in words a wrongly set up equation is caught before any calculation. Well-known theorems have guided proofs.",
        "The engine runs in the browser, so it also works offline. The same engine can be installed as a skill for agents such as Claude Code.",
      ],
    },
    results: {
      tr: [
        "Yayından önceki son yeni sınavı, denetleyiciyi görmeyen bir yardımcı yazdı: 248 doğru adımın hiçbirine yanlış demedi, 30 hatanın 28'ini buldu. Doğru sandığı bir hatayı sonra düzelttik.",
        "Buraya bir denemede gelmedik: bağımsız denetçiler iki kez doğru satırlara yanlış dendiğini buldu. O örnekler de artık 7.000'den fazla satırlık testin içinde.",
      ],
      en: [
        "The last new test before release was written by a helper that hadn't seen the checker: none of 248 right steps was called wrong and 28 of 30 mistakes were found. One mistake it took for right was fixed afterwards.",
        "It took more than one try: twice, independent reviewers found right lines that were called wrong. Those cases are now part of a test of more than 7,000 lines.",
      ],
    },
    mine: t(
      "Fikri seçtim, ilk sürümü yetersiz bulup geri çevirdim ve bölümümün derslerine göre yeniden yaptırdım.",
      "I chose the idea, turned down the first version as not good enough and had it rebuilt around the courses of my degree.",
    ),
    ai: t(
      "Motoru, soruları ve siteyi yapay zekâ ajanlarıyla geliştirdim. Çözümünü değerlendiren ise yapay zekâ değil, matematik motoru.",
      "I built the engine, the questions and the site with AI agents. Your solution is judged by the maths engine, not by AI.",
    ),
    limits: t(
      "Gerçek öğrencilerin defterleriyle henüz geniş çapta denenmedi. Serbest yazılmış ispatı ve fotoğraftan el yazısını değerlendiremiyor; denediğimiz okuma modeli 100 satırın yalnız 15'ini doğru okudu.",
      "It hasn't been tried widely with real students' notebooks. It can't judge free-form proofs or handwriting from a photo; the reading model we tested got only 15 of 100 lines right.",
    ),
    stack: ["TypeScript", "Python", "SymPy", "Pyodide", "Manim", "Next.js"],
    links: [
      { label: t("Siteyi aç", "Open the site"), href: "https://yanildim.cemyildiz.net" },
      { label: t("GitHub", "GitHub"), href: "https://github.com/cemyildizcy/nerede-yanildim" },
    ],
    media: [
      {
        kind: "image",
        src: "/media/nerede-yanildim.webp",
        width: 1600,
        height: 900,
        alt: t("Nerede yanıldım? sitesinde kırmızı kalemle işaretlenmiş bir çözüm", "A solution marked with a red pen on the Nerede yanıldım? site"),
        note: t("Kendi çözümünü yaz, ilk yanlış satırı göster.", "Write your own solution and see the first wrong line."),
      },
    ],
    updated: "2026-12-23",
  },
  {
    slug: "dipses",
    aliases: ["deprem-eews", "deprem"],
    name: t("Dipses", "Dipses"),
    state: t("Yayında, modeli kendim eğittim", "Live, with a model I trained myself"),
    short: t(
      "Depremde yere ilk ulaşan dalganın tam anını bulan küçük bir sinir ağı. Tarayıcında çalışıyor ve Sivrihisar'daki istasyonun birkaç dakika önceki gerçek kaydını okuyor. İlk dalgayı modelden önce sen bulmayı da deneyebilirsin.",
      "A small neural network that finds the exact moment the first wave of an earthquake arrives. It runs in your browser on recordings that are minutes old, starting with Sivrihisar near Eskişehir. You can try to find the wave before the model does.",
    ),
    object: t(
      "Tamburdaki çizgi, Ankara'daki IU.ANTO istasyonunun 6 Şubat 2023 saat 04.17'den sonraki gerçek kaydı.",
      "The line on the drum is the real recording from station IU.ANTO in Ankara, starting at 04:17 on 6 February 2023.",
    ),
    facts: [
      { label: t("Sınav", "Test"), value: t("Türkiye'den 2.211 kayıt, tek sefer", "2,211 recordings from Türkiye, run once") },
      { label: t("Model", "Model"), value: t("564.547 parametre, 2,3 MB", "564,547 parameters, 2.3 MB") },
      { label: t("Eğitim", "Training"), value: t("12.500 İtalya depremi, dizüstünde 34 dakika", "12,500 Italian earthquakes, 34 minutes on a laptop") },
    ],
    why: t(
      "Depremin yeri, ilk dalganın istasyonlara vardığı anlardan hesaplanır. Küçük depremlerde o an gürültünün içinde kaybolur. Bu konuya Simulink'te yaptığım bir ders projesiyle başladım; bu kez modeli baştan sona kendim eğitip hiç görmediği kayıtlarda sınamak istedim.",
      "An earthquake is located from the moments its first wave reaches the stations. In small earthquakes that moment disappears in the noise. I first met the subject in a Simulink course project. This time I wanted to train a model from start to finish and test it on recordings it had never seen.",
    ),
    how: {
      tr: [
        "Model üç yönlü yer hareketini 30 saniyelik parçalarla okuyor ve saniyede yüz kez karar veriyor: ilk dalga mı, ikinci dalga mı, yalnızca gürültü mü.",
        "Yalnız İtalya kayıtlarıyla eğitildi. Kurallar, model ve ayarlar kilitlendikten sonra Türkiye kayıtlarında bir kez sınandı; program ikinci kez çalışmayı reddediyor.",
        "Sitedeki kayıtlar Kandilli'nin beş istasyonundan yaklaşık beş dakika gecikmeyle geliyor. Hesap ziyaretçinin kendi cihazında yapılıyor.",
      ],
      en: [
        "The model reads ground movement in three directions, 30 seconds at a time, and decides a hundred times a second: first wave, second wave or just noise.",
        "It was trained on Italian recordings only. After the rules, the model and the settings were locked, it was tested on recordings from Türkiye once; the program refuses to run a second time.",
        "The recordings on the site come from five Kandilli stations with a delay of about five minutes. The computing happens on the visitor's own device.",
      ],
    },
    results: {
      tr: [
        "İlk dalgayı bulma puanı (F1) uzmanların yeniden incelediği kayıtlarda 0,570, günlük kayıtlarda 0,606. Yıllardır kullanılan STA/LTA yöntemi 0,459 ve 0,416 aldı.",
        "Yaygın kullanılan PhaseNet ağıyla başa baş: onun en iyi sürümü 0,560 ve 0,593 aldı, aradaki fark anlamlı değil.",
        "Deprem olmayan kayıtlarda saatte 1,1 yanlış işaret koyuyor, klasik yöntem 3,5.",
      ],
      en: [
        "Its score for finding the first wave (F1) is 0.570 on recordings re-checked by experts and 0.606 on everyday ones. The long-used STA/LTA method scored 0.459 and 0.416.",
        "It is level with the widely used PhaseNet network, whose best version scored 0.560 and 0.593. The difference is not significant.",
        "On recordings without earthquakes it makes 1.1 false marks an hour, the classic method 3.5.",
      ],
    },
    mine: t(
      "Konuyu ve hedefi ben seçtim; yayınlama kararı da bana ait. Veri, Boğaziçi Üniversitesi Kandilli Rasathanesi ve İtalya'nın INSTANCE kümesinden geliyor.",
      "I chose the subject and the goal, and the decision to publish was mine. The data comes from Kandilli Observatory at Boğaziçi University and the Italian INSTANCE collection.",
    ),
    ai: t(
      "Eğitim kodunu, testleri ve siteyi yapay zekâ ajanlarıyla geliştirdim. Ayrı bir denetçi ilk sürümü geri çevirdi; bulduğu sekiz sorun düzeltildi.",
      "I built the training code, the tests and the site with AI agents. A separate reviewer rejected the first version, and the eight problems it found were fixed.",
    ),
    limits: t(
      "Uzmanların işaretlediği dalgaların yaklaşık yarısını kaçırıyor; zayıf dalgalarda daha da zorlanıyor. Uyarı sistemi değil: veri dakikalar sonra geliyor, yer ve büyüklük hesaplamıyor.",
      "It misses about half of the waves that experts marked, and weak ones are harder still. It is not a warning system: the data arrives minutes late, and it gives no location or magnitude.",
    ),
    stack: ["Python", "PyTorch", "ONNX", "TypeScript", "Next.js"],
    links: [
      { label: t("Dipses'i aç", "Open Dipses"), href: "https://dipses.cemyildiz.net" },
      { label: t("GitHub", "GitHub"), href: "https://github.com/cemyildizcy/dipses" },
    ],
    media: [
      {
        kind: "image",
        src: "/media/dipses.webp",
        width: 1600,
        height: 900,
        alt: t("Dipses'in ilk ekranı: Sivrihisar'dan on dakikalık yer hareketi", "The first screen of Dipses: ten minutes of ground movement from Sivrihisar"),
        note: t(
          "Veri: Boğaziçi Üniversitesi Kandilli Rasathanesi (KO ağı, doi.org/10.7914/SN/KO), ORFEUS EIDA üzerinden. İşaretler modelin, Kandilli'nin değil.",
          "Data: Kandilli Observatory, Boğaziçi University (KO network, doi.org/10.7914/SN/KO), through ORFEUS EIDA. The marks are the model's, not Kandilli's.",
        ),
      },
    ],
    updated: "2026-12-22",
  },
  {
    slug: "gundem-ai",
    aliases: ["gundemai"],
    name: t("GündemAI", "GündemAI"),
    state: t("Google Play'de, ikinci sürümü yazıyorum", "On Google Play, writing version two"),
    short: t(
      "Günün haberlerini toplayıp Türkçe özetleyen Android uygulaması. Her özetin altında haberin asıl kaynağı duruyor. İkinci sürümü kendi sunucumda baştan yazıyorum.",
      "An Android app that collects the day's news and sums it up in Turkish, with the original source under every summary. I'm rewriting version two on my own server.",
    ),
    object: t("Telefondaki ekran, yayındaki sürümden.", "The screen on the phone is from the published version."),
    facts: [
      { label: t("Yayında", "Published"), value: t("Google Play ve web", "Google Play and web") },
      { label: t("Uygulama", "App"), value: t("Kotlin, Jetpack Compose", "Kotlin, Jetpack Compose") },
      { label: t("2. sürümün sunucusu", "Server for version two"), value: t("Node 24, Fastify, PostgreSQL", "Node 24, Fastify, PostgreSQL") },
    ],
    why: t(
      "Aynı haberi beş siteden okumak zaman alıyor, özet uygulamaları da çoğu zaman kaynağı saklıyor. Kısa bir özet ve tek dokunuşla asıl habere giden bir uygulama istedim.",
      "Reading the same story on five sites takes time, and summary apps often hide the source. I wanted a short summary with the original story one tap away.",
    ),
    how: {
      tr: [
        "Uygulama haberleri telefonda saklıyor; internet kesilse de son akış okunabiliyor.",
        "İkinci sürümde haber toplama ve özetleme, hazır bulut servisleri yerine kendi sunucumda çalışıyor. Hangi haberin nereden geldiği baştan sona izlenebiliyor.",
      ],
      en: [
        "The app keeps the news on the phone, so the last feed can be read without a connection.",
        "In version two, collecting and summarising run on my own server instead of ready-made cloud services, and every story can be traced back to where it came from.",
      ],
    },
    results: {
      tr: [
        "İlk sürüm Google Play'de ve webde yayında.",
        "Yeni sürüm 25 Kasım'daki koşuda 568 birim testinin hepsini geçti; çevrimdışı okuma, kaydetme ve arama gerçek Android üzerinde denendi.",
      ],
      en: [
        "The first version is live on Google Play and on the web.",
        "The new version passed all 568 unit tests in the run on 25 November, and offline reading, saving and search were tried on real Android.",
      ],
    },
    mine: t(
      "Ürün fikri, Android uygulaması ve sunucu tarafı bana ait.",
      "The product idea, the Android app and the server side are mine.",
    ),
    ai: t(
      "Haber özetlerini yapay zekâ yazıyor. Geliştirirken de yapay zekâ araçlarıyla çalışıyorum; mimari ve yayın kararları bende.",
      "AI writes the news summaries. I also build with AI tools, while architecture and release decisions stay with me.",
    ),
    limits: t(
      "İkinci sürüm henüz mağazada değil. Yapay zekâ özetleri hata yapabilir; bu yüzden kaynak bağlantısı her zaman görünüyor.",
      "Version two isn't in the store yet. AI summaries can be wrong, which is why the source link is always visible.",
    ),
    stack: ["Kotlin", "Jetpack Compose", "Room", "Node 24", "Fastify", "PostgreSQL"],
    links: [
      { label: t("Google Play", "Google Play"), href: "https://play.google.com/store/apps/details?id=com.gundemai.app" },
      { label: t("Web sürümü", "Web version"), href: "https://gundemai.web.app" },
    ],
    media: [
      {
        kind: "image",
        src: "/images/projects/gundemai/bugunun-gundemi.png",
        width: 1080,
        height: 1920,
        alt: t("GündemAI ana ekranı: Bugünün Gündemi özeti ve son dakika haberi", "GündemAI home screen with the daily summary and a breaking story"),
        note: t("Yayındaki sürümden, Ağustos 2026.", "From the published version, August 2026."),
      },
    ],
    updated: "2026-11-28",
  },
];

/** Smaller finished studies. They have a page, but no place on the table. */
export const studies: Project[] = [
  {
    slug: "bike-demand-temporal-ml",
    aliases: ["bike-demand"],
    name: t("Bisiklet talebi tahmini", "Bike demand forecasting"),
    state: t("Tamamlandı", "Finished"),
    short: t(
      "Bir sonraki dönemin saatlik bisiklet talebini, geleceği görmeden tahmin etmek. Ortalama hata 103,54'ten 77,79 bisiklete indi.",
      "Predicting hourly bike demand for a later period without peeking at the future. The average error fell from 103.54 to 77.79 bikes.",
    ),
    facts: [
      { label: t("Veri", "Data"), value: t("17.379 saat, UCI Bike Sharing", "17,379 hours, UCI Bike Sharing") },
      { label: t("Test hatası (MAE)", "Test error (MAE)"), value: t("77,79. Taban çizgisi 103,54", "77.79. Baseline 103.54") },
    ],
    why: t(
      "Zaman verisini rastgele karıştırıp bölersen model gelecekteki saatleri eğitimde görmüş olur ve olduğundan iyi görünür. Bunu yapmadan ne kadar iyi tahmin edilebildiğini ölçmek istedim.",
      "If you shuffle time data before splitting it, the model has already seen future hours in training and looks better than it is. I wanted to measure how well it does without that.",
    ),
    how: {
      tr: ["Veri zaman sırasıyla yüzde 70, 15 ve 15 olarak bölündü. Ölçekleme yalnız eğitim bölümünde öğrenildi. Doğrulamada seçilen Ridge modeli, 2.607 saatlik son bölümde bir kez ölçüldü."],
      en: ["The data was split in time order into 70, 15 and 15 percent. Scaling was learned from the training part only. The Ridge model picked on validation was measured once on the final 2,607 hours."],
    },
    results: {
      tr: ["Takvim ve hava bilgisi kullanan model saatte ortalama 77,79 bisiklet yanıldı. Haftanın aynı saatine bakan basit yöntem 103,54 yanıldı."],
      en: ["The model using calendar and weather data was off by 77.79 bikes an hour on average. A simple rule based on the same hour of the week was off by 103.54."],
    },
    mine: t("Deneyi kurdum, modelleri karşılaştırdım ve raporu yazdım.", "I set up the experiment, compared the models and wrote the report."),
    ai: t("Kod iskeletinde ve belgelemede yapay zekâ desteği aldım.", "I had AI support with the code scaffold and documentation."),
    limits: t(
      "Tek şehir, iki yıl. Hava bilgisi tahmin değil gerçekleşmiş ölçüm; yani gerçek kullanımda sonuç daha kötü olabilir.",
      "One city, two years. The weather data is measured, not forecast, so results in real use could be worse.",
    ),
    stack: ["Python", "scikit-learn", "pandas"],
    links: [
      { label: t("GitHub", "GitHub"), href: "https://github.com/cemyildizcy/bike-demand-temporal-ml" },
      { label: t("Veri kaynağı", "Data source"), href: "https://doi.org/10.24432/C5W894" },
    ],
    media: [
      {
        kind: "image",
        src: "/images/projects/bike-demand/temporal-test-mae.svg",
        width: 860,
        height: 480,
        alt: t("Test hatası: basit yöntem 103,54, Ridge modeli 77,79. Düşük olan daha iyi.", "Test error: simple rule 103.54, Ridge model 77.79. Lower is better."),
        note: t("Düşük olan daha iyi.", "Lower is better."),
      },
    ],
    updated: "2026-09-22",
  },
  {
    slug: "fashion-mnist-numpy-capacity",
    aliases: ["fashion-mnist"],
    name: t("Yalnız NumPy ile sinir ağı", "A neural network in plain NumPy"),
    state: t("Tamamlandı", "Finished"),
    short: t(
      "Hazır derin öğrenme kütüphanesi kullanmadan yazılmış bir sinir ağı. 10.000 kıyafet görselinin yüzde 87,03'ünü doğru tanıdı.",
      "A neural network written without a deep learning library. It recognised 87.03 percent of 10,000 clothing images.",
    ),
    facts: [
      { label: t("Doğruluk", "Accuracy"), value: t("%87,03. Doğrusal model %83,56", "87.03%. Linear model 83.56%") },
      { label: t("Ağ", "Network"), value: t("İki gizli katman, 128 ve 64", "Two hidden layers, 128 and 64") },
    ],
    why: t(
      "Geri yayılımı kütüphaneden çağırmak yerine türevlerini kendim yazıp gerçekten anlamak istedim.",
      "Instead of calling backpropagation from a library, I wanted to write its derivatives myself and really understand it.",
    ),
    how: {
      tr: ["İleri ve geri geçiş yalnız NumPy matris işlemleriyle yazıldı. Model doğrulama verisine göre seçildi, resmî test kümesi en sonda bir kez kullanıldı."],
      en: ["The forward and backward passes use only NumPy matrix operations. The model was chosen on validation data, and the official test set was used once at the end."],
    },
    results: {
      tr: ["Temiz görsellerde yüzde 87,03 doğruluk. Görsellere yapay gürültü eklenince 81,76'ya düştü; doğrusal model aynı koşulda 77,70'te kaldı."],
      en: ["87.03 percent accuracy on clean images. With synthetic noise it fell to 81.76, while the linear model reached 77.70 under the same conditions."],
    },
    mine: t("Ağı, karşılaştırmayı ve deney yöntemini kurup sonuçları yayımladım.", "I built the network, the comparison and the experiment, and published the results."),
    ai: t("Uygulamanın ve belgelerin bazı bölümlerinde yapay zekâ desteği aldım.", "I had AI support with parts of the implementation and documentation."),
    limits: t(
      "Tek deneme, tek veri bölmesi. Güven aralığı yok ve gerçek mağaza fotoğraflarında denenmedi.",
      "One run and one data split. There is no confidence interval, and it wasn't tried on real shop photos.",
    ),
    stack: ["Python", "NumPy"],
    links: [
      { label: t("GitHub", "GitHub"), href: "https://github.com/cemyildizcy/fashion-mnist-numpy-capacity" },
      { label: t("Sonuç dosyası", "Results file"), href: "https://github.com/cemyildizcy/fashion-mnist-numpy-capacity/blob/36ac847/reports/results.json" },
    ],
    media: [
      {
        kind: "image",
        src: "/images/projects/fashion-mnist/clean-test-accuracy.svg",
        width: 760,
        height: 330,
        alt: t("Doğruluk: doğrusal model yüzde 83,56, sinir ağı yüzde 87,03.", "Accuracy: linear model 83.56 percent, neural network 87.03 percent."),
        note: t("Resmî 10.000 görsellik test kümesi.", "Official test set of 10,000 images."),
      },
    ],
    updated: "2026-09-22",
  },
];

export const allProjects: Project[] = [...tableProjects, ...studies];

export function getProject(slug: string): Project | undefined {
  return allProjects.find((p) => p.slug === slug || p.aliases?.includes(slug));
}
