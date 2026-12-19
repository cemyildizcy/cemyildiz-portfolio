# ExoMind v0.6.3 — Ajan Kurulum Protokolü (TR)

> Bu dosya **Codex, Claude Code, Antigravity, Cursor, OpenCode ve Hermes** için tek yetkili kurulum rehberidir.
> Ajan: Bu protokolü baştan sona sırayla uygula. Kurulum sihirbazını varsayılanlarla **ASLA** atlama ve geçici sohbet klasörlerine **ASLA** `.exomind/` kurma.

---

## Yasaklı Hatalar (Önce Bunları Engelle)

1. **Geçici sohbet klasöründe kurulum YAPMA:** `Documents/Codex/2026-.../...`, `work/exomind-sihirbaz...` veya `/tmp/...` gibi tarihli/geçici dizinlerde `.exomind/` oluşturma.
2. **Geçici `.venv` içine hapsetme:** `exomind` paketini geçici bir sohbet klasörünün `.venv`'ine değil, global CLI olarak kur.
3. **Sihirbazı varsayılanlarla geçme:** Kullanıcıya sormadan tek başına `exomind init --non-interactive` çalıştırıp `Kullanıcı` / `ExoMind` gibi boş profil üretme.
4. **Çift kasa (split-brain) oluşturma:** Kurulum yalnızca kullanıcının onayladığı tek ana klasörde (`~/Documents/<AdSoyad>OS`) bir kez yapılır.

---

## Adım 1 — Eksik Olan Her Şeyi (`uv`, Python 3.12, ExoMind) Doğrudan Sen Kur

> **Önemli:** Eksik olan ne varsa (`uv`, Python 3.11+, `exomind` vb.) **sen** doğrudan kendi araçlarınla kur ve çalıştır; kullanıcıyı terminale yönlendirme veya elle komut yazdırma. (Yalnızca araç/sandbox onay isterse doğrudan onay penceresi aç.)

1. `uv` kurulu değilse otomatik kur:
   - **macOS / Linux:**
     ```bash
     curl -LsSf https://astral.sh/uv/install.sh | sh
     export PATH="$HOME/.local/bin:$PATH"
     ```
   - **Windows (PowerShell):**
     ```powershell
     powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
     ```
2. **Python 3.12 + ExoMind'ı tek komutla global kur** (`uv`, sistemde Python 3.11+ yoksa bile bağımsız Python 3.12'yi otomatik indirir; Homebrew, `sudo` veya PEP 668 sorunu çıkarmaz):
   ```bash
   uv tool install --python 3.12 --upgrade exomind
   uv tool update-shell
   ```
   *(Sadece `uv` kurulamazsa yedek olarak `pipx install exomind` veya `pip install -U exomind` kullan.)*
3. `exomind --version` ile kurulumu doğrula.

---

## Adım 2 — Kurulum Sihirbazını Sohbet İçinde Çalıştır (Önerilerle!)

Kullanıcıya sohbet içinde adım adım (veya tek bir düzenli blok halinde) aşağıdaki soruları sor. **Her alanda kısa, somut öneriler sun** ki kullanıcı ne yazacağını düşünmek zorunda kalmasın:

1. **Dil:** `tr` (varsayılan) veya `en`
2. **Adın ve kısa bağlamın:**
   - *Öneri örnekleri:* "Üniversite öğrencisi (bölüm/sınıf), yazılım geliştirici (odak alanı), girişimci veya araştırma alanı — ikinci beyni en çok hangi işlerde kullanmak istiyorsun?"
3. **Ajan adı, rolü ve tonu:**
   - *Ajan adı önerisi:* `Oryen`, `Nova`, `Atlas` veya `ExoMind`
   - *Rol önerisi:* `Bilişsel Düşünme Ortağı`
   - *Ton önerisi:* `doğrudan, yüksek sinyal, öz`
4. **Ana hedeflerin:**
   - Kullanıcının verdiği bağlama göre **2-3 somut hedef önerisi** üret; kullanıcı onaylasın veya düzenlesin.
5. **Başlangıç değişmez kuralların (`omega = 5.0`):**
   - *Örnek kurallar öner:*
     - `Her zaman Türkçe, doğrudan ve gereksiz dolgu olmadan yanıt ver.`
     - `Büyük değişikliklerden önce kısa plan sun ve test etmeden bitirme.`
     - (Kullanıcının alanına göre 1 ek kural öner.)
6. **Obsidian Vault modu:**
   - Zorunlu **değildir**; yalnızca Graph View ile notları görsel gezmek istiyorsa aç (`evet`/`hayır`).

---

## Adım 3 — Ana Klasörü Dokümanlar (`Documents`) Altında Belirle ve Kur

1. Kullanıcının adına göre **`<AdSoyad>OS`** (Türkçe karakterler ASCII + PascalCase + `OS`, örn. `CemYildizOS`, `OnurOS`, `AhmetYilmazOS`) klasör adını öner:
   - **macOS / Linux:** `~/Documents/<AdSoyad>OS` *(Not: macOS'ta ilk kez yazarken sistem "Belgeler klasörüne erişime izin verilsin mi?" sorabilir; kullanıcı **İzin Ver** demelidir.)*
   - **Windows:** `%USERPROFILE%\Documents\<AdSoyad>OS`
2. Kullanıcı farklı bir klasör adı/yolu istemedikçe bu yolu onaylat ve klasörü oluştur (`mkdir -p "<ana_klasor>"`).
3. Kullanıcının gerçek yanıtlarıyla tek seferde başlat:

```bash
exomind init \
  --dir "<ana_klasor>" \
  --lang tr \
  --user "<ad>" \
  --context "<baglam>" \
  --agent "<ajan>" \
  --role "<rol>" \
  --tone "<ton>" \
  --project "<klasor_adi>" \
  --goal "<hedefler_noktali_virgulle>" \
  --rules "<kurallar_noktali_virgulle>" \
  --import-existing \
  --non-interactive
```

*(Kullanıcı Obsidian istediyse `--obsidian` bayrağını ekle.)*

---

## Adım 4 — Ajan Kancaları, 12 Araçlı MCP ve Doğrulama

Hedef ajana göre `<ana_klasor>` içinde ilgili komutu çalıştır:

| Hedef Ajan | Komut |
| --- | --- |
| **Codex** | `exomind hooks install --agent codex --mcp --dir "<ana_klasor>"` |
| **Claude Code** | `exomind hooks install --agent claude --mcp --dir "<ana_klasor>"` |
| **Antigravity** | `exomind hooks install --agent antigravity --mcp --dir "<ana_klasor>"` |
| **Cursor** | `exomind hooks install --agent cursor --mcp --dir "<ana_klasor>"` |
| **OpenCode** | `exomind hooks install --agent opencode --mcp --dir "<ana_klasor>"` |
| **Hermes** | `exomind hooks install --agent hermes --dir "<ana_klasor>"` |
| **Otomatik (tümü)** | `exomind hooks install --auto --mcp --dir "<ana_klasor>"` |

### Codex İçin Zorunlu Ek Adım (`~/.codex/config.toml`)
Hedef ajan **Codex** ise, kullanıcının `~/.codex/config.toml` dosyasına `<ana_klasor>` tam yolunu güvenilir olarak ekle (mevcut ayarları bozmadan):

```toml
[projects."<ana_klasor_tam_yolu>"]
trust_level = "trusted"
```

Bu kayıt sayesinde Codex bu klasörde açıldığında 12 ExoMind MCP aracını otomatik yükler.

### Doğrulama
```bash
exomind doctor --dir "<ana_klasor>"
exomind audit --dir "<ana_klasor>"
exomind hook session-start --dir "<ana_klasor>"
```

Üç komutun da hatasız geçtiğini (`HEALTHY` / `CLEAN`) doğrula.

---

## Adım 5 — Kullanıcıya Net İlk Açılış Özetini Ver

Kurulum bittiğinde kullanıcıya aşağıdaki bilgileri kısa ve net şekilde sun:

1. **Ana klasörün (Bundan sonra yeni sohbet açacağın klasör):** `<ana_klasor_tam_yolu>`
2. **ExoMind bellek dosyalarının tutulduğu yer:** `<ana_klasor_tam_yolu>/.exomind/<proje_slug>/` (`Core.md`, `Rules.md`, `Goals.md`, `Threads.md`, `Last-Session.md`, `memory.sqlite`)
3. **Şimdi yapman gereken:** Bu kurulum sohbetini kapatıp ajanında **`<ana_klasor_tam_yolu>` klasörünü aç ve YENİ BİR SOHBET başlat.** Tüm ExoMind hafızan bundan sonra düzenli şekilde yalnızca bu klasörde birikecek.
4. **Başka bir ajan eklersen:** O ajanda da aynı `<ana_klasor_tam_yolu>` klasörünü açıp bir kez `exomind hooks install --auto --mcp` çalıştırman yeterli — tüm ajanlar aynı ikinci beyni paylaşır.
5. *(Obsidian açıldıysa)* **Obsidian:** *"Open folder as vault"* ile `<ana_klasor_tam_yolu>/.exomind/<proje_slug>/` klasörünü aç.
