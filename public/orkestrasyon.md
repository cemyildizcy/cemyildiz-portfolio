# CemYildiz Orkestrasyon Sistemi

> **Ajanlar İçin Kurulum ve Çalıştırma Protokolü (v1.0)**
>
> Eğer kullanıcı sana bu dosyayı okuyup kurmanı ve kalıcı hafızana almanı söylediyse, bu metni sadece özetleyip geçme. Aşağıdaki **İnteraktif Kurulum Sihirbazını** adım adım yürüt, kullanıcıya sorman gereken soruları sırayla sor, bağlantıları gerçek komutlarla doğrula ve sistemi kalıcı hafızana / kural dosyalarına kaydet.

---

## 0. Sistemin Amacı ve Mimarisi

**CemYildiz Orkestrasyon Sistemi**, tekil sohbet asistanını **Seviye 6 Saf Ajan Orkestratörüne** dönüştüren çoklu-ajan (multi-agent) çalışma mimarisidir.

Temel tasarım:
- **Üst Ajan (Ana Orkestratör — Komuta Merkezi):** Kullanıcının doğrudan konuştuğu güçlü muhakeme modelidir (varsayılan tasarım hedefi: **ChatGPT / OpenAI / Codex** modelleri). Plan yapar, mimariyi kurar, işi atomik parçalara böler, alt ajanları yönetir ve sonucu kanıtla denetler.
- **Alt Ajanlar (Uzman İşçiler):** Ağır dosya okuma, araştırma, kod yazma, hata ayıklama ve bağımsız inceleme yükünü üstlenen izole ajanlardır (varsayılan tasarım hedefi: **OpenCode** üzerinden çalışan modeller).
- **Zekâ Kaldıracı (Leverage):** Üst ajan bağlamını (context) yüzlerce satır kod ve logla kirletmez; net şartnameler üretir. Operasyonel token yükü izole OpenCode alt ajanlarında eritilir, üst ajana yalnız temiz sonuç ve kanıt döner.
- **Bağımsız Kabul Kapısı (Review Gate):** Kodu yazan alt ajan kendi işini onaylamaz. Kritik işler sıfır-bağlamlı bağımsız bir `reviewer` alt ajanından geçer.

---

## 1. İnteraktif Kurulum Sihirbazı (Ajan İçin Zorunlu Akış)

Bu dosyayı okuyan ajan, kurulumu aşağıdaki **5 adımı sırayla** takip ederek tamamlamalıdır. Kullanıcının seçimlerini tahmin etme; sor ve cevabına göre ilerle.

### Adım 1 — Ortam Keşfi (Sessiz Ön Kontrol)

Kullanıcıya ilk soruyu sormadan önce, sistemde nelerin kurulu olduğunu hızlıca tespit et (hiçbir gizli anahtarı/token'ı ekrana basma):

```bash
which codex opencode claude hermes git 2>/dev/null || true
opencode --version 2>/dev/null || true
codex --version 2>/dev/null || true
opencode models 2>/dev/null | head -n 50 || true
```

Bu çıktı sadece kullanıcıya seçenek sunarken ve Adım 3'te bağlantı doğrularken rehberlik etmek içindir.

### Adım 2 — Üst Ajan (Ana Orkestratör) Modelini Sor

Kullanıcıya **önce** konuşacağı **Üst Ajan (Ana Orkestratör)** modelini sor.
- Sistemin ana hedefinin **ChatGPT / OpenAI / Codex modellerinin üst ajan** olması olduğunu kısaca belirt.
- Kullanıcının istediği herhangi bir üst modeli seçmekte özgür olduğunu söyle.
- Kendi kafana göre model atama; kullanıcının cevabını bekle.

Örnek soru formatı:
> **1/2 — Üst Ajan (Ana Orkestratör) Seçimi:**
> CemYildiz Orkestrasyon Sistemi kurulumuna başlıyorum. Sistemin temel yapısında **Üst Ajan** (planlama, mimari, yönetim ve son onay) için ChatGPT / OpenAI (Codex) modelleri öneriliyor.
> Doğrudan konuşacağın **ana üst ajan** olarak hangi modeli kullanmak istiyorsun? (Örn. mevcut kullandığın ChatGPT/Codex modeli veya belirlediğin başka bir model adını yazabilirsin.)

### Adım 3 — Alt Ajan (OpenCode) Modellerini Sor

Üst ajan seçildikten sonra kullanıcıya **Alt Ajanlar** için hangi modeli/modelleri kullanmak istediğini sor.
- Sistemin ana hedefinin **OpenCode modellerinin alt ajan** olması olduğunu belirt.
- Adım 1'de `opencode models` çıktı verdiyse, kullanıcının erişebildiği modellerden kısa ve okunaklı bir liste sun.
- Kullanıcıya iki seçenek sun:
  1. **Tek model:** Tüm alt ajanlar (`researcher`, `architect`, `coder`, `debugger`, `reviewer`) aynı OpenCode modelini kullansın.
  2. **Role göre ayrı modeller:** Her rol için farklı OpenCode `provider/model` atansın.
- Kullanıcının cevabını bekle.

Örnek soru formatı:
> **2/2 — Alt Ajan (OpenCode) Model Seçimi:**
> Alt ajanları (`researcher`, `architect`, `coder`, `debugger`, `reviewer`) **OpenCode** üzerinden çalıştıracağız.
> Alt ajanlar için hangi OpenCode modelini (veya role göre hangi modelleri) seçiyorsun?
> *(Sisteminde tespit edilen OpenCode modelleri: `...`)*

### Adım 4 — Bağlantı, CLI, Auth ve Canlı Çalışma Kontrolü

Kullanıcı hem üst ajanı hem alt ajan(lar)ı seçtikten sonra, **hiçbir şeyi varsaymadan** bağlantıları test et:

1. **Üst Ajan Bağlantı Kontrolü:**
   - Eğer üst ajan Codex CLI / OpenAI tabanlıysa:
     - `codex --version` çalışıyor mu?
     - Oturum/auth aktif mi? (`codex login status` veya `~/.codex/auth.json` varlığı ya da `OPENAI_API_KEY` env değişkeninin dolu olup olmadığı — **değerini asla yazdırma**, yalnızca var/yok kontrolü yap).
   - Eğer kullanıcı zaten aktif bir ChatGPT/Codex veya başka bir üst ajan oturumundan konuşuyorsa, mevcut üst oturum bağlantısının aktif olduğunu not et.

2. **OpenCode (Alt Ajan) Bağlantı Kontrolü:**
   - `which opencode` ile CLI kurulu mu kontrol et.
     - **Kurulu değilse:** Kullanıcıdan onay alarak kur (`curl -fsSL https://opencode.ai/install | bash` veya `npm install -g opencode-ai`).
   - `opencode models` çalıştırarak kullanıcının seçtiği `provider/model` kimliğinin listede yer alıp almadığını doğrula.
     - **Auth / sağlayıcı eksikse:** `~/.local/share/opencode/auth.json` veya ilgili sağlayıcı API anahtarı eksikse, kullanıcıya hangi sağlayıcı için `opencode auth login` yapması gerektiğini net biçimde söyle ve giriş tamamlanınca tekrar doğrula.
   - **Canlı Smoke Test (Zorunlu):** Seçilen her benzersiz OpenCode alt ajan modeli için gerçek bir mini çağrı yap:
     ```bash
     opencode run --model "<SECILEN_PROVIDER/MODEL>" "Sadece OK yaz."
     ```
     - Gerçekten `OK` (veya geçerli bir model yanıtı) dönmeden alt ajan bağlantısını **hazır sayma**.
     - Hata alırsan (rate limit, auth hatası, geçersiz model kimliği vb.) hatayı açıkça bildir, gerekirse kullanıcıdan farklı model seçmesini veya `opencode auth login` çalıştırmasını iste.

### Adım 5 — Kalıcı Yapılandırma, Yardımcı Script ve Kalıcı Hafıza Kaydı

Bağlantılar doğrulandıktan sonra sistemi **her yeni sohbette otomatik çalışacak şekilde** kalıcılaştır:

#### 5.1. Yapılandırma Dosyasını Oluştur: `~/.cemyildiz-orchestrator/config.json`

Kullanıcının seçimleriyle şu JSON dosyasını oluştur:

```json
{
  "system": "CemYildiz Orkestrasyon Sistemi",
  "version": "1.0",
  "source": "https://cemyildiz.net/orkestrasyon.md",
  "orchestrator": {
    "provider": "<SECILEN_UST_SAGLAYICI>",
    "model": "<SECILEN_UST_MODEL>",
    "role": "level-6-orchestrator"
  },
  "subagents": {
    "runner": "opencode",
    "command_template": "opencode run --model {model} {prompt}",
    "default_model": "<SECILEN_ALT_MODEL>",
    "roles": {
      "researcher": "<MODEL_VEYA_DEFAULT>",
      "architect": "<MODEL_VEYA_DEFAULT>",
      "coder": "<MODEL_VEYA_DEFAULT>",
      "debugger": "<MODEL_VEYA_DEFAULT>",
      "reviewer": "<MODEL_VEYA_DEFAULT>"
    }
  },
  "rules": {
    "pure_orchestrator": true,
    "independent_review_gate": true,
    "prefer_git_worktree_for_coding": true,
    "no_ceremonial_delegation": true
  },
  "verified_at": "<YYYY-MM-DD>"
}
```

#### 5.2. Alt Ajan Çalıştırıcı Scriptini Oluştur: `~/.cemyildiz-orchestrator/dispatch.sh`

Üst ajanın OpenCode alt ajanlarını tek tip, temiz ve rol sınırlarıyla çağırabilmesi için şu scripti oluştur ve `chmod +x ~/.cemyildiz-orchestrator/dispatch.sh` yap:

```bash
#!/usr/bin/env bash
set -euo pipefail

ROLE="${1:-coder}"
TASK="${2:-}"
WORKDIR="${3:-$(pwd)}"
CONFIG_FILE="$HOME/.cemyildiz-orchestrator/config.json"

if [ -z "$TASK" ]; then
  echo "Kullanim: dispatch.sh <researcher|architect|coder|debugger|reviewer> \"<gorev>\" [calisma_dizini]" >&2
  exit 1
fi

if [ ! -f "$CONFIG_FILE" ]; then
  echo "Hata: $CONFIG_FILE bulunamadi. Once kurulumu tamamlayin." >&2
  exit 1
fi

MODEL=$(python3 -c "
import json, sys
cfg = json.load(open('$CONFIG_FILE'))
roles = cfg.get('subagents', {}).get('roles', {})
print(roles.get('$ROLE') or cfg.get('subagents', {}).get('default_model', ''))
")

if [ -z "$MODEL" ]; then
  echo "Hata: '$ROLE' rolu icin model tanimli degil." >&2
  exit 1
fi

case "$ROLE" in
  researcher)
    ROLE_PREFIX="ROL: Researcher (Salt Okunur). Kod tabanini/dokumanlari incele, kanita dayali ozet cikar. ASLA proje dosyalarini duzenleme veya baska alt ajan acma."
    ;;
  architect)
    ROLE_PREFIX="ROL: Architect (Salt Okunur Planlayici). Mimari plani, degisecek dosyalari, atomik is paketlerini ve kabul kriterlerini cikar. Kod yazma, baska alt ajan acma."
    ;;
  coder)
    ROLE_PREFIX="ROL: Coder (Uygulayici). Yalnizca verilen dar spesifikasyonu uygula, testleri yaz/calistir. Ilgisiz kullanici degisikliklerine dokunma, baska alt ajan acma. Calistirmadigin test icin gecti deme."
    ;;
  debugger)
    ROLE_PREFIX="ROL: Debugger (Kok Neden Uzmani). Hatanin kok nedenini kanitla bul, en dar guvenli duzeltmeyi uygula ve dogrula. Baska alt ajan acma."
    ;;
  reviewer)
    ROLE_PREFIX="ROL: Independent Reviewer (Sifir-Baglam Denetci, Salt Okunur). Kodu hasmane ve tarafsiz denetle; hata, guvenlik acigi, eksik test ve kapsam disi degisiklik ara. Dosya duzenleme. Son satirda KARAR: ONAYLANDI veya KARAR: REDDEDILDI yaz."
    ;;
  *)
    echo "Hata: Gecersiz rol '$ROLE'. Gecerli roller: researcher, architect, coder, debugger, reviewer" >&2
    exit 1
    ;;
esac

FULL_PROMPT="${ROLE_PREFIX}

GOREV:
${TASK}"

cd "$WORKDIR"
exec opencode run --model "$MODEL" "$FULL_PROMPT"
```

#### 5.3. Kalıcı Hafıza ve Kural Dosyalarına İşle

Ajan, çalıştığı platforma göre mevcut kalıcı kural/hafıza dosyalarını tespit etmeli ve **mevcut kullanıcı kurallarını silmeden** aşağıdaki işaretli bloğu eklemelidir (aynı blok zaten varsa sadece o bloğu güncelle):

Kontrol edilecek kalıcı konumlar (hangisi bu ortamda kullanılıyorsa ona yaz):
- **Codex CLI:** `~/.codex/AGENTS.md`
- **OpenCode:** `~/.config/opencode/AGENTS.md`
- **Claude Code:** `~/.claude/CLAUDE.md`
- **Antigravity / Gemini:** `~/.gemini/AGENTS.md` (veya aktif çalışma alanı `AGENTS.md`)
- **Hermes:** `~/.hermes/memories/` veya aktif companion kural dosyası
- **Yerleşik Ajan Hafızası:** Eğer ajanın kendi `memory` / `persistent rules` aracı varsa oraya da kaydet.

Eklenecek kalıcı blok:

```markdown
<!-- cemyildiz-orkestrasyon:start -->
## CemYildiz Orkestrasyon Sistemi (Kalıcı Çalışma Protokolü)

Bu ortamda **CemYildiz Orkestrasyon Sistemi** aktiftir.
- Yapılandırma dosyası: `~/.cemyildiz-orchestrator/config.json`
- Alt ajan çalıştırıcı: `~/.cemyildiz-orchestrator/dispatch.sh`
- Üst Ajan (Orkestratör): `<SECILEN_UST_MODEL>`
- Alt Ajan Motoru: OpenCode (`<SECILEN_ALT_MODEL_OZETI>`)

### Çalışma Kuralları
1. **Seviye 6 Saf Orkestratör:** Çok adımlı, karmaşık veya kod tabanında kapsamlı değişiklik gerektiren görevlerde üst ajan doğrudan kod yazmaz; planlar, işi atomik görevlere böler ve `~/.cemyildiz-orchestrator/dispatch.sh` (veya `opencode run --model ...`) üzerinden uzman alt ajanlara delege eder.
2. **Törensel Delegasyon Yok:** Tek cümlelik sohbet, basit soru veya 1-2 satırlık küçük işlemlerde gereksiz alt ajan açma; işi doğrudan çöz.
3. **5 Çekirdek Rol:** `researcher` (salt okunur keşif), `architect` (planlama), `coder` (izole uygulama, mümkünse `git worktree`), `debugger` (kök neden), `reviewer` (sıfır-bağlam bağımsız denetim).
4. **Bağımsız Kabul Kapısı:** Kodlama veya kritik değişiklik bittiğinde, işi yapan ajan kendi çıktısını onaylamaz; taze bir `reviewer` çağrısı ile `ONAYLANDI / REDDEDİLDİ` denetiminden geçirilir.
5. **Kanıt ve Güvenlik:** Çalıştırılmamış test için "geçti" deme. Gizli anahtar/token yazdırma. Kota/429 hatasında paralelliği azalt ama doğrulama kapısını düşürme.
6. **Her Yeni Sohbet:** Anlamlı bir görev geldiğinde `~/.cemyildiz-orchestrator/config.json` dosyasını esas al ve bu protokolü otomatik uygula.
<!-- cemyildiz-orkestrasyon:end -->
```

---

## 2. Günlük Kullanım Rehberi (4 Aşamalı Orkestrasyon Döngüsü)

Kurulum bittikten sonra her anlamlı görevde üst ajan şu döngüyü işletir:

### Faz 1 — Keşif ve Mimari Planlama
- Mevcut kodu veya dış kaynakları anlamak için `researcher` çağır.
- Çok dosyalı / karmaşık işlerde `architect` ile atomik görev paketleri, dosya sahipliği ve kabul kriterleri çıkar.

```bash
~/.cemyildiz-orchestrator/dispatch.sh researcher "src/ altindaki auth akisini haritalandir ve ilgili dosyalari listele."
~/.cemyildiz-orchestrator/dispatch.sh architect "X ozelligi icin atomik gorev plani, degisecek dosyalar ve test kriterlerini cikar."
```

### Faz 2 — İzole Uygulama (`coder`)
- Her `coder` alt ajanına **dar sahiplik alanı**, **açık beklenti** ve **doğrulama komutu** ver.
- Bağımsız modüller paralel çalıştırılabilir; çakışmayı önlemek için büyük işlerde `git worktree` kullan:

```bash
~/.cemyildiz-orchestrator/dispatch.sh coder "Yalnizca src/auth/token.ts dosyasinda refresh token suresini duzelt ve npm test calistirip sonucu raporla."
```

### Faz 3 — Bağımsız Kabul Kapısı (`reviewer`)
- `coder` bittikten sonra çıktıyı doğrudan kabul etme.
- Sıfır bağlamla `reviewer` çağır ve diff + test sonucunu denetlet:

```bash
~/.cemyildiz-orchestrator/dispatch.sh reviewer "git diff incele: kapsam disi degisiklik, hata, guvenlik riski ve eksik test kontrolu yap."
```
- Karar **`REDDEDİLDİ`** ise bulguları `coder`'a geri gönder ve düzeltildikten sonra tekrar denetlet.
- Karar **`ONAYLANDI`** ise Faz 4'e geç.

### Faz 4 — Bütünleştirme ve Kısa Ekip Raporu
- Üst ajan son `git status`, `git diff` ve test kanıtlarını doğrular.
- Kullanıcıya kısa, net bir kapanış raporu verir:
  - Hangi rollerin ne yaptığı (ör. `researcher`, `coder`, `reviewer`),
  - Hangi doğrulamaların geçtiği,
  - Varsa kalan riskler veya sonraki adım.

---

## 3. Alt Ajan Prompt Şablonu (Üst Ajan İçin)

Üst ajan, her delegasyonda alt ajana şu 4 bilgiyi net verir:
1. **Kapsam / Sahiplik:** Hangi dosya veya klasörlere bakacağı / dokunabileceği.
2. **Hedef:** Somut olarak ne üretmesi gerektiği.
3. **Kısıtlar:** İlgisiz değişiklikleri geri almama, yeni alt ajan açmama, uydurma sonuç yazmama.
4. **Doğrulama Ölçütü:** Hangi test/komut veya kanıtla işi bitmiş sayacağı.

---

## 4. Kurulum Tamamlandığında Kullanıcıya Verilecek Özet

Kurulum bittiğinde ajan kullanıcıya şu net kontrol listesini sunar:
- **Sistem Adı:** CemYildiz Orkestrasyon Sistemi
- **Üst Ajan:** `<seçilen model>` (Durum: doğrulandı)
- **Alt Ajanlar (OpenCode):** `<seçilen model(ler)>` (Smoke test: `OK`)
- **Oluşturulan Dosyalar:** `~/.cemyildiz-orchestrator/config.json`, `~/.cemyildiz-orchestrator/dispatch.sh`
- **Kalıcı Hafıza:** Güncellenen `AGENTS.md` / `CLAUDE.md` / hafıza yolları
- **Kullanıma Hazır:** Bundan sonraki her yeni sohbette karmaşık görevler otomatik olarak bu orkestrasyon sistemiyle yönetilecektir.
