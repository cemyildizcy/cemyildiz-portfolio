import type { TopicGuide } from "./types";

export const TOPIC_GUIDES: Record<string, TopicGuide> = {
  simple_present: {
    id: "simple_present",
    title: "Geniş Zaman (Simple Present)",
    coreRule:
      "Her gün olan alışkanlıklar, bilimsel gerçekler ve 'always / usually / every day' ipuçlarında V1 (he/she/it için V+s) seç.",
    summary:
      "Geniş zaman, düzenli tekrarlanan işleri ve değişmeyen gerçekleri anlatır. Özne tekilse (he, she, it veya tekil isim) olumlu cümlede fiil mutlaka '-s/-es' takısı alır; olumsuz ve soruda 'does/doesn't' geldiği için fiil yalın kalır.",
    examples: [
      {
        en: "Water boils at 100 degrees Celsius.",
        tr: "Su 100 santigrat derecede kaynar.",
      },
      {
        en: "She usually studies in the library before exams.",
        tr: "Sınavlardan önce genellikle kütüphanede çalışır.",
      },
    ],
    commonTrap:
      "'Does / doesn't' kullandığın cümlede fiile tekrar '-s' ekleme ('Does she goes' yanlış, 'Does she go' doğru).",
  },

  present_continuous: {
    id: "present_continuous",
    title: "Şimdiki Zaman (Present Continuous)",
    coreRule:
      "'Now / right now / at the moment / currently' görürsen veya geçici bir süreç anlatılıyorsa am/is/are + V-ing seç.",
    summary:
      "Şimdiki zaman, tam konuşma anında olan ya da bu aralar geçici olarak devam eden eylemleri anlatır. Mutlaka 'am / is / are' yardımcı fiili ile fiilin '-ing' almış hali birlikte kullanılır.",
    examples: [
      {
        en: "The students are preparing for the Erasmus exam this month.",
        tr: "Öğrenciler bu ay Erasmus sınavına hazırlanıyorlar.",
      },
      {
        en: "Look! The bus is leaving without us.",
        tr: "Bak! Otobüs biz olmadan kalkıyor.",
      },
    ],
    commonTrap:
      "Yardımcı fiili (am/is/are) unutup tek başına V-ing işaretleme ve durum fiillerini (know, believe, want) '-ing' ile kullanma.",
  },

  stative_verbs: {
    id: "stative_verbs",
    title: "Durum Fiilleri (Stative Verbs)",
    coreRule:
      "Zihin, duygu ve sahiplik bildiren fiillerde (know, believe, mean, own, belong, prefer) 'now' görsen bile '-ing' (Continuous) değil basit zaman seç.",
    summary:
      "Durum fiilleri fiziksel bir hareket değil; düşünce, inanç, duygu veya sahiplik bildirir. Bu yüzden 'is believing, is knowing, is meaning' gibi şimdiki zaman kalıplarıyla kullanılmazlar, geniş veya basit zamanla çekimlenirler.",
    examples: [
      {
        en: "He firmly believes that regular reading improves vocabulary.",
        tr: "Düzenli okumanın kelime dağarcığını geliştirdiğine kesinlikle inanıyor.",
      },
      {
        en: "This result means we need to change our method.",
        tr: "Bu sonuç yöntemimizi değiştirmemiz gerektiği anlamına geliyor.",
      },
    ],
    commonTrap:
      "Cümlede 'now' veya 'at the moment' kelimesini görünce otomatik olarak '-ing' şıkkına atlamak; fiilin durum fiili olup olmadığını mutlaka kontrol et.",
  },

  there_is_are: {
    id: "there_is_are",
    title: "Var / Yok Kalıbı (There is / There are)",
    coreRule:
      "Boşluktan sonraki ilk isim tekil veya sayılamazsa 'There is', çoğulsa 'There are' seç.",
    summary:
      "'There is / There are' kalıbı bir yerde bir şeyin varlığını anlatır. Fiilin tekil mi çoğul mu olacağına 'there' değil, hemen arkasından gelen isim karar verir; geçmişte 'There was / There were' olur.",
    examples: [
      {
        en: "There is a quiet study room on the second floor.",
        tr: "İkinci katta sessiz bir çalışma odası var.",
      },
      {
        en: "There are many international students on campus.",
        tr: "Kampüste çok sayıda uluslararası öğrenci var.",
      },
    ],
    commonTrap:
      "'Information, advice, furniture' gibi sayılamayan isimleri çoğul sanıp 'There are' seçmek; sayılamayanlar daima 'There is' alır.",
  },

  past_simple: {
    id: "past_simple",
    title: "Geçmiş Zaman (Simple Past & Past Continuous)",
    coreRule:
      "Net bir geçmiş tarih (in 1998, yesterday, ago, last year) görürsen V2 (Simple Past); geçmişte devam ederken bölünen iş için 'was/were + V-ing' seç.",
    summary:
      "Simple Past (V2), geçmişte belirli bir anda başlayıp bitmiş olayları anlatır ve günümüzle bağı yoktur. Past Continuous (was/were + V-ing) ise geçmişte arka planda sürerken başka bir kısa olayla (when + V2) kesilen eylemi gösterir.",
    examples: [
      {
        en: "The university opened its new engineering building in 2019.",
        tr: "Üniversite yeni mühendislik binasını 2019'da açtı.",
      },
      {
        en: "While I was reading the passage, the alarm rang.",
        tr: "Parçayı okurken alarm çaldı.",
      },
    ],
    commonTrap:
      "Cümlede 'in 2010' veya 'two years ago' gibi bitmiş tarih varken 'has/have + V3' (Present Perfect) işaretlemek; net geçmiş zaman daima V2 ister.",
  },

  perfect_tenses: {
    id: "perfect_tenses",
    title: "Bitmiş Zamanlar (Present & Past Perfect)",
    coreRule:
      "'Since / for / over the past / so far / already' görürsen have/has + V3; geçmişteki iki olaydan DAHA ÖNCE olanı anlatıyorsan had + V3 seç.",
    summary:
      "Present Perfect (have/has + V3), geçmişte başlayıp bugüne kadar uzanan veya etkisi şimdi devam eden olayları anlatır. Past Perfect (had + V3) ise geçmişin geçmişidir: 'by 2010, by the time + V2' gibi yapılarda daha önce tamamlanan olayı gösterir.",
    examples: [
      {
        en: "Online education has grown rapidly over the past decade.",
        tr: "Çevrimiçi eğitim son on yılda hızla büyüdü.",
      },
      {
        en: "By the time we arrived at the station, the train had already left.",
        tr: "İstasyona vardığımızda tren çoktan kalkmıştı.",
      },
    ],
    commonTrap:
      "Geçmişte tek bir olay anlatılırken gereksiz yere 'had + V3' seçmek; Past Perfect için referans alınan ikinci bir geçmiş zaman (V2 veya 'by + geçmiş yıl') şarttır.",
  },

  future_tenses: {
    id: "future_tenses",
    title: "Gelecek Zamanlar (Will / Be Going To / Future Perfect)",
    coreRule:
      "Tahmin ve genel gelecek için 'will + V1'; 'by + gelecek tarih (by 2030)' görürsen 'will have + V3' (Future Perfect) seç.",
    summary:
      "'Will + V1' geleceğe dair öngörü, anlık karar ve beklentilerde ('I think, it seems') kullanılır. 'Be going to' önceden yapılmış plan veya somut kanıt varken tercih edilir. 'By 2030' gibi bir bitiş sınırı varsa o ana kadar tamamlanacak iş için 'will have + V3' gelir.",
    examples: [
      {
        en: "More countries will face water shortages in the future.",
        tr: "Gelecekte daha fazla ülke su kıtlığıyla karşılaşacak.",
      },
      {
        en: "By next June, she will have completed her internship.",
        tr: "Gelecek Haziran'a kadar stajını tamamlamış olacak.",
      },
    ],
    commonTrap:
      "'When, before, after, if, until' gibi zaman/koşul bağlaçlarının hemen içine 'will' koymak; bu yan cümleciklerde gelecek anlamı için Geniş Zaman (V1) kullanılır.",
  },

  modals: {
    id: "modals",
    title: "Kipler & Geçmiş Çıkarım (Modals & Past Modals)",
    coreRule:
      "Şimdiki zorunluluk/ihtimal için 'modal + V1'; geçmişle ilgili çıkarım veya pişmanlık için 'modal + have + V3' seç.",
    summary:
      "Modallar (can, could, may, might, must, should, have to) fiile zorunluluk, yasak, tavsiye veya olasılık anlamı katar ve ardından yalın fiil (V1) alır. Olay geçmişte olduysa 'must have V3' (kesin olmuştur), 'should have V3' (yapmalıydı ama yapmadı) gibi Past Modal kalıpları kullanılır.",
    examples: [
      {
        en: "You must submit the application form before Friday.",
        tr: "Başvuru formunu Cuma'dan önce teslim etmelisin.",
      },
      {
        en: "The streets are wet; it must have rained last night.",
        tr: "Sokaklar ıslak; dün gece yağmur yağmış olmalı.",
      },
    ],
    commonTrap:
      "'Mustn't' (yasak) ile 'don't have to' (gerek yok) ifadelerini karıştırmak ve 'should have V3' kalıbını geçmişte gerçekleşmiş bir iş sanmak.",
  },

  passive_voice: {
    id: "passive_voice",
    title: "Edilgen Çatı & Ettirgen (Passive & Causative)",
    coreRule:
      "Özne işi yapan değil işten ETKİLENEN ise ve fiilden sonra nesne yoksa 'be + V3' (Passive); işi başkasına yaptırıyorsan 'have/get + nesne + V3' seç.",
    summary:
      "Edilgen çatıda (Passive) odak işi kimin yaptığı değil, neyin yapıldığıdır ve formülü daima zamana göre çekimlenmiş 'be + V3'tür (is made, was built, has been sent). Ettirgen (Causative) yapıda ise 'get/have something done' ile bir işi başkasına yaptırdığımızı anlatırız.",
    examples: [
      {
        en: "The first sunscreen was developed in the 1930s.",
        tr: "İlk güneş kremi 1930'larda geliştirildi.",
      },
      {
        en: "Athletes often have to get their knees examined by specialists.",
        tr: "Sporcular sık sık dizlerini uzmanlara muayene ettirmek zorunda kalır.",
      },
    ],
    commonTrap:
      "'Be' yardımcı fiilini atlayıp sadece V2/V3 seçmek ('The bridge built in 1990' yanlış, 'was built' doğru) ya da geçişsiz fiilleri (happen, exist, arrive) edilgen yapmak.",
  },

  conditionals: {
    id: "conditionals",
    title: "Koşul Cümleleri (If Clauses & Wish)",
    coreRule:
      "Tip 1 (gerçek): If + V1 → will; Tip 2 (şimdi hayali): If + V2 → would + V1; Tip 3 (geçmiş pişmanlık): If + had V3 → would have V3.",
    summary:
      "Koşul cümlelerinde 'if' tarafı ile ana cümle arasında sıkı bir zaman uyumu vardır. Günümüzdeki gerçek dışı durumlarda (Tip 2) bir derece geçmiş (V2 / would), geçmişte olup bitmiş durumlarda (Tip 3) iki derece geçmiş (had V3 / would have V3) kullanılır.",
    examples: [
      {
        en: "If you practice daily, your reading speed will improve.",
        tr: "Her gün pratik yaparsan okuma hızın gelişecek.",
      },
      {
        en: "If they had left earlier, they wouldn't have missed the flight.",
        tr: "Daha erken çıksalardı uçağı kaçırmayacaklardı.",
      },
    ],
    commonTrap:
      "'If' cümleciğinin içine 'will' veya 'would' koymak ('If it will rain' yanlış) ve 'unless' kelimesinin 'if ... not' (-medikçe) anlamına geldiğini unutup cümleyi ikinci kez olumsuz yapmak.",
  },

  relative_clauses: {
    id: "relative_clauses",
    title: "Sıfat Cümlecikleri & Kısaltma (Relative Clauses)",
    coreRule:
      "İnsan için 'who', nesne için 'which/that', sahiplik için 'whose' seç; virgülden sonra 'that' ASLA gelmez. Kısaltmada etken V-ing, edilgen V3 olur.",
    summary:
      "Relative Clause, kendisinden hemen önce gelen bir ismi tanımlar ve sıfat görevi görür. İsimden sonra bağlaç atılıp kısaltma yapıldığında, o isim işi yapıyorsa V-ing ('students sitting'), işten etkileniyorsa V3 ('books written') kullanılır.",
    examples: [
      {
        en: "Stainless steel, which contains nickel, can cause allergies.",
        tr: "Nikel içeren paslanmaz çelik alerjiye yol açabilir.",
      },
      {
        en: "The cooperative formed in 1927 supports local farmers.",
        tr: "1927'de kurulan kooperatif yerel çiftçileri destekler.",
      },
    ],
    commonTrap:
      "Virgül sonrası 'that' işaretlemek (non-defining cümlede yalnız 'which/who' gelir) veya boşluktan önce isim varken 'what' seçmek ('the book what' yanlış).",
  },

  noun_clauses: {
    id: "noun_clauses",
    title: "İsim Cümlecikleri (Noun Clauses)",
    coreRule:
      "İsim cümleciği fiilin veya edatın nesnesidir; içinde soru devrikliği değil DÜZ cümle sırası (bağlaç + özne + fiil) aranır.",
    summary:
      "Noun Clause, bir cümlede isim gibi davranan yan cümleciktir ('what, that, whether, how, why' ile başlar). 'What' kendi içinde 'the thing that' anlamını taşır, bu yüzden önünde tanımladığı bir isim olmaz. Edattan (about, of) sonra 'if' değil 'whether' kullanılır.",
    examples: [
      {
        en: "He wants to see what is coming towards him.",
        tr: "Kendisine doğru neyin geldiğini görmek istiyor.",
      },
      {
        en: "This raised questions about whether AI could replace artists.",
        tr: "Bu durum yapay zekânın sanatçıların yerini alıp alamayacağına dair sorular doğurdu.",
      },
    ],
    commonTrap:
      "'Could you tell me where is the library?' gibi soru sırası seçmek; yan cümlecikte mutlaka 'where the library is' şeklinde düz sıra olmalıdır.",
  },

  gerund_infinitive: {
    id: "gerund_infinitive",
    title: "Fiilimsiler (Gerunds & Infinitives)",
    coreRule:
      "Edattan (in, on, of, after, without) sonra DAİMA V-ing (Gerund); amaç bildirirken ('-mek için') ve sıfatlardan sonra 'to + V1' (Infinitive) seç.",
    summary:
      "İngilizcede bir fiil isimleştiğinde ya V-ing (Gerund) ya da 'to + V1' (Infinitive) alır. 'Enjoy, avoid, suggest, mind' gibi fiiller V-ing isterken; 'want, decide, hope, would like' gibi fiiller 'to + V1' alır. Özne işten etkileniyorsa edilgen biçimler ('being V3' / 'to be V3') kullanılır.",
    examples: [
      {
        en: "She improved her English by reading articles every morning.",
        tr: "Her sabah makale okuyarak İngilizcesini geliştirdi.",
      },
      {
        en: "How would you like to be addressed in class?",
        tr: "Sınıfta size nasıl hitap edilmesini istersiniz?",
      },
    ],
    commonTrap:
      "'Look forward to, be used to, object to' kalıplarındaki 'to'yu infinitive sanıp V1 koymak; bunlar edattır ve arkasından mutlaka V-ing alır.",
  },

  conjunctions: {
    id: "conjunctions",
    title: "Bağlaçlar (Conjunctions & Linkers)",
    coreRule:
      "Önce iki tarafın yönüne bak (aynı yön mü, zıtlık mı, sebep-sonuç mu?), sonra boşluktan sonra TAM CÜMLE mi yoksa İSİM/V-ing mi geldiğini kontrol et.",
    summary:
      "Bağlaçlar iki anlam parçasını birbirine bağlar. 'Although, because, while' gibi bağlaçlar arkasından tam cümle (özne + fiil) alırken; 'despite, in spite of, because of, due to' arkasından yalnızca isim veya V-ing alır. İkili yapılarda eşleşmeye dikkat et: 'so + sıfat + that', 'such + isim + that', 'not only ... but also'.",
    examples: [
      {
        en: "Although the exam was challenging, she scored above 85.",
        tr: "Sınav zorlayıcı olmasına rağmen 85'in üzerinde puan aldı.",
      },
      {
        en: "Despite the heavy rain, the outdoor concert continued.",
        tr: "Şiddetli yağmura rağmen açık hava konseri devam etti.",
      },
    ],
    commonTrap:
      "'Despite' veya 'because of'tan sonra özne+fiil içeren tam cümle getirmek ya da 'so + sıfat' yerine 'such + sıfat' seçmek.",
  },

  prepositions: {
    id: "prepositions",
    title: "Edatlar (Prepositions: Yer, Zaman & Eşdizim)",
    coreRule:
      "Zamanda 'at' (saat), 'on' (gün/tarih), 'in' (ay/yıl/yüzyıl); sıfat/fiillerde ise sabit eşdizimi (depend on, interested in, lead to) yakala.",
    summary:
      "Edat sorularının yarısı zaman-yer mantığından (at 5 pm, on Tuesday, in 2024, by Friday = son tarih), diğer yarısı ise kalıplaşmış eşdizimlerden gelir. Türkçe çeviriye güvenmek yerine İngilizce fiil/sıfatın hangi edatla kalıplaştığını birlikte öğrenmek en hızlı yoldur.",
    examples: [
      {
        en: "Your success depends on consistent daily practice.",
        tr: "Başarın düzenli günlük pratiğe bağlıdır.",
      },
      {
        en: "All reports must be submitted by Friday afternoon.",
        tr: "Tüm raporlar Cuma öğleden sonraya kadar teslim edilmelidir.",
      },
    ],
    commonTrap:
      "Türkçeden birebir çeviri yapıp 'interested with' veya 'depend to' seçmek; doğru kalıplar 'interested in' ve 'depend on'dur.",
  },

  quantifiers_determiners: {
    id: "quantifiers_determiners",
    title: "Articles, Zamirler & Miktar Belirteçleri",
    coreRule:
      "Boşluktan sonraki isim sayılabilir çoğul mu (many, few, several), sayılamaz mı (much, little, a great deal of), yoksa belirli tekil bir şey mi ('the') kontrol et.",
    summary:
      "'A/an' ilk kez geçen belirsiz tekil isimlerde, 'the' hem konuşanın hem okuyanın bildiği belirli veya tek olan isimlerde kullanılır. Miktar belirteçlerinde en kritik ayrım sayılabilirliktir; zamirlerde ise özne/nesne/iyelik (my vs mine) ve olumsuz-soru ('anything') uyumu belirleyicidir.",
    examples: [
      {
        en: "Only a few students knew the exact answer.",
        tr: "Yalnızca birkaç öğrenci kesin cevabı biliyordu.",
      },
      {
        en: "The method originated with the Greek poet Simonides.",
        tr: "Yöntem, Yunan şair Simonides ile ortaya çıktı.",
      },
    ],
    commonTrap:
      "'Few' (neredeyse hiç, olumsuz) ile 'a few' (birkaç, olumlu) farkını kaçırmak veya 'much'ı çoğul sayılabilir isimlerle kullanmak.",
  },

  comparatives: {
    id: "comparatives",
    title: "Karşılaştırma Yapıları (Comparatives & Superlatives)",
    coreRule:
      "'Than' görürsen Comparative (-er / more); 'the ... in/of' görürsen Superlative (-est / the most); dereceyi güçlendirmek için comparative önünde 'far / much' kullan.",
    summary:
      "İki şeyi kıyaslarken kısa sıfatlara '-er', uzun sıfatlara 'more' eklenir ve ardından 'than' gelir. Üç veya daha fazla şey arasında en üstünü seçerken 'the + -est / the most' kullanılır. Eşitlik için 'as + sıfat + as' kalıbı, farkı vurgulamak için 'far/much + more' kullanılır.",
    examples: [
      {
        en: "These new creams are far more effective than previous ones.",
        tr: "Bu yeni kremler öncekilerden çok daha etkilidir.",
      },
      {
        en: "This is the most comprehensive guide in the library.",
        tr: "Bu, kütüphanedeki en kapsamlı rehberdir.",
      },
    ],
    commonTrap:
      "Comparative önünde güçlendirici olarak 'very' kullanmak ('very more effective' yanlış; 'much / far more effective' doğru) veya 'more better' gibi çift karşılaştırma yapmak.",
  },

  adverbs_vocab: {
    id: "adverbs_vocab",
    title: "Sıfat, Zarf (-ly) & Akademik Kelime",
    coreRule:
      "Önce boşluğun kelime türünü belirle (isim önü sıfat, fiil/sıfat önü -ly zarf, özne sonrası fiil), sonra cümlenin olumlu/olumsuz tonuyla uyan anlamı seç.",
    summary:
      "Kelime sorularında sadece sözlük anlamı değil, boşluğun gramer pozisyonu da şıkların yarısını eler. Sıfatlar ismi niteler ('attractive country'), zarflar fiili veya sıfatı niteler ('significantly lower'). Anlam sorularında cümledeki 'but, however, therefore' gibi yön belirteçleri kelimenin artı mı eksi mi olacağını ele verir.",
    examples: [
      {
        en: "There are thousands of species in this attractive country.",
        tr: "Bu çekici ülkede binlerce tür bulunmaktadır.",
      },
      {
        en: "The snow leopard is one of the most endangered animals.",
        tr: "Kar leoparı nesli en çok tehlike altındaki hayvanlardan biridir.",
      },
    ],
    commonTrap:
      "Sadece kulağa tanıdık gelen kelimeyi işaretlemek; boşluğun isim mi, sıfat mı, fiil mi istediğine bakmadan şık seçmek en sık puan kaybıdır.",
  },

  phrasal_verbs: {
    id: "phrasal_verbs",
    title: "Öbek Fiiller (Phrasal Verbs)",
    coreRule:
      "Fiili tek başına çevirme; arkasındaki edatla birlikte tek bir yeni anlam taşır (give up = vazgeçmek, put off = ertelemek, carry out = yürütmek).",
    summary:
      "Phrasal Verb, bir fiil ile bir veya iki edatın birleşip bambaşka bir anlam kazanmasıdır. Sınavda en çok akademik ve günlük temel öbekler (give up, find out, run out of, deal with, carry out, turn down) test edilir; cümlenin bağlamındaki sonucu okuyarak eylemin yönünü çıkarabilirsin.",
    examples: [
      {
        en: "Never give up on your goal even when practice feels hard.",
        tr: "Pratik zor hissettirse bile hedefinden asla vazgeçme.",
      },
      {
        en: "Researchers carried out a detailed survey across ten cities.",
        tr: "Araştırmacılar on şehirde ayrıntılı bir anket yürüttü.",
      },
    ],
    commonTrap:
      "Fiilin kök anlamıyla tahmin yürütmek; örneğin 'put off' koymak değil 'ertelemek', 'turn down' aşağı çevirmek değil 'reddetmek' demektir.",
  },

  reading_comp: {
    id: "reading_comp",
    title: "Okuma Parçası (Reading Comprehension)",
    coreRule:
      "Önce sorudaki anahtar kelimeyi bul, metinde o satıra git ve metnin BİREBİR desteklediği eş anlamlı ifadeyi (paraphrase) seç; kendi bilgini katma.",
    summary:
      "Okuma sorularında doğru cevap metindeki kelimelerin aynısı değil, genellikle eş anlamlı (paraphrase) halidir. Ana fikir sorularında ilk ve son cümlelere odaklan; detay sorularında ise sorudaki isim, yıl veya kavramı metinde tarayıp yalnızca o cümleye göre karar ver.",
    examples: [
      {
        en: "Text: 'Costs dropped by half.' → Answer: 'It became much more affordable.'",
        tr: "Metin: 'Maliyetler yarıya düştü.' → Doğru şık: 'Çok daha erişilebilir hale geldi.'",
      },
      {
        en: "Text: 'Most experts agree...' → Trap: 'All scientists proved...'",
        tr: "Metin: 'Uzmanların çoğu katılır...' → Tuzak: 'Tüm bilim insanları kanıtladı...'",
      },
    ],
    commonTrap:
      "'Always, never, only, all, completely' gibi aşırı keskin kelimeler içeren şıklara kanmak; metin bu kadar kesin konuşmuyorsa bu şıklar neredeyse her zaman çeldiricidir.",
  },

  closest_meaning: {
    id: "closest_meaning",
    title: "Yakın Anlam (Closest Meaning / Restatement)",
    coreRule:
      "Orijinal cümledeki ZAMAN, KİP (must/might), BAĞLAÇ yönü ve DERECE (some/most/only) kelimelerini kilitle; anlamı daraltan veya abartan şıkları anında ele.",
    summary:
      "Restatement sorularında amaç, verilen cümleyi farklı kelimelerle ama birebir aynı mantıkla yeniden söyleyen şıkkı bulmaktır. Örneğin 'Although X, Y' cümlesi 'Despite X, Y' veya 'X; however, Y' ile eşleşebilir. Eksik bilgi veren ya da metinde olmayan yeni bir neden ekleyen şık yanlıştır.",
    examples: [
      {
        en: "He rarely misses a lecture. ≈ He attends almost every lecture.",
        tr: "Nadiren ders kaçırır. ≈ Neredeyse her derse katılır.",
      },
      {
        en: "It isn't necessary to book ahead. ≈ You don't have to reserve in advance.",
        tr: "Önceden ayırtmak gerekli değil. ≈ Önceden rezervasyon yapmak zorunda değilsin.",
      },
    ],
    commonTrap:
      "Aynı kelimeleri kopyalayıp anlamı ters çeviren veya 'some' yerine 'all', 'might' yerine 'must' koyan şıklara aldanmak.",
  },

  situation: {
    id: "situation",
    title: "Durum İfadeleri (Situation)",
    coreRule:
      "Kiminle konuştuğunu (arkadaş mı, hoca mı?) ve amacının ne olduğunu (özür, reddetme, uyarı, teselli) tespit et; tonu duruma tam uyan şıkkı seç.",
    summary:
      "Durum sorularında verilen senaryoda ne söylemen gerektiği sorulur. Önce son cümledeki yönlendirmeye ('politely refuse', 'apologize', 'warn', 'reassure') bak; kaba, aşırı resmi veya senaryodaki detayı tersine çeviren şıkları hızlıca ele.",
    examples: [
      {
        en: "Politely declining an invitation → 'I'd love to, but I have an early exam tomorrow.'",
        tr: "Nazikçe reddetme → 'Çok isterdim ama yarın erken saatte sınavım var.'",
      },
      {
        en: "Reassuring a nervous friend → 'Don't worry, you've prepared well and you'll do fine.'",
        tr: "Gergin arkadaşı rahatlatma → 'Merak etme, iyi hazırlandın ve güzel geçecek.'",
      },
    ],
    commonTrap:
      "İngilizcesi doğru ama tonu yanlış (örneğin nezaket istenen yerde sert veya kaba) bir şıkkı seçmek.",
  },

  sentence_completion: {
    id: "sentence_completion",
    title: "Cümle Tamamlama (Sentence Completion)",
    coreRule:
      "Bağlacın yönüne (zıtlık/sebep/zaman), zaman uyumuna ve zamir (it, they, such, this) takibine bak; iki yarım hem anlam hem gramerce kilitlenmeli.",
    summary:
      "Cümle tamamlamada verilen parçadaki bağlaç ('although, because, unless, while') diğer yarının artı mı eksi mi olacağını söyler. Ayrıca 'it / they / these' gibi zamirlerin ilk yarıda net bir karşılığı olmalı ve geçmiş zamanlı bir parça durup dururken şimdiki zamanla çelişmemelidir.",
    examples: [
      {
        en: "Although remote work saves commuting time, it can make team bonding harder.",
        tr: "Uzaktan çalışma yol süresinden tasarruf etse de ekip bağını zorlaştırabilir.",
      },
      {
        en: "Since the museum was under renovation, visitors could only see the garden.",
        tr: "Müze tadilatta olduğu için ziyaretçiler yalnızca bahçeyi görebildi.",
      },
    ],
    commonTrap:
      "İki tarafı da olumlu yapıp 'although' (zıtlık) ile bağlamak ya da cümlede hiç geçmeyen bir 'they / it' zamirini seçmek.",
  },

  dialogue: {
    id: "dialogue",
    title: "Diyalog Tamamlama (Dialogue Completion)",
    coreRule:
      "Boşluktan HEMEN SONRAKİ tepki cümlesi en büyük ipucudur; 'Really? / I agree / Not at all' gibi tepkiler boşlukta tam olarak ne söylendiğini ele verir.",
    summary:
      "Diyalog sorularında tek başına boşluktan önceki cümleye bakmak yetmez; konuşmanın devamındaki cevabı mutlaka oku. Eğer alttaki kişi bir öneriyi kabul ediyorsa boşlukta öneri, bir sebep açıklıyorsa boşlukta 'neden' sorusu veya itiraz olmalıdır.",
    examples: [
      {
        en: "A: [Would you like to join our study group?] — B: That sounds great! What time do you meet?",
        tr: "A: [Çalışma grubumuza katılmak ister misin?] — B: Harika olur! Saat kaçta buluşuyorsunuz?",
      },
      {
        en: "A: I'm worried about the listening section. — B: [Why don't we practice with podcasts together?]",
        tr: "A: Dinleme bölümünden endişeliyim. — B: [Neden birlikte podcast'lerle pratik yapmıyoruz?]",
      },
    ],
    commonTrap:
      "Sadece üstteki konuşmacıya uyumlu görünen ama alttaki cevabı havada bırakan (konuyu koparan) şıkkı seçmek.",
  },

  dialogue_best_question: {
    id: "dialogue_best_question",
    title: "Cevaba En Uygun Soru (Best Question for Answer)",
    coreRule:
      "Verilen cevaptaki BİLGİ TÜRÜNE (zaman → When, kişi → Who, süre → How long, sebep → Why, evet/hayır → Do/Did/Is) bak ve birebir eşleşen soruyu seç.",
    summary:
      "Bu soru tipinde verilen cevap, sorunun hangi soru kelimesiyle (Wh- veya Yes/No) başlaması gerektiğini doğrudan belirler. Cevap 'Yes/No' ile başlıyorsa soru yardımcı fiille başlamalı; bir tarih, yer, sıklık veya miktar veriyorsa tam o bilgiyi isteyen soru kelimesi seçilmelidir.",
    examples: [
      {
        en: "Answer: 'For about three years.' → Question: 'How long have you lived in Eskişehir?'",
        tr: "Cevap: 'Yaklaşık üç yıldır.' → Soru: 'Ne zamandır Eskişehir'de yaşıyorsun?'",
      },
      {
        en: "Answer: 'Twice a week.' → Question: 'How often do you go to the gym?'",
        tr: "Cevap: 'Haftada iki kez.' → Soru: 'Spor salonuna ne sıklıkla gidersin?'",
      },
    ],
    commonTrap:
      "'How long' (ne kadar süredir) ile 'When' (ne zaman) ya da 'How often' (ne sıklıkla) sorularını birbiriyle karıştırmak.",
  },

  paragraph_completion: {
    id: "paragraph_completion",
    title: "Paragraf Tamamlama (Paragraph Completion)",
    coreRule:
      "Boşluktan hemen önceki cümleyle kurulan KÖPRÜYE ve boşluktan hemen sonraki 'This / Such / However / Therefore' referans kelimelerine odaklan.",
    summary:
      "Paragraf tamamlamada doğru cümle, kendinden önceki fikri devam ettirir ve kendinden sonraki cümleye zemin hazırlar. Boşluktan sonra 'However' geliyorsa boşlukta ters yönde bir fikir olmalı; 'For example' geliyorsa boşlukta genel bir iddia bulunmalıdır.",
    examples: [
      {
        en: "Sleep boosts memory. [However, many students sleep under six hours.] As a result, their focus drops.",
        tr: "Uyku hafızayı güçlendirir. [Ancak birçok öğrenci altı saatten az uyuyor.] Sonuç olarak odakları düşüyor.",
      },
      {
        en: "Urban parks cool cities down. [They also provide spaces for social interaction.] This improves mental health.",
        tr: "Kent parkları şehirleri serinletir. [Ayrıca sosyal etkileşim alanı sunar.] Bu da ruh sağlığını iyileştirir.",
      },
    ],
    commonTrap:
      "Paragrafın genel konusuyla ilgili ama boşluktan sonraki zamir veya bağlaçla bağlantısı kopuk olan genel geçer cümleyi seçmek.",
  },

  translation_en_to_tr: {
    id: "translation_en_to_tr",
    title: "İngilizce → Türkçe Çeviri (EN → TR Translation)",
    coreRule:
      "Önce İngilizce cümlenin ANA ÖZNELİ FİİLİNİ (zaman + kip + edilgenlik) bul; Türkçe şıklarda yüklemi ve bağlacı (although/because) birebir eşleştir.",
    summary:
      "Çeviri sorularında tüm cümleyi baştan sona okumak yerine iskeleti kontrol etmek çok hızlıdır. Ana fiilin zamanı (yapmıştır / yapabilir / yapıldı), bağlaç yönü ve 'only, almost, significantly' gibi derece zarfları tek başına 2-3 şıkkı saniyeler içinde eler.",
    examples: [
      {
        en: "Regular exercise can significantly reduce stress. → Düzenli egzersiz stresi önemli ölçüde azaltabilir.",
        tr: "'can reduce' = azaltabilir (kip uyumu), 'significantly' = önemli ölçüde (derece uyumu).",
      },
      {
        en: "Although it rained, we went out. → Yağmur yağmasına rağmen dışarı çıktık.",
        tr: "'Although' = -mesine rağmen (zıtlık bağlacı korunmalı).",
      },
    ],
    commonTrap:
      "Anlamı benzer görünüp etken cümleyi edilgen yapan, 'can' (yapabilir) yerine kesin yüklem koyan veya cümlede olmayan 'sadece/tamamen' ekleyen şıklara düşmek.",
  },

  translation_tr_to_en: {
    id: "translation_tr_to_en",
    title: "Türkçe → İngilizce Çeviri (TR → EN Translation)",
    coreRule:
      "Türkçe cümlenin sonundaki YÜKLEMİ (zaman, kip, edilgenlik) ve özneyi kilitle; İngilizce şıklarda önce 'Subject + Verb' omurgasını eşleştir.",
    summary:
      "Türkçede yüklem sonda, İngilizcede ise özneden hemen sonradır. 'bulmuştur → have found', 'düşürebileceğini → can lower', 'edilmektedir → is being ...' gibi çekim eşleşmelerini kontrol ettiğinde yanlış zamanlı veya anlamı kaymış şıklar hemen elenir.",
    examples: [
      {
        en: "Araştırmacılar bu yöntemin etkili olduğunu bulmuştur. → Researchers have found that this method is effective.",
        tr: "Özne (Researchers) + Ana Fiil (have found) + Yan Cümle (that ... is effective).",
      },
      {
        en: "Sadece birkaç öğrenci katıldı. → Only a few students attended.",
        tr: "'Sadece birkaç' kapsamı 'only a few' ile korunur; 'all' veya 'many' anlamı bozar.",
      },
    ],
    commonTrap:
      "'Önemli ölçüde' yerine 'completely' (tamamen) veya cümlede hiç olmayan 'only' (sadece) ekleyerek kapsamı değiştiren çeldiricileri gözden kaçırmak.",
  },

  translation: {
    id: "translation",
    title: "Çeviri (EN ↔ TR Translation)",
    coreRule:
      "Özne + Ana Fiil (zaman, kip, etken/edilgen) omurgasını ve bağlaç/miktar kelimelerini (only, almost, although) birebir eşleştir.",
    summary:
      "Çeviri sorularında kelime kelime değil, yapı ve anlam denkliği aranır. Yüklemin zamanını ve kipini (can, must, passive) eşleştirdiğinde şıkların çoğu hemen elenir; kalanlar arasında bağlaç ve derece zarfı en net ayrımı verir.",
    examples: [
      {
        en: "The study shows that sleep affects focus. → Çalışma, uykunun odaklanmayı etkilediğini gösteriyor.",
        tr: "Özne, ana fiil ve 'that' yan cümlesi eksiksiz karşılık bulur.",
      },
      {
        en: "Despite the cost, it was worth it. → Maliyetine rağmen buna değdi.",
        tr: "Zıtlık bağlacı ve geçmiş zaman her iki dilde korunur.",
      },
    ],
    commonTrap:
      "Cümlede olmayan keskinlik kelimeleri ('tamamen, yalnızca, asla') ekleyen veya etken/edilgen çatıyı değiştiren şıklara kanmak.",
  },

  irrelevant: {
    id: "irrelevant",
    title: "Akışı Bozan Cümle (Irrelevant Sentence)",
    coreRule:
      "Paragrafın TAM KONUSUNU ve AÇISINI (örneğin 'yürüyüşün sağlığa faydaları') tek satırda özetle; aynı kelimeden bahsetse bile açıyı değiştiren cümleyi çıkar.",
    summary:
      "Akışı bozan cümle genellikle paragrafla aynı ortak kelimeyi (örneğin 'bal', 'rüzgâr', 'köprü') kullanır ama konunun yönünü bambaşka bir yere çeker. Şüphelendiğin cümleyi kafanda çıkardığında, önceki ve sonraki cümle birbirine doğal bir zincir gibi bağlanıyorsa doğru şıkkı buldun demektir.",
    examples: [
      {
        en: "Paragraph about health benefits of walking → Irrelevant: 'Many bridges in Europe were built in the Middle Ages.'",
        tr: "Yürüyüşün sağlığa faydaları paragrafı → Bozan: 'Avrupa'daki birçok köprü Orta Çağ'da yapıldı.'",
      },
      {
        en: "Paragraph about solar panel costs → Irrelevant: 'Wind turbines are often installed offshore.'",
        tr: "Güneş paneli maliyetleri paragrafı → Bozan: 'Rüzgâr türbinleri genelde açık denizlere kurulur.'",
      },
    ],
    commonTrap:
      "Cümlede paragrafla aynı konu kelimesi geçiyor diye o cümleyi uyumlu sanmak; asıl test, önceki ve sonraki cümle arasındaki sebep-sonuç akışını kırıp kırmadığıdır.",
  },

  cloze_general: {
    id: "cloze_general",
    title: "Cloze Test (Bağlamlı Boşluk Doldurma)",
    coreRule:
      "Boşluğun sadece bir kelime önüne değil, içinde bulunduğu tam cümleye ve önceki/sonraki cümledeki zaman ile bağlaç ipuçlarına bak.",
    summary:
      "Cloze test sorularında her boşluk belirli bir gramer veya kelime becerisini (zaman, bağlaç, edat, sıfat/zarf, fiilimsi) ölçer. Önce boşluğun hangi tür kelime istediğini daralt, sonra pasajın genel zamanına ve anlam yönüne en pürüzsüz oturan şıkkı seç.",
    examples: [
      {
        en: "In 1958, the character ______ (was created) to promote the brand.",
        tr: "1958 net geçmiş + özne etkilenen olduğu için Simple Past Passive seçilir.",
      },
      {
        en: "He worked hard; ______, (therefore) he passed with a high score.",
        tr: "Sebep-sonuç ilişkisi kurulduğu için sonuç bağlacı seçilir.",
      },
    ],
    commonTrap:
      "Paragrafın genel zamanını (geçmiş mi, geniş mi?) kontrol etmeden sadece boşluk etrafındaki iki kelimeye bakarak karar vermek.",
  },
};

const SECTION_FALLBACK_MAP: Record<string, string> = {
  reading_comprehension: "reading_comp",
  closest_meaning: "closest_meaning",
  situation: "situation",
  sentence_completion: "sentence_completion",
  dialogue_completion: "dialogue",
  paragraph_completion: "paragraph_completion",
  translation_en_to_tr: "translation_en_to_tr",
  translation_tr_to_en: "translation_tr_to_en",
  irrelevant_sentence: "irrelevant",
  cloze_test: "cloze_general",
};

export interface TopicGuideLookupInput {
  topic?: string | null;
  section?: string | null;
  subtopic?: string | null;
  topicGuideId?: string | null;
}

/**
 * Returns the most specific Turkish Mini Topic Guide for any Erasmus42 question.
 * Guaranteed to always return a complete, non-empty TopicGuide (100% coverage).
 */
export function getTopicGuideForQuestion(q: TopicGuideLookupInput): TopicGuide {
  if (q.topicGuideId && TOPIC_GUIDES[q.topicGuideId]) {
    return TOPIC_GUIDES[q.topicGuideId];
  }

  // 1. Most specific subtopic overrides
  if (q.subtopic === "best_question_for_answer") {
    return TOPIC_GUIDES.dialogue_best_question;
  }

  // 2. Direction-specific translation guides
  if (q.section === "translation_en_to_tr") {
    return TOPIC_GUIDES.translation_en_to_tr;
  }
  if (q.section === "translation_tr_to_en") {
    return TOPIC_GUIDES.translation_tr_to_en;
  }

  // 3. Direct topic slug match (covers all 27 topics in questions.json)
  if (q.topic && TOPIC_GUIDES[q.topic]) {
    return TOPIC_GUIDES[q.topic];
  }

  // 4. Section-level fallback
  if (q.section && SECTION_FALLBACK_MAP[q.section]) {
    return TOPIC_GUIDES[SECTION_FALLBACK_MAP[q.section]];
  }

  // 5. Guaranteed final fallback
  return TOPIC_GUIDES.cloze_general;
}
