/**
 * Lumina Sağlık Paneli - Genel Bakış (Dashboard) Görünümü
 */
window.LuminaViews = window.LuminaViews || {};

window.LuminaViews.overview = (function () {
  let selectedClinic = 'Tüm Klinikler';
  let activityMode = 'bar'; // 'bar' | 'line' | 'new'
  let vitalPair = 'bp_hr';  // 'bp_hr' | 'spo2_glucose'

  function render(container) {
    const state = LuminaStore.getState();
    const esc = LuminaUI.esc;

    const todayAppts = state.appointments.filter(function (a) {
      const clinicMatch = selectedClinic === 'Tüm Klinikler' || a.clinic === selectedClinic;
      return a.date === state.selectedDate && clinicMatch;
    });

    const completedCount = todayAppts.filter(function (a) { return a.status === 'Tamamlandı'; }).length;
    const confirmedOrPending = todayAppts.filter(function (a) { return a.status === 'Onaylandı' || a.status === 'Beklemede'; }).length;
    const cancelledCount = todayAppts.filter(function (a) { return a.status === 'İptal'; }).length;
    const totalToday = todayAppts.length || 1;

    const filteredPatients = state.patients.filter(function (p) {
      return selectedClinic === 'Tüm Klinikler' || p.clinic === selectedClinic;
    });
    const newPatientsCount = selectedClinic === 'Tüm Klinikler' ? 24 : Math.max(3, filteredPatients.length * 3);
    const activePatientsCount = selectedClinic === 'Tüm Klinikler' ? 179 + state.patients.length : filteredPatients.length * 28;
    const inpatientCount = filteredPatients.filter(function (p) { return p.status === 'Yatan Hasta'; }).length;

    const upcomingList = state.appointments
      .filter(function (a) {
        return (selectedClinic === 'Tüm Klinikler' || a.clinic === selectedClinic) && a.status !== 'İptal';
      })
      .sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); })
      .slice(0, 4);

    const recentReports = state.reports.slice(0, 4);

    container.innerHTML =
      '<div class="page-header">' +
      '  <div>' +
      '    <h2 class="page-heading">Klinik Gösterge Paneli</h2>' +
      '    <p class="page-subtitle">Günlük hasta akışı, vital eğilimler ve poliklinik operasyon özeti</p>' +
      '  </div>' +
      '  <div class="header-controls">' +
      '    <select id="ov-clinic-filter" class="select-pill" aria-label="Klinik Filtresi">' +
             state.clinics.map(function (c) {
               return '<option value="' + esc(c) + '"' + (c === selectedClinic ? ' selected' : '') + '>' + esc(c) + '</option>';
             }).join('') +
      '    </select>' +
      '    <button type="button" class="btn btn-secondary btn-sm" id="ov-new-patient">' + LuminaIcons.get('plus', 15) + ' Yeni Hasta</button>' +
      '    <button type="button" class="btn btn-primary btn-sm" id="ov-new-appt">' + LuminaIcons.get('calendar', 15) + ' Randevu Oluştur</button>' +
      '  </div>' +
      '</div>' +

      /* Row 1: Two Analytics Charts */
      '<div class="charts-grid">' +
      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div>' +
      '        <h3 class="card-title">Hasta Aktivitesi</h3>' +
      '        <p class="card-subtitle">Haftalık poliklinik ziyaret dağılımı (' + esc(selectedClinic) + ')</p>' +
      '      </div>' +
      '      <select id="ov-activity-mode" class="select-pill select-compact" aria-label="Grafik Tipi">' +
      '        <option value="bar"' + (activityMode === 'bar' ? ' selected' : '') + '>Çubuk Grafik</option>' +
      '        <option value="line"' + (activityMode === 'line' ? ' selected' : '') + '>Çizgi Grafik</option>' +
      '        <option value="new"' + (activityMode === 'new' ? ' selected' : '') + '>Yeni Hastalar</option>' +
      '      </select>' +
      '    </div>' +
      '    <div id="ov-activity-chart" class="chart-stage"></div>' +
      '  </section>' +

      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div>' +
      '        <h3 class="card-title">Hasta Vital Eğilimleri</h3>' +
      '        <p class="card-subtitle" id="ov-vital-sub">' +
                 (vitalPair === 'bp_hr'
                   ? '<span style="display:inline-flex;align-items:center;gap:10px;flex-wrap:wrap"><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#3b82f6;margin-right:4px"></i>Tansiyon (mmHg)</span><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#14b8a6;margin-right:4px"></i>Nabız (bpm)</span></span>'
                   : '<span style="display:inline-flex;align-items:center;gap:10px;flex-wrap:wrap"><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#3b82f6;margin-right:4px"></i>Kan Şekeri (mg/dL)</span><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#14b8a6;margin-right:4px"></i>SpO2 (%)</span></span>') +
      '        </p>' +
      '      </div>' +
      '      <select id="ov-vital-pair" class="select-pill select-compact" aria-label="Vital Metrikleri">' +
      '        <option value="bp_hr"' + (vitalPair === 'bp_hr' ? ' selected' : '') + '>Tansiyon &amp; Nabız</option>' +
      '        <option value="spo2_glucose"' + (vitalPair === 'spo2_glucose' ? ' selected' : '') + '>SpO2 &amp; Kan Şekeri</option>' +
      '      </select>' +
      '    </div>' +
      '    <div id="ov-vital-chart" class="chart-stage"></div>' +
      '  </section>' +
      '</div>' +

      /* Row 2: Quick Stats */
      '<div class="section-label-row">' +
      '  <h3 class="section-label">Hızlı İstatistikler</h3>' +
      '  <span class="text-xs text-muted">Canlı poliklinik verileriyle senkronize</span>' +
      '</div>' +
      '<div class="quick-stats-grid">' +
      '  <div class="card stat-card">' +
      '    <div class="stat-top">' +
      '      <span class="stat-label">Yeni Hastalar</span>' +
      '      <button type="button" class="btn btn-ghost btn-xs" id="ov-go-patients" title="Hasta Listesine Git">' + LuminaIcons.get('dots', 16) + '</button>' +
      '    </div>' +
      '    <div class="stat-value">' + newPatientsCount + '</div>' +
      '    <div class="stat-trend up">+12% geçen haftaya göre</div>' +
      '  </div>' +

      '  <div class="card stat-card">' +
      '    <div class="stat-top">' +
      '      <span class="stat-label">Aktif Hastalar</span>' +
      '      <span class="badge badge-info">' + inpatientCount + ' Yatan</span>' +
      '    </div>' +
      '    <div class="stat-value">' + activePatientsCount + '</div>' +
      '    <div class="stat-trend neutral">' + filteredPatients.length + ' kayıtlı dosya takipte</div>' +
      '  </div>' +

      '  <div class="card stat-card">' +
      '    <div class="stat-top">' +
      '      <span class="stat-label">Bugünkü Randevular</span>' +
      '      <button type="button" class="popover-link" id="ov-go-appts">Programı Yönet →</button>' +
      '    </div>' +
      '    <div class="appointments-stat-body">' +
      '      <div class="stat-value">' + todayAppts.length + '</div>' +
      '      <div class="appt-breakdown">' +
      '        <div class="appt-breakdown-item"><span class="badge-dot dot-teal" style="width:8px;height:8px;border-radius:50%"></span>' + completedCount + ' Tamamlandı</div>' +
      '        <div class="appt-breakdown-item"><span class="badge-dot dot-amber" style="width:8px;height:8px;border-radius:50%"></span>' + confirmedOrPending + ' Aktif / Bekleyen</div>' +
      '        <div class="appt-breakdown-item"><span class="badge-dot dot-rose" style="width:8px;height:8px;border-radius:50%"></span>' + cancelledCount + ' İptal</div>' +
      '      </div>' +
      '      <div class="appt-progress-wrap">' +
      '        <div class="appt-progress-track">' +
      '          <div class="appt-progress-seg" style="width:' + Math.round((completedCount / totalToday) * 100) + '%; background:#20c9b0"></div>' +
      '          <div class="appt-progress-seg" style="width:' + Math.round((confirmedOrPending / totalToday) * 100) + '%; background:#3b82f6"></div>' +
      '          <div class="appt-progress-seg" style="width:' + Math.round((cancelledCount / totalToday) * 100) + '%; background:#f43f5e"></div>' +
      '        </div>' +
      '        <div class="appt-progress-caption">Tamamlanma oranı %' + Math.round((completedCount / totalToday) * 100) + '</div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</div>' +

      /* Row 3: Upcoming Appointments & Recent Medical Reports */
      '<div class="overview-bottom-grid">' +
      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div>' +
      '        <h3 class="card-title">Yaklaşan Randevular</h3>' +
      '        <p class="card-subtitle">Bugün ve sıradaki muayeneler</p>' +
      '      </div>' +
      '      <button type="button" class="btn btn-soft btn-xs" id="ov-see-all-appts">Tümünü Gör</button>' +
      '    </div>' +
      '    <div class="appointments-list">' +
             (upcomingList.length ? upcomingList.map(function (a) {
               const p = LuminaStore.findPatient(a.patientId);
               return (
                 '<div class="appointment-row">' +
                 '  <div class="appt-time">' + esc(a.time) + '</div>' +
                 '  <div class="patient-cell" style="cursor:pointer" data-open-patient="' + esc(p.id) + '">' +
                      LuminaUI.avatarHtml(p.name, p.avatarHue, 'avatar-sm') +
                 '    <div style="min-width:0">' +
                 '      <div class="patient-cell-name">' + esc(p.name) + '</div>' +
                 '      <div class="patient-cell-sub">' + esc(a.clinic) + ' • ' + esc(a.mode) + '</div>' +
                 '    </div>' +
                 '  </div>' +
                 '  <div class="text-sm text-muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(a.type) + '</div>' +
                 '  <div class="flex-center">' +
                 '    <button type="button" class="btn btn-ghost btn-xs" data-toggle-appt="' + esc(a.id) + '" title="Durumu Güncelle">' +
                        LuminaUI.statusBadge(a.status) +
                 '    </button>' +
                 '  </div>' +
                 '</div>'
               );
             }).join('') : '<div class="empty-state">Bu klinikte yaklaşan randevu bulunmuyor.</div>') +
      '    </div>' +
      '  </section>' +

      '  <section class="card">' +
      '    <div class="card-header">' +
      '      <div>' +
      '        <h3 class="card-title">Son Tıbbi Raporlar</h3>' +
      '        <p class="card-subtitle">Laboratuvar, kardiyoloji ve radyoloji sonuçları</p>' +
      '      </div>' +
      '      <button type="button" class="btn btn-soft btn-xs" id="ov-see-all-reports">Raporlar</button>' +
      '    </div>' +
      '    <div class="table-wrap">' +
      '      <table class="data-table overview-reports-table">' +
      '        <thead>' +
      '          <tr><th>Hasta Adı</th><th>Tetkik Türü</th><th>Tarih</th><th style="text-align:right">İşlem</th></tr>' +
      '        </thead>' +
      '        <tbody>' +
                 recentReports.map(function (r) {
                   const p = LuminaStore.findPatient(r.patientId);
                   return (
                     '<tr>' +
                     '  <td>' +
                     '    <div class="patient-cell" style="cursor:pointer" data-open-patient="' + esc(p.id) + '">' +
                            LuminaUI.avatarHtml(p.name, p.avatarHue, 'avatar-sm') +
                     '      <span class="patient-cell-name">' + esc(p.name) + '</span>' +
                     '    </div>' +
                     '  </td>' +
                     '  <td><span class="fw-600">' + esc(r.type) + '</span>' + (r.status === 'Kritik İnceleme' ? ' <span class="badge badge-danger" style="padding:1px 6px;font-size:0.65rem;vertical-align:middle">Kritik</span>' : '') + '</td>' +
                     '  <td class="text-muted">' + esc(r.date) + '</td>' +
                     '  <td style="text-align:right"><button type="button" class="btn btn-soft btn-xs" data-view-report="' + esc(r.id) + '">Görüntüle</button></td>' +
                     '</tr>'
                   );
                 }).join('') +
      '        </tbody>' +
      '      </table>' +
      '    </div>' +
      '  </section>' +
      '</div>';

    // Render SVG Charts
    const activityRows = state.analytics.weeklyActivity[selectedClinic] || state.analytics.weeklyActivity['Tüm Klinikler'];
    LuminaCharts.renderActivityChart(document.getElementById('ov-activity-chart'), activityRows, activityMode);
    LuminaCharts.renderVitalAreaChart(document.getElementById('ov-vital-chart'), state.analytics.vitalTrends, vitalPair);

    // Event bindings
    document.getElementById('ov-clinic-filter').addEventListener('change', function (e) {
      selectedClinic = e.target.value;
      render(container);
    });
    document.getElementById('ov-activity-mode').addEventListener('change', function (e) {
      activityMode = e.target.value;
      LuminaCharts.renderActivityChart(document.getElementById('ov-activity-chart'), activityRows, activityMode);
    });
    document.getElementById('ov-vital-pair').addEventListener('change', function (e) {
      vitalPair = e.target.value;
      const sub = document.getElementById('ov-vital-sub');
      if (sub) {
        sub.innerHTML = vitalPair === 'bp_hr'
          ? '<span style="display:inline-flex;align-items:center;gap:10px;flex-wrap:wrap"><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#3b82f6;margin-right:4px"></i>Tansiyon (mmHg)</span><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#14b8a6;margin-right:4px"></i>Nabız (bpm)</span></span>'
          : '<span style="display:inline-flex;align-items:center;gap:10px;flex-wrap:wrap"><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#3b82f6;margin-right:4px"></i>Kan Şekeri (mg/dL)</span><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#14b8a6;margin-right:4px"></i>SpO2 (%)</span></span>';
      }
      LuminaCharts.renderVitalAreaChart(document.getElementById('ov-vital-chart'), state.analytics.vitalTrends, vitalPair);
    });

    document.getElementById('ov-new-patient').addEventListener('click', function () {
      window.LuminaViews.patients.openNewPatientModal();
    });
    document.getElementById('ov-new-appt').addEventListener('click', function () {
      window.LuminaViews.appointments.openNewAppointmentModal();
    });
    document.getElementById('ov-go-patients').addEventListener('click', function () {
      window.LuminaApp.navigate('patients');
    });
    document.getElementById('ov-go-appts').addEventListener('click', function () {
      window.LuminaApp.navigate('appointments');
    });
    document.getElementById('ov-see-all-appts').addEventListener('click', function () {
      window.LuminaApp.navigate('appointments');
    });
    document.getElementById('ov-see-all-reports').addEventListener('click', function () {
      window.LuminaApp.navigate('reports');
    });

    container.querySelectorAll('[data-open-patient]').forEach(function (el) {
      el.addEventListener('click', function () {
        window.LuminaViews.patients.openPatientDrawer(el.getAttribute('data-open-patient'));
      });
    });

    container.querySelectorAll('[data-view-report]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.LuminaViews.reports.openReportModal(btn.getAttribute('data-view-report'));
      });
    });

    container.querySelectorAll('[data-toggle-appt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-toggle-appt');
        const appt = state.appointments.find(function (x) { return x.id === id; });
        if (!appt) return;
        const cycle = { 'Beklemede': 'Onaylandı', 'Onaylandı': 'Tamamlandı', 'Tamamlandı': 'Onaylandı' };
        appt.status = cycle[appt.status] || 'Onaylandı';
        LuminaStore.save();
        LuminaUI.toast('Randevu durumu "' + appt.status + '" olarak güncellendi.', 'success');
        render(container);
      });
    });
  }

  return { render: render };
})();
