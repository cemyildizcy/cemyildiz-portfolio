# `erasmus-api` — VPS SQLite Senkron & PIN API (`cemyildiz.net/erasmus`)

Sıfır harici bağımlılıklı Python 3.12 stdlib (`http.server` + `sqlite3` WAL + `hashlib.scrypt` + SHA-256 oturum token'ları) servisi. Yalnızca `127.0.0.1:3210` üzerinde dinler ve dışarıya yalnızca Caddy TLS + Vercel Next.js proxy (`X-Proxy-Secret`) arkasından açılır.

## 1. VPS'te Tek Komutla Kurulum (`systemd` + `Caddy`)

VPS'e `server.py` dosyasını `/opt/erasmus-api/server.py` altına kopyaladıktan sonra aşağıdaki tek bloğu çalıştır:

```bash
sudo mkdir -p /opt/erasmus-api /var/lib/erasmus-api && sudo chmod 750 /var/lib/erasmus-api && SECRET=$(openssl rand -hex 32) && echo "ERASMUS_PROXY_SECRET=${SECRET}" | sudo tee /etc/erasmus-api.env >/dev/null && sudo chmod 600 /etc/erasmus-api.env && sudo tee /etc/systemd/system/erasmus-api.service >/dev/null <<'EOF'
[Unit]
Description=Erasmus 42-Day Sprint Sync API (SQLite WAL)
After=network.target

[Service]
Type=simple
EnvironmentFile=/etc/erasmus-api.env
Environment=ERASMUS_HOST=127.0.0.1
Environment=ERASMUS_PORT=3210
Environment=ERASMUS_DB_PATH=/var/lib/erasmus-api/erasmus.db
ExecStart=/usr/bin/python3 /opt/erasmus-api/server.py
Restart=always
RestartSec=3
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ReadWritePaths=/var/lib/erasmus-api

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload && sudo systemctl enable --now erasmus-api && curl -fsS http://127.0.0.1:3210/api/health && echo "" && echo "Vercel'e eklenecek ERASMUS_PROXY_SECRET=${SECRET}"
```

## 2. Caddy Reverse Proxy Bloğu (`/etc/caddy/Caddyfile`)

```caddyfile
erasmus-api.cemyildiz.net {
    reverse_proxy 127.0.0.1:3210
}
```

Caddy'yi yeniden yükle:

```bash
sudo systemctl reload caddy
curl -fsS https://erasmus-api.cemyildiz.net/api/health
```

## 3. Vercel Ortam Değişkenleri

Vercel Project Settings → Environment Variables bölümüne aşağıdaki iki değişkeni ekle:

| Değişken | Değer |
|---|---|
| `ERASMUS_API_URL` | `https://erasmus-api.cemyildiz.net` |
| `ERASMUS_PROXY_SECRET` | Kurulum çıktısındaki 64 karakterlik hex secret |

> **Not:** Bu iki değişken tanımlı değilse Next.js proxy (`/api/erasmus/*`) temiz `503 { "error": "sync_not_configured", "mode": "local" }` döner ve frontend otomatik olarak cihaz içi `localStorage` modunda kesintisiz çalışır.

## 4. API Kontratı (Next.js Proxy `/api/erasmus/*` → VPS `/api/*`)

| Next.js Proxy Rotası | Metod | Yetki | Açıklama |
|---|---|---|---|
| `/api/erasmus/health` | `GET` | Açık | SQLite WAL sağlık kontrolü |
| `/api/erasmus/auth/status` | `GET` | Proxy Secret | `{ initialized, authenticated, lockedUntil }` |
| `/api/erasmus/auth/setup` | `POST` | Proxy Secret | `{ pin: "1234" }` → 4 haneli PIN kurar, `erasmus_session` HttpOnly cookie yazar (`token` JSON'dan silinir) |
| `/api/erasmus/auth/login` | `POST` | Proxy Secret | `{ pin: "1234" }` → `erasmus_session` cookie yazar (5 hatalı denemede 15 dk `429` kilit) |
| `/api/erasmus/auth/logout` | `POST` | Proxy Secret | Oturumu kapatır ve `erasmus_session` cookie'sini temizler |
| `/api/erasmus/state` | `GET` | Oturum | `{ revision, updatedAt, state }` |
| `/api/erasmus/state` | `PUT` | Oturum | `{ state, expectedRevision? }` → `{ ok, revision, updatedAt, state }` (`409` revizyon çakışması) |
| `/api/erasmus/export` | `GET` | Oturum | Tam JSON yedeği (`{ version, service, exportedAt, revision, updatedAt, state }`) |
| `/api/erasmus/import` | `POST` | Oturum | `{ state, mode?: "replace" \| "merge" }` → veriyi geri yükler |

## 5. Yerel Test

```bash
python -m unittest discover -s ops/erasmus-api -v
```
