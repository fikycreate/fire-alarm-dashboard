window.EventParser = {
  normalizeEvent(raw = {}) {
    const code = Number(raw.code ?? raw.out ?? 1) === 0 ? 0 : 1;
    const status = raw.status === "BAHAYA" || code === 0 ? "BAHAYA" : "AMAN";

    return {
      device: String(raw.device || "unknown_device"),
      event: Number(raw.event ?? 0) || 0,
      type: String(raw.type || "CHANGE"),
      code,
      status,
      out: Number(raw.out ?? code),
      prev_duration_s: Number(raw.prev_duration_s ?? 0) || 0,
      alert_count: Number(raw.alert_count ?? 0) || 0,
      total_alert_s: Number(raw.total_alert_s ?? 0) || 0,
      buzzer: String(raw.buzzer || (status === "BAHAYA" ? "AKTIF (BIP)" : "MATI")),
      received_at: raw.received_at || new Date().toISOString()
    };
  },

  formatTime(isoStr) {
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleTimeString("id-ID", { hour12: false });
  }
};
