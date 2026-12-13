/**
 * Lumina Sağlık Paneli - Hastalar & Elektronik Sağlık Kaydı (EHR) Modülü
 */
window.LuminaViews = window.LuminaViews || {};

window.LuminaViews.patients = (function () {
  let searchTerm = '';
  let filterStatus = 'Tümü';
  let filterClinic = 'Tüm Klinikler';
  let viewMode = 'cards'; // 'cards' | 'table'

  function calcBmi(hCm, wKg) {
    if (!hCm || !wKg) return '—';
    const m = hCm / 100;
    return (wKg / (m * m)).toFixed(1);
  }

  function render(container) {
    const state = LuminaStore.getState();
    const esc = LuminaUI.esc;

    const filtered = state.patients.filter(function (p) {
      const q = searchTerm.trim().toLowerCase();
      const matchQ = !q ||
        p.name.toLowerCase().includes(q) ||
        p.fileNo.toLowerCase().includes(q) ||
        p.tcNo.includes(q) ||
        p.chronic.join(' ').toLowerCase().includes(q);
      const matchStatus = filterStatus === 'Tümü' || p.status === filterStatus;
      const matchClinic = filterClinic === 'Tüm Klinikler' || p.clinic === filterClinic;
      return matchQ && matchStatus && matchClinic;
    });

    const criticalCount = state.patients.filter(function (p) { return p.status === 'Kritik Takip'; }).length;
    const inpatientCount = state.patients.filter(function (p) { return p.status === 'Yatan Hasta'; }).length;
    const allergyCount = state.patients.filter(function (p) { return p.allergies && p.allergies.length > 0; }).length;

    container.innerHTML =
      '<div class="page-header">' +
      '  <div>' +
      '    <h2 class="page-heading">Hasta Dosyaları (EHR)</h2>' +
      '    <p class="page-subtitle">Vital bulgular, kronik tanılar, alerji uyarıları ve dijital klinik geçmiş</p>' +
      '  </div>' +
      '  <div class="header-controls">' +
      '    <button type="button" class="btn btn-secondary btn-sm" id="pat-export-csv">' + LuminaIcons.get('download', 15) + ' CSV Dışa Aktar</button>' +
      '    <button type="button" class="btn btn-primary btn-sm" id="pat-add-btn">' + LuminaIcons.get('plus', 15) + ' Yeni Hasta Kaydı</button>' +
      '  </div>' +
      '</div>' +

      '<div class="kpi-strip">' +
      '  <div class="kpi-mini">' +
      '    <div><div class="kpi-mini-label">Kayıtlı Hasta</div><div class="kpi-mini-value">' + state.patients.length + '</div><div class="kpi-mini-sub">Aktif elektronik dosya</div></div>' +
      '    <div class="kpi-icon-box blue">' + LuminaIcons.get('patients', 20) + '</div>' +
      '  </div>' +
      '  <div class="kpi-mini">' +
      '    <div><div class="kpi-mini-label">Kritik Takip</div><div class="kpi-mini-value">' + criticalCount + '</div><div class="kpi-mini-sub">Yakın vital izlem</div></div>' +
      '    <div class="kpi-icon-box rose">' + LuminaIcons.get('heartPulse', 20) + '</div>' +
      '  </div>' +
      '  <div class="kpi-mini">' +
      '    <div><div class="kpi-mini-label">Yatan Hasta</div><div class="kpi-mini-value">' + inpatientCount + '</div><div class="kpi-mini-sub">Klinik servis takibi</div></div>' +
      '    <div class="kpi-icon-box teal">' + LuminaIcons.get('stethoscope', 20) + '</div>' +
      '  </div>' +
      '  <div class="kpi-mini">' +
      '    <div><div class="kpi-mini-label">Alerji Kayıtlı</div><div class="kpi-mini-value">' + allergyCount + '</div><div class="kpi-mini-sub">e-Reçete korumalı</div></div>' +
      '    <div class="kpi-icon-box amber">' + LuminaIcons.get('shield', 20) + '</div>' +
      '  </div>' +
      '</div>' +

      '<div class="filter-toolbar">' +
      '  <div class="filter-tabs">' +
           ['Tümü', 'Aktif Takip', 'Kritik Takip', 'Yatan Hasta', 'Tamamlandı'].map(function (st) {
             return '<button type="button" class="filter-tab' + (filterStatus === st ? ' active' : '') + '" data-pat-status="' + esc(st) + '">' + esc(st) + '</button>';
           }).join('') +
      '  </div>' +
      '  <div class="filter-right">' +
      '    <input id="pat-search-input" type="search" class="input-control" placeholder="Ad, T.C. veya dosya no..." value="' + esc(searchTerm) + '" style="width:210px" />' +
      '    <select id="pat-clinic-select" class="select-pill">' +
             state.clinics.map(function (c) {
               return '<option value="' + esc(c) + '"' + (filterClinic === c ? ' selected' : '') + '>' + esc(c) + '</option>';
             }).join('') +
      '    </select>' +
      '    <button type="button" class="btn btn-secondary btn-sm" id="pat-view-cards" title="Kart Görünümü"' + (viewMode === 'cards' ? ' style="border-color:var(--primary);color:var(--primary)"' : '') + '>' + LuminaIcons.get('grid', 15) + '</button>' +
      '    <button type="button" class="btn btn-secondary btn-sm" id="pat-view-table" title="Tablo Görünümü"' + (viewMode === 'table' ? ' style="border-color:var(--primary);color:var(--primary)"' : '') + '>' + LuminaIcons.get('list', 15) + '</button>' +
      '  </div>' +
      '</div>' +

      '<div id="pat-list-stage"></div>';

    renderListStage(filtered);

    document.getElementById('pat-add-btn').addEventListener('click', openNewPatientModal);
    document.getElementById('pat-export-csv').addEventListener('click', function () {
      const lines = ['Dosya No,Ad Soyad,Yaş,Cinsiyet,Kan Grubu,Klinik,Durum,Telefon'];
      filtered.forEach(function (p) {
        lines.push([p.fileNo, p.name, p.age, p.gender, p.bloodType, p.clinic, p.status, p.phone].map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','));
      });
      LuminaUI.downloadFile('lumina-hastalar.csv', '\uFEFF' + lines.join('\n'), 'text/csv;charset=utf-8');
      LuminaUI.toast('Hasta listesi CSV olarak indirildi.', 'success');
    });

    container.querySelectorAll('[data-pat-status]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterStatus = btn.getAttribute('data-pat-status');
        render(container);
      });
    });

    document.getElementById('pat-search-input').addEventListener('input', function (e) {
      searchTerm = e.target.value;
      const reFiltered = state.patients.filter(function (p) {
        const q = searchTerm.trim().toLowerCase();
        const matchQ = !q || p.name.toLowerCase().includes(q) || p.fileNo.toLowerCase().includes(q) || p.tcNo.includes(q) || p.chronic.join(' ').toLowerCase().includes(q);
        const matchStatus = filterStatus === 'Tümü' || p.status === filterStatus;
        const matchClinic = filterClinic === 'Tüm Klinikler' || p.clinic === filterClinic;
        return matchQ && matchStatus && matchClinic;
      });
      renderListStage(reFiltered);
    });

    document.getElementById('pat-clinic-select').addEventListener('change', function (e) {
      filterClinic = e.target.value;
      render(container);
    });

    document.getElementById('pat-view-cards').addEventListener('click', function () {
      viewMode = 'cards';
      render(container);
    });
    document.getElementById('pat-view-table').addEventListener('click', function () {
      viewMode = 'table';
      render(container);
    });
  }

  function renderListStage(list) {
    const stage = document.getElementById('pat-list-stage');
    if (!stage) return;
    const esc = LuminaUI.esc;

    if (!list.length) {
      stage.innerHTML = '<div class="card empty-state">Arama kriterlerine uyan hasta kaydı bulunamadı.</div>';
      return;
    }

    if (viewMode === 'table') {
      stage.innerHTML =
        '<div class="card"><div class="table-wrap"><table class="data-table">' +
        '<thead><tr><th>Hasta</th><th>Dosya / Yaş</th><th>Klinik</th><th>Son Vital</th><th>Alerji</th><th>Durum</th><th style="text-align:right">İşlem</th></tr></thead>' +
        '<tbody>' +
        list.map(function (p) {
          const lastV = p.vitals[p.vitals.length - 1] || {};
          return (
            '<tr>' +
            '  <td><div class="patient-cell">' + LuminaUI.avatarHtml(p.name, p.avatarHue, 'avatar-sm') + '<div><div class="patient-cell-name">' + esc(p.name) + '</div><div class="patient-cell-sub">' + esc(p.phone) + '</div></div></div></td>' +
            '  <td><div class="fw-600">' + esc(p.fileNo) + '</div><div class="text-xs text-muted">' + p.age + ' yaş • ' + esc(p.bloodType) + '</div></td>' +
            '  <td>' + esc(p.clinic) + '</td>' +
            '  <td>' + (lastV.bpSys ? esc(lastV.bpSys + '/' + lastV.bpDia + ' • ' + lastV.hr + ' bpm') : '—') + '</td>' +
            '  <td>' + (p.allergies.length ? '<span class="chip allergy">' + esc(p.allergies.join(', ')) + '</span>' : '<span class="text-xs text-muted">Yok</span>') + '</td>' +
            '  <td>' + LuminaUI.statusBadge(p.status) + '</td>' +
            '  <td style="text-align:right"><button type="button" class="btn btn-soft btn-xs" data-open-drawer="' + esc(p.id) + '">Dosyayı Aç</button></td>' +
            '</tr>'
          );
        }).join('') +
        '</tbody></table></div></div>';
    } else {
      stage.innerHTML =
        '<div class="cards-grid-3">' +
        list.map(function (p) {
          const lastV = p.vitals[p.vitals.length - 1] || {};
          return (
            '<article class="card patient-card">' +
            '  <div class="patient-card-top">' +
            '    <div class="patient-cell">' +
                   LuminaUI.avatarHtml(p.name, p.avatarHue) +
            '      <div>' +
            '        <div class="fw-700">' + esc(p.name) + '</div>' +
            '        <div class="text-xs text-muted">' + esc(p.fileNo) + ' • ' + p.age + ' yaş, ' + esc(p.gender) + '</div>' +
            '      </div>' +
            '    </div>' +
                 LuminaUI.statusBadge(p.status) +
            '  </div>' +
            '  <div class="patient-meta-grid">' +
            '    <div><div class="meta-kv-label">Klinik</div><div class="meta-kv-val">' + esc(p.clinic) + '</div></div>' +
            '    <div><div class="meta-kv-label">Kan Grubu</div><div class="meta-kv-val">' + esc(p.bloodType) + '</div></div>' +
            '    <div><div class="meta-kv-label">Tansiyon / Nabız</div><div class="meta-kv-val">' + (lastV.bpSys ? lastV.bpSys + '/' + lastV.bpDia + ' • ' + lastV.hr : '—') + '</div></div>' +
            '  </div>' +
            '  <div class="tag-row">' +
                 p.chronic.map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join('') +
                 p.allergies.map(function (a) { return '<span class="chip allergy">Alerji: ' + esc(a) + '</span>'; }).join('') +
            '  </div>' +
            '  <div class="flex-between" style="margin-top:auto; padding-top:8px; border-top:1px solid #f1f5f9;">' +
            '    <span class="text-xs text-muted">Son vizit: ' + esc(LuminaUI.formatDateTr(p.lastVisit)) + '</span>' +
            '    <div class="flex-center">' +
            '      <button type="button" class="btn btn-teal btn-xs" data-quick-rx="' + esc(p.id) + '">e-Reçete</button>' +
            '      <button type="button" class="btn btn-soft btn-xs" data-open-drawer="' + esc(p.id) + '">Dosya İncele</button>' +
            '    </div>' +
            '  </div>' +
            '</article>'
          );
        }).join('') +
        '</div>';
    }

    stage.querySelectorAll('[data-open-drawer]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openPatientDrawer(btn.getAttribute('data-open-drawer'));
      });
    });

    stage.querySelectorAll('[data-quick-rx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.LuminaViews.prescriptions.openNewPrescriptionModal(btn.getAttribute('data-quick-rx'));
      });
    });
  }

  function openPatientDrawer(patientId, activeTab) {
    const state = LuminaStore.getState();
    const p = LuminaStore.findPatient(patientId);
    if (!p) return;
    const esc = LuminaUI.esc;
    const tab = activeTab || 'vitals';

    const lastV = p.vitals[p.vitals.length - 1] || {};
    const patientRx = state.prescriptions.filter(function (rx) { return rx.patientId === p.id; });
    const patientReports = state.reports.filter(function (r) { return r.patientId === p.id; });
    const patientAppts = state.appointments.filter(function (a) { return a.patientId === p.id; });

    let tabBody = '';
    if (tab === 'vitals') {
      tabBody =
        (p.allergies.length
          ? '<div class="badge badge-danger" style="width:100%;justify-content:flex-start;padding:10px 14px;border-radius:12px;margin-bottom:14px;">' +
            LuminaIcons.get('alert', 16) + ' <span><b>Alerji Uyarısı:</b> ' + esc(p.allergies.join(', ')) + '</span></div>'
          : '') +
        '<div class="patient-meta-grid meta-grid-4" style="margin-bottom:16px;">' +
        '  <div><div class="meta-kv-label">Tansiyon</div><div class="meta-kv-val">' + (lastV.bpSys ? lastV.bpSys + '/' + lastV.bpDia + ' mmHg' : '—') + '</div></div>' +
        '  <div><div class="meta-kv-label">Nabız</div><div class="meta-kv-val">' + (lastV.hr ? lastV.hr + ' bpm' : '—') + '</div></div>' +
        '  <div><div class="meta-kv-label">SpO2 / Ateş</div><div class="meta-kv-val">' + (lastV.spo2 ? '%' + lastV.spo2 + ' • ' + lastV.temp + '°C' : '—') + '</div></div>' +
        '  <div><div class="meta-kv-label">VKİ (BMI)</div><div class="meta-kv-val">' + calcBmi(p.heightCm, p.weightKg) + ' (' + p.weightKg + ' kg)</div></div>' +
        '</div>' +
        (p.vitals.length >= 2 ? '<div class="card" style="padding:12px 14px;margin-bottom:14px;"><div class="fw-700 text-xs mb-1">Kişisel Vital Seyri</div><div id="drawer-vital-chart" class="chart-stage" style="min-height:140px;"></div></div>' : '') +
        '<h4 style="margin:0 0 8px;font-size:0.88rem;">Yeni Vital Ölçüm Kaydet</h4>' +
        '<form id="drawer-vital-form" class="form-grid" style="background:#f8fafc;padding:12px;border-radius:12px;border:1px solid #e2e8f0;margin-bottom:16px;">' +
        '  <div class="form-group"><label class="form-label">Sistolik / Diyastolik</label><div class="flex-center"><input type="number" name="bpSys" class="form-control" value="' + (lastV.bpSys || 120) + '" required/><input type="number" name="bpDia" class="form-control" value="' + (lastV.bpDia || 80) + '" required/></div></div>' +
        '  <div class="form-group"><label class="form-label">Nabız (bpm) &amp; Glukoz</label><div class="flex-center"><input type="number" name="hr" class="form-control" value="' + (lastV.hr || 74) + '" required/><input type="number" name="glucose" class="form-control" value="' + (lastV.glucose || 95) + '" required/></div></div>' +
        '  <div class="form-group"><label class="form-label">SpO2 (%)</label><input type="number" name="spo2" class="form-control" value="' + (lastV.spo2 || 98) + '" required/></div>' +
        '  <div class="form-group"><label class="form-label">Vücut Isısı (°C)</label><input type="number" step="0.1" name="temp" class="form-control" value="' + (lastV.temp || 36.6) + '" required/></div>' +
        '  <div class="form-group full" style="align-items:flex-end;"><button type="submit" class="btn btn-primary btn-sm">Ölçümü Kaydet</button></div>' +
        '</form>' +
        '<h4 style="margin:0 0 8px;font-size:0.88rem;">Vital Geçmişi</h4>' +
        '<table class="data-table"><thead><tr><th>Tarih</th><th>Tansiyon</th><th>Nabız</th><th>SpO2</th><th>Glukoz</th></tr></thead><tbody>' +
        p.vitals.slice().reverse().map(function (v) {
          return '<tr><td>' + esc(v.date) + '</td><td class="fw-600">' + v.bpSys + '/' + v.bpDia + '</td><td>' + v.hr + ' bpm</td><td>%' + v.spo2 + '</td><td>' + v.glucose + ' mg/dL</td></tr>';
        }).join('') +
        '</tbody></table>';
    } else if (tab === 'notes') {
      tabBody =
        '<div class="tag-row mb-2">' + p.chronic.map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join('') + '</div>' +
        '<form id="drawer-note-form" class="mb-2">' +
        '  <label class="form-label">Yeni Hekim Muayene Notu</label>' +
        '  <textarea name="noteText" class="form-control" rows="3" placeholder="Klinik gözlem, muayene bulgusu veya takip planı yazın..." required></textarea>' +
        '  <div class="mt-1" style="text-align:right"><button type="submit" class="btn btn-primary btn-sm">Klinik Not Ekle</button></div>' +
        '</form>' +
        p.notes.map(function (n) {
          return '<div style="padding:12px;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:10px;background:#f8fbff;">' +
            '<div class="flex-between text-xs text-muted mb-1"><span class="fw-700" style="color:var(--text-main)">' + esc(n.author) + '</span><span>' + esc(n.date) + '</span></div>' +
            '<div class="text-sm">' + esc(n.text) + '</div></div>';
        }).join('');
    } else if (tab === 'rx') {
      tabBody =
        '<div class="flex-between mb-2"><span class="text-sm text-muted">Hastaya ait ' + patientRx.length + ' e-Reçete bulundu</span>' +
        '<button type="button" class="btn btn-primary btn-xs" id="drawer-new-rx">+ Yeni e-Reçete Yaz</button></div>' +
        (patientRx.length ? patientRx.map(function (rx) {
          return '<div class="card" style="padding:14px;margin-bottom:10px;">' +
            '<div class="flex-between mb-1"><span class="fw-700">' + esc(rx.code) + ' • ' + esc(rx.diagnosisName) + '</span>' + LuminaUI.statusBadge(rx.status) + '</div>' +
            '<div class="text-xs text-muted mb-1">Tarih: ' + esc(LuminaUI.formatDateTr(rx.date)) + '</div>' +
            '<ul style="margin:6px 0 0 18px;padding:0;font-size:0.81rem;">' +
            rx.medications.map(function (m) { return '<li><b>' + esc(m.name) + '</b> — ' + esc(m.frequency) + ' (' + esc(m.duration) + ')</li>'; }).join('') +
            '</ul></div>';
        }).join('') : '<div class="empty-state">Henüz kayıtlı reçete yok.</div>');
    } else if (tab === 'reports') {
      tabBody =
        (patientReports.length ? patientReports.map(function (r) {
          return '<div class="flex-between" style="padding:12px;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:10px;">' +
            '<div><div class="fw-700 text-sm">' + esc(r.type) + '</div><div class="text-xs text-muted">' + esc(r.category) + ' • ' + esc(r.date) + '</div></div>' +
            '<div class="flex-center">' + LuminaUI.statusBadge(r.status) + '<button type="button" class="btn btn-soft btn-xs" data-drawer-report="' + esc(r.id) + '">İncele</button></div></div>';
        }).join('') : '<div class="empty-state">Bu hastaya ait tetkik raporu yok.</div>');
    } else {
      tabBody =
        '<div class="flex-between mb-2"><span class="text-sm text-muted">Toplam ' + patientAppts.length + ' randevu</span>' +
        '<button type="button" class="btn btn-primary btn-xs" id="drawer-new-appt">+ Randevu Ver</button></div>' +
        patientAppts.map(function (a) {
          return '<div class="flex-between" style="padding:11px;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:8px;">' +
            '<div><div class="fw-700 text-sm">' + esc(LuminaUI.formatDateTr(a.date)) + ' • ' + esc(a.time) + '</div><div class="text-xs text-muted">' + esc(a.clinic) + ' — ' + esc(a.type) + '</div></div>' +
            LuminaUI.statusBadge(a.status) + '</div>';
        }).join('');
    }

    const bodyHtml =
      '<div class="flex-between mb-2" style="padding-bottom:14px;border-bottom:1px solid #e2e8f0;">' +
      '  <div class="patient-cell">' +
           LuminaUI.avatarHtml(p.name, p.avatarHue, 'avatar-lg') +
      '    <div>' +
      '      <div class="fw-700" style="font-size:1.05rem;">' + esc(p.name) + '</div>' +
      '      <div class="text-xs text-muted">' + esc(p.fileNo) + ' • T.C.: ' + esc(p.tcNo) + ' • ' + p.age + ' yaş, ' + esc(p.bloodType) + '</div>' +
      '      <div class="text-xs text-muted mt-1">Acil: ' + esc(p.emergencyContact) + '</div>' +
      '    </div>' +
      '  </div>' +
         LuminaUI.statusBadge(p.status) +
      '</div>' +
      '<div class="filter-tabs mb-2">' +
      '  <button type="button" class="filter-tab' + (tab === 'vitals' ? ' active' : '') + '" data-dtab="vitals">Vital Bulgular</button>' +
      '  <button type="button" class="filter-tab' + (tab === 'notes' ? ' active' : '') + '" data-dtab="notes">Klinik Notlar</button>' +
      '  <button type="button" class="filter-tab' + (tab === 'rx' ? ' active' : '') + '" data-dtab="rx">Reçeteler (' + patientRx.length + ')</button>' +
      '  <button type="button" class="filter-tab' + (tab === 'reports' ? ' active' : '') + '" data-dtab="reports">Raporlar (' + patientReports.length + ')</button>' +
      '  <button type="button" class="filter-tab' + (tab === 'appts' ? ' active' : '') + '" data-dtab="appts">Randevular</button>' +
      '</div>' +
      tabBody;

    const footerHtml =
      '<button type="button" class="btn btn-secondary btn-sm" id="drawer-edit-btn">Bilgileri Düzenle</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" id="drawer-msg-btn">' + LuminaIcons.get('messages', 15) + ' Mesaj Gönder</button>' +
      '<button type="button" class="btn btn-primary btn-sm" id="drawer-exam-btn">' + LuminaIcons.get('stethoscope', 15) + ' Muayene Başlat</button>';

    LuminaUI.openDrawer('Hasta Dosyası: ' + p.name, bodyHtml, footerHtml);

    const drawerChart = document.getElementById('drawer-vital-chart');
    if (drawerChart && p.vitals.length >= 2) {
      LuminaCharts.renderVitalAreaChart(
        drawerChart,
        p.vitals.map(function (v) { return { day: v.date, sys: v.bpSys, hr: v.hr, spo2: v.spo2, glucose: v.glucose }; }),
        'bp_hr'
      );
    }

    const drawer = document.getElementById('drawer-root');
    drawer.querySelectorAll('[data-dtab]').forEach(function (tBtn) {
      tBtn.addEventListener('click', function () {
        openPatientDrawer(p.id, tBtn.getAttribute('data-dtab'));
      });
    });

    const vForm = document.getElementById('drawer-vital-form');
    if (vForm) {
      vForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const fd = new FormData(vForm);
        p.vitals.push({
          date: '12 Ara',
          bpSys: Number(fd.get('bpSys')),
          bpDia: Number(fd.get('bpDia')),
          hr: Number(fd.get('hr')),
          spo2: Number(fd.get('spo2')),
          temp: Number(fd.get('temp')),
          glucose: Number(fd.get('glucose'))
        });
        LuminaStore.save();
        LuminaUI.toast('Yeni vital ölçüm dosyaya işlendi.', 'success');
        openPatientDrawer(p.id, 'vitals');
      });
    }

    const nForm = document.getElementById('drawer-note-form');
    if (nForm) {
      nForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const fd = new FormData(nForm);
        p.notes.unshift({
          date: '12.12.2026',
          author: state.settings.doctorName,
          text: String(fd.get('noteText')).trim()
        });
        LuminaStore.save();
        LuminaUI.toast('Klinik not kaydedildi.', 'success');
        openPatientDrawer(p.id, 'notes');
      });
    }

    const rxBtn = document.getElementById('drawer-new-rx');
    if (rxBtn) rxBtn.addEventListener('click', function () {
      LuminaUI.closeDrawer();
      window.LuminaViews.prescriptions.openNewPrescriptionModal(p.id);
    });

    const apBtn = document.getElementById('drawer-new-appt');
    if (apBtn) apBtn.addEventListener('click', function () {
      LuminaUI.closeDrawer();
      window.LuminaViews.appointments.openNewAppointmentModal(p.id);
    });

    drawer.querySelectorAll('[data-drawer-report]').forEach(function (rb) {
      rb.addEventListener('click', function () {
        window.LuminaViews.reports.openReportModal(rb.getAttribute('data-drawer-report'));
      });
    });

    document.getElementById('drawer-edit-btn').addEventListener('click', function () {
      openEditPatientModal(p.id);
    });

    document.getElementById('drawer-msg-btn').addEventListener('click', function () {
      LuminaUI.closeDrawer();
      window.LuminaApp.navigate('messages', { patientId: p.id });
    });

    document.getElementById('drawer-exam-btn').addEventListener('click', function () {
      LuminaUI.closeDrawer();
      window.LuminaViews.appointments.openClinicalEncounterModal(null, p.id);
    });
  }

  function openEditPatientModal(patientId) {
    const state = LuminaStore.getState();
    const p = LuminaStore.findPatient(patientId);
    if (!p) return;
    const esc = LuminaUI.esc;
    const body =
      '<form id="edit-patient-form" class="form-grid">' +
      '  <div class="form-group"><label class="form-label">Takip Durumu</label><select name="status" class="form-control">' +
           ['Aktif Takip', 'Kritik Takip', 'Yatan Hasta', 'Tamamlandı'].map(function (st) {
             return '<option' + (p.status === st ? ' selected' : '') + '>' + esc(st) + '</option>';
           }).join('') +
      '  </select></div>' +
      '  <div class="form-group"><label class="form-label">Poliklinik</label><select name="clinic" class="form-control">' +
           state.clinics.filter(function (c) { return c !== 'Tüm Klinikler'; }).map(function (c) {
             return '<option' + (p.clinic === c ? ' selected' : '') + '>' + esc(c) + '</option>';
           }).join('') +
      '  </select></div>' +
      '  <div class="form-group"><label class="form-label">Telefon</label><input name="phone" class="form-control" value="' + esc(p.phone) + '" required/></div>' +
      '  <div class="form-group"><label class="form-label">Boy (cm) &amp; Kilo (kg)</label><div class="flex-center"><input type="number" name="heightCm" class="form-control" value="' + p.heightCm + '" required/><input type="number" name="weightKg" class="form-control" value="' + p.weightKg + '" required/></div></div>' +
      '  <div class="form-group full"><label class="form-label">Kronik Durumlar (virgülle)</label><input name="chronic" class="form-control" value="' + esc(p.chronic.join(', ')) + '"/></div>' +
      '  <div class="form-group full"><label class="form-label">Alerjiler (virgülle)</label><input name="allergies" class="form-control" value="' + esc(p.allergies.join(', ')) + '"/></div>' +
      '</form>';
    const footer =
      '<button type="button" class="btn btn-secondary" id="ep-cancel">İptal</button>' +
      '<button type="submit" form="edit-patient-form" class="btn btn-primary">Değişiklikleri Kaydet</button>';

    LuminaUI.openModal('Hasta Bilgilerini Düzenle — ' + p.name, body, footer);
    document.getElementById('ep-cancel').addEventListener('click', LuminaUI.closeModal);
    document.getElementById('edit-patient-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      p.status = String(fd.get('status'));
      p.clinic = String(fd.get('clinic'));
      p.phone = String(fd.get('phone')).trim();
      p.heightCm = Number(fd.get('heightCm'));
      p.weightKg = Number(fd.get('weightKg'));
      p.chronic = String(fd.get('chronic') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      p.allergies = String(fd.get('allergies') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      LuminaStore.save();
      LuminaUI.closeModal();
      LuminaUI.toast(p.name + ' bilgileri güncellendi.', 'success');
      window.LuminaApp.refreshCurrentView();
      openPatientDrawer(p.id, 'vitals');
    });
  }

  function openNewPatientModal() {
    const state = LuminaStore.getState();
    const esc = LuminaUI.esc;
    const body =
      '<form id="new-patient-form" class="form-grid">' +
      '  <div class="form-group"><label class="form-label">Ad Soyad *</label><input name="name" class="form-control" placeholder="Örn: Ahmet Karaca" required/></div>' +
      '  <div class="form-group"><label class="form-label">T.C. Kimlik No *</label><input name="tcNo" class="form-control" maxlength="11" placeholder="11 haneli T.C." required/></div>' +
      '  <div class="form-group"><label class="form-label">Yaş *</label><input type="number" name="age" class="form-control" min="0" max="120" value="32" required/></div>' +
      '  <div class="form-group"><label class="form-label">Cinsiyet</label><select name="gender" class="form-control"><option>Kadın</option><option>Erkek</option></select></div>' +
      '  <div class="form-group"><label class="form-label">Kan Grubu</label><select name="bloodType" class="form-control"><option>A Rh+</option><option>A Rh-</option><option>0 Rh+</option><option>0 Rh-</option><option>B Rh+</option><option>B Rh-</option><option>AB Rh+</option><option>AB Rh-</option></select></div>' +
      '  <div class="form-group"><label class="form-label">Poliklinik</label><select name="clinic" class="form-control">' +
           state.clinics.filter(function (c) { return c !== 'Tüm Klinikler'; }).map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') +
      '  </select></div>' +
      '  <div class="form-group"><label class="form-label">Telefon *</label><input name="phone" class="form-control" placeholder="+90 5xx xxx xx xx" required/></div>' +
      '  <div class="form-group"><label class="form-label">Takip Durumu</label><select name="status" class="form-control"><option>Aktif Takip</option><option>Kritik Takip</option><option>Yatan Hasta</option></select></div>' +
      '  <div class="form-group"><label class="form-label">Kronik Durumlar (virgülle)</label><input name="chronic" class="form-control" placeholder="Örn: Hipertansiyon, Astım"/></div>' +
      '  <div class="form-group"><label class="form-label">Bilinen Alerjiler (virgülle)</label><input name="allergies" class="form-control" placeholder="Örn: Penisilin"/></div>' +
      '</form>';
    const footer =
      '<button type="button" class="btn btn-secondary" id="np-cancel">İptal</button>' +
      '<button type="submit" form="new-patient-form" class="btn btn-primary">Hasta Dosyasını Oluştur</button>';

    LuminaUI.openModal('Yeni Hasta Kaydı', body, footer);
    document.getElementById('np-cancel').addEventListener('click', LuminaUI.closeModal);
    document.getElementById('new-patient-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const hues = ['#3b82f6', '#0d9488', '#6366f1', '#ec4899', '#f59e0b'];
      const newPat = {
        id: LuminaStore.uid('p'),
        fileNo: 'LM-2026-' + (1040 + state.patients.length + 1),
        tcNo: String(fd.get('tcNo')).trim(),
        name: String(fd.get('name')).trim(),
        age: Number(fd.get('age')),
        gender: String(fd.get('gender')),
        bloodType: String(fd.get('bloodType')),
        phone: String(fd.get('phone')).trim(),
        email: 'hasta@luminasaglik.com',
        clinic: String(fd.get('clinic')),
        status: String(fd.get('status')),
        heightCm: 170,
        weightKg: 70,
        chronic: String(fd.get('chronic') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean),
        allergies: String(fd.get('allergies') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean),
        emergencyContact: 'Yakını • ' + String(fd.get('phone')).trim(),
        lastVisit: state.selectedDate,
        avatarHue: hues[state.patients.length % hues.length],
        vitals: [{ date: '12 Ara', bpSys: 120, bpDia: 80, hr: 74, spo2: 98, temp: 36.6, glucose: 94 }],
        notes: [{ date: '12.12.2026', author: state.settings.doctorName, text: 'İlk hasta kaydı açıldı.' }]
      };
      state.patients.unshift(newPat);
      LuminaStore.save();
      LuminaUI.closeModal();
      LuminaUI.toast(newPat.name + ' sisteme başarıyla kaydedildi.', 'success');
      window.LuminaApp.refreshCurrentView();
    });
  }

  return {
    render: render,
    openPatientDrawer: openPatientDrawer,
    openNewPatientModal: openNewPatientModal
  };
})();
