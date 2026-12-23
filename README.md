# Fire Alarm Event Dashboard (ESP8266 / ESP32 + Vercel)

Dashboard monitoring event deteksi bahaya/kebakaran berbasis FC-51 IR sensor dan active buzzer dengan logika **event-based** (tidak spam tiap loop).

## Struktur
- `public/` — Frontend statis dashboard
- `api/` — Vercel Serverless Functions (`/api/health`, `/api/events`)
- `firmware/` — Kode Arduino IDE untuk NodeMCU V3 (ESP8266) dan ESP32 DevKit V1
- `config/` — Contoh konfigurasi perangkat

## Environment Variables (Vercel)
- `DEVICE_API_KEY` (opsional): jika diisi, `POST /api/events` wajib menyertakan header `x-api-key`.
