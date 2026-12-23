const MAX_EVENTS = 100;

const globalStore = globalThis.__FIRE_ALARM_STORE__ || {
  events: [
    {
      device: "nodemcu_v3_com5",
      event: 0,
      type: "INITIAL",
      code: 1,
      status: "AMAN",
      out: 1,
      prev_duration_s: 0,
      alert_count: 0,
      total_alert_s: 0,
      buzzer: "MATI",
      uptime_ms: 0,
      received_at: new Date().toISOString()
    }
  ],
  latest: null
};

if (!globalStore.latest) {
  globalStore.latest = globalStore.events[0];
}
globalThis.__FIRE_ALARM_STORE__ = globalStore;

function normalizePayload(body = {}) {
  const code = Number(body.code ?? body.out ?? 1) === 0 ? 0 : 1;
  const status = body.status === "BAHAYA" || code === 0 ? "BAHAYA" : "AMAN";

  return {
    device: String(body.device || "nodemcu_v3_com5").slice(0, 64),
    event: Number.isFinite(Number(body.event)) ? Number(body.event) : globalStore.events.length,
    type: String(body.type || "CHANGE").toUpperCase(),
    code,
    status,
    out: Number.isFinite(Number(body.out)) ? Number(body.out) : code,
    prev_duration_s: Number(body.prev_duration_s ?? 0) || 0,
    alert_count: Number(body.alert_count ?? 0) || 0,
    total_alert_s: Number(body.total_alert_s ?? 0) || 0,
    buzzer: String(body.buzzer || (status === "BAHAYA" ? "AKTIF (BIP)" : "MATI")),
    uptime_ms: Number(body.uptime_ms ?? 0) || 0,
    received_at: new Date().toISOString()
  };
}

export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-api-key");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method === "GET") {
    const limit = Math.min(Math.max(Number(req.query?.limit) || 30, 1), MAX_EVENTS);
    return res.status(200).json({
      ok: true,
      latest: globalStore.latest,
      events: globalStore.events.slice(0, limit)
    });
  }

  if (req.method === "POST") {
    const requiredKey = process.env.DEVICE_API_KEY;
    if (requiredKey) {
      const sentKey = req.headers["x-api-key"];
      if (sentKey !== requiredKey) {
        return res.status(401).json({ ok: false, error: "Unauthorized" });
      }
    }

    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const record = normalizePayload(body);

    globalStore.latest = record;
    globalStore.events.unshift(record);
    if (globalStore.events.length > MAX_EVENTS) {
      globalStore.events.length = MAX_EVENTS;
    }

    return res.status(201).json({
      ok: true,
      data: record
    });
  }

  return res.status(405).json({ ok: false, error: "Method not allowed" });
}
