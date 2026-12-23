const POLL_INTERVAL_MS = 3000;

const els = {
  deviceBadge: document.getElementById("deviceBadge"),
  syncStatus: document.getElementById("syncStatus"),
  statusBanner: document.getElementById("statusBanner"),
  statusText: document.getElementById("statusText"),
  codeValue: document.getElementById("codeValue"),
  outValue: document.getElementById("outValue"),
  buzzerValue: document.getElementById("buzzerValue"),
  lastUpdate: document.getElementById("lastUpdate"),
  alertCount: document.getElementById("alertCount"),
  totalAlertS: document.getElementById("totalAlertS"),
  prevDurationS: document.getElementById("prevDurationS"),
  eventNumber: document.getElementById("eventNumber"),
  eventsBody: document.getElementById("eventsBody"),
  refreshBtn: document.getElementById("refreshBtn")
};

function renderLatest(latest) {
  if (!latest) return;
  const ev = window.EventParser.normalizeEvent(latest);
  const isDanger = ev.status === "BAHAYA";

  els.deviceBadge.textContent = ev.device;
  els.statusBanner.className = `status-banner ${isDanger ? "danger" : "safe"}`;
  els.statusText.textContent = ev.status;
  els.codeValue.textContent = String(ev.code);
  els.outValue.textContent = String(ev.out);
  els.buzzerValue.textContent = ev.buzzer;
  els.lastUpdate.textContent = window.EventParser.formatTime(ev.received_at);

  els.alertCount.textContent = String(ev.alert_count);
  els.totalAlertS.textContent = `${ev.total_alert_s.toFixed(2)} s`;
  els.prevDurationS.textContent = `${ev.prev_duration_s.toFixed(2)} s`;
  els.eventNumber.textContent = String(ev.event);
}

function renderTable(events = []) {
  if (!events.length) {
    els.eventsBody.innerHTML = `<tr><td colspan="6" class="empty">Belum ada event</td></tr>`;
    return;
  }

  els.eventsBody.innerHTML = events
    .map((raw) => {
      const ev = window.EventParser.normalizeEvent(raw);
      const cls = ev.status === "BAHAYA" ? "danger" : "safe";
      return `
        <tr>
          <td>#${ev.event}</td>
          <td>${ev.type}</td>
          <td><span class="pill ${cls}">${ev.status}</span></td>
          <td>${ev.prev_duration_s.toFixed(2)} s</td>
          <td>${ev.buzzer}</td>
          <td>${window.EventParser.formatTime(ev.received_at)}</td>
        </tr>
      `;
    })
    .join("");
}

async function fetchDashboard() {
  try {
    const res = await fetch("/api/events?limit=30", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    renderLatest(data.latest);
    renderTable(data.events || []);
    els.syncStatus.textContent = `Live • ${window.EventParser.formatTime(new Date().toISOString())}`;
  } catch (err) {
    els.syncStatus.textContent = `Gagal sync (${err.message})`;
  }
}

els.refreshBtn.addEventListener("click", fetchDashboard);
fetchDashboard();
setInterval(fetchDashboard, POLL_INTERVAL_MS);
