/**
 * Lumina Sağlık Paneli - Hasta Portalı (Bireysel Takip, Randevu Talebi & e-Reçete)
 */
window.LuminaViews = window.LuminaViews || {};

window.LuminaViews.patientPortal = (function () {
  function render(container, section) {
    const state = LuminaStore.getState();
    const esc = LuminaUI.esc;
    const p = LuminaStore.findPatient(state.activePatientPortalId);
    const activeSec = section || 'portal-home';

    const myAppts = state.appointments.filter(function (a) { return a.patientId === p.id; });
    const myRx = state.prescriptions.filter(function (rx) { return rx.patientId === p.id; });
    const myReports = state.reports.filter(function (r) { return r.patientId === p.id; });
    const lastV = p.vitals[p.vitals.length - 1] || {};

    const portalHeader =
      '<div class="portal-hero">' +
      '  <div class="patient-cell">' +
           LuminaUI.avatarHtml(p.name, '#ffffff', 'avatar-lg') +
      '    <div>' +
      '      <div class="text-xs" style="color:#a7f3d0;font-weight:700;letter-spacing:0.04em;">LUMİNA HASTA PORTALI</div>' +
      '      <h2 style="margin:2px 0 4px;font-size:1.4rem;">Hoş geldiniz, ' + esc(p.name) + '</h2>' +
      '      <div class="text-xs" style="color:rgba(255,255,255,0.8)">Dosya No: ' + esc(p.fileNo) + ' • ' + esc(p.clinic) + ' Takibi • Kan Grubu: ' + esc(p.bloodType) + '</div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="header-controls">' +
      '    <select id="portal-patient-switch" class="select-pill" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.25);">' +
             state.patients.map(function (pt) {
               return '<option value="' + esc(pt.id) + '" style="color:#0f172a"' + (pt.id === p.id ? ' selected' : '') + '>' + esc(pt.name) + '</option>';
             }).join('') +
      '    </select>' +
      '    <button type="button" class="btn btn-sm" style="background:#ffffff;color:#0f172a;" id="portal-req-appt">' + LuminaIcons.get('calendar', 15) + ' Randevu Talep Et</button>' +
      '    <button type="button" class="btn btn-sm" style="background:rgba(255,255,255,0.16);color:#fff;border:1px solid rgba(255,255,255,0.25);" id="portal-log-vital">' + LuminaIcons.get('heartPulse', 15) + ' Evden Ölçüm Gir</button>' +
      '    <button type="button" class="btn btn-sm" style="background:rgba(45,212,191,0.22);color:#fff;border:1px solid rgba(45,212,191,0.4);" id="portal-msg-doc">' + LuminaIcons.get('messages', 15) + ' Doktoruma Mesaj</button>' +
      '  </div>' +
      '</div>';

    if (activeSec === 'portal-rx') {
      container.innerHTML = portalHeader + renderRxSection(myRx, esc);
      bindCommon(container, p);
      bindRxActions(container, state, p);
      return;
    }

    if (activeSec === 'portal-reports') {
      container.innerHTML = portalHeader + renderReportsSection(myReports, esc);
      bindCommon(container, p);
      container.querySelectorAll('[data-pr-rep]').forEach(function (b) {
        b.addEventListener('click', function () {
          window.LuminaViews.reports.openReportModal(b.getAttribute('data-pr-rep'));
        });
      });
      return;
    }

    // Default portal overview
    container.innerHTML =
      portalHeader +
      '<div class="kpi-strip">' +
      '  <div class="kpi-mini"><div><div class="kpi-mini-label">Son Tansiyon</div><div class="kpi-mini-value">' + (lastV.bpSys ? lastV.bpSys + '/' + lastV.bpDia : '—') + '</div><div class="kpi-mini-sub">mmHg • ' + esc(lastV.date || '') + '</div></div><div class="kpi-icon-box blue">' + LuminaIcons.get('heartPulse', 20) + '</div></div>' +
      '  <div class="kpi-mini"><div><div class="kpi-mini-label">Nabız &amp; SpO2</div><div class="kpi-mini-value">' + (lastV.hr || '—') + ' <span class="text-sm text-muted">bpm</span></div><div class="kpi-mini-sub">Oksijen: %' + (lastV.spo2 || 98) + '</div></div><div class="kpi-icon-box teal">' + LuminaIcons.get('stethoscope', 20) + '</div></div>' +
      '  <div class="kpi-mini"><div><div class="kpi-mini-label">Aktif Reçeteler</div><div class="kpi-mini-value">' + myRx.length + '</div><div class="kpi-mini-sub">Düzenli ilaç takibi</div></div><div class="kpi-icon-box amber">' + LuminaIcons.get('pill', 20) + '</div></div>' +
      '  <div class="kpi-mini"><div><div class="kpi-mini-label">Randevularım</div><div class="kpi-mini-value">' + myAppts.length + '</div><div class="kpi-mini-sub">Planlı &amp; geçmiş</div></div><div class="kpi-icon-box blue">' + LuminaIcons.get('appointments', 20) + '</div></div>' +
      '</div>' +

      '<div class="charts-grid">' +
      '  <section class="card">' +
      '    <div class="card-header"><div><h3 class="card-title">Kişisel Vital Eğilimim</h3><p class="card-subtitle">Ev ölçümleriniz ve poliklinik kayıtlarınız</p></div></div>' +
      '    <div id="portal-vital-chart" class="chart-stage"></div>' +
      '  </section>' +
      '  <section class="card">' +
      '    <div class="card-header"><div><h3 class="card-title">Randevularım</h3><p class="card-subtitle">Yaklaşan hekim görüşmeleriniz</p></div></div>' +
           (myAppts.length ? myAppts.map(function (a) {
             const d = LuminaStore.findDoctor(a.doctorId);
             return '<div class="flex-between" style="padding:11px 0;border-bottom:1px solid #f1f5f9;">' +
               '<div><div class="fw-700 text-sm">' + esc(LuminaUI.formatDateTr(a.date)) + ' • ' + esc(a.time) + '</div><div class="text-xs text-muted">' + esc(d.name) + ' (' + esc(a.clinic) + ') • ' + esc(a.mode) + '</div></div>' +
               LuminaUI.statusBadge(a.status) + '</div>';
           }).join('') : '<div class="empty-state">Kayıtlı randevunuz yok.</div>') +
      '  </section>' +
      '</div>' +

      '<div class="overview-bottom-grid mb-2">' +
      renderRxSection(myRx, esc) +
      renderReportsSection(myReports, esc) +
      '</div>' +

      '<section class="card">' +
      '  <div class="card-header"><div><h3 class="card-title">Hekim Notları &amp; Sağlık Profilim</h3><p class="card-subtitle">Bilinen alerjileriniz, kronik durumlarınız ve son muayene önerileri</p></div></div>' +
      '  <div class="tag-row mb-2">' +
           (p.chronic.length ? p.chronic.map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join('') : '<span class="chip">Kronik tanı kaydı yok</span>') +
           (p.allergies.length ? p.allergies.map(function (a) { return '<span class="chip allergy">Alerji: ' + esc(a) + '</span>'; }).join('') : '') +
      '  </div>' +
         (p.notes.length ? '<div style="padding:12px 14px;background:#f8fbff;border:1px solid #dbeafe;border-radius:12px;"><div class="flex-between text-xs text-muted mb-1"><span class="fw-700" style="color:var(--text-main)">' + esc(p.notes[0].author) + '</span><span>' + esc(p.notes[0].date) + '</span></div><div class="text-sm">' + esc(p.notes[0].text) + '</div></div>' : '') +
      '</section>';

    const vitalRows = p.vitals.length >= 2 ? p.vitals.map(function (v) {
      return { day: v.date, sys: v.bpSys, hr: v.hr, spo2: v.spo2, glucose: v.glucose };
    }) : state.analytics.vitalTrends;

    LuminaCharts.renderVitalAreaChart(document.getElementById('portal-vital-chart'), vitalRows, 'bp_hr');

    bindCommon(container, p);
    bindRxActions(container, state, p);
    container.querySelectorAll('[data-pr-rep]').forEach(function (b) {
      b.addEventListener('click', function () {
        window.LuminaViews.reports.openReportModal(b.getAttribute('data-pr-rep'));
      });
    });
  }

  function renderRxSection(myRx, esc) {
    return (
      '<section class="card">' +
      '  <div class="card-header"><div><h3 class="card-title">Aktif Reçetelerim &amp; İlaç Takvimi</h3><p class="card-subtitle">Kullanım saatleri ve tek tıkla yenileme talebi</p></div></div>' +
         (myRx.length ? myRx.map(function (rx) {
           return '<div style="padding:12px;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:10px;">' +
             '<div class="flex-between mb-1"><span class="fw-700 text-sm">' + esc(rx.code) + ' • ' + esc(rx.diagnosisName) + '</span>' + LuminaUI.statusBadge(rx.status) + '</div>' +
             rx.medications.map(function (m) {
               return '<div class="text-xs" style="margin-top:4px;">• <b>' + esc(m.name) + '</b> — ' + esc(m.frequency) + '</div>';
             }).join('') +
             '<div class="flex-center mt-1" style="justify-content:flex-end;">' +
               (rx.status === 'Aktif' ? '<button type="button" class="btn btn-teal btn-xs" data-portal-refill="' + esc(rx.id) + '">Yenileme Talep Et</button>' : '') +
             '  <button type="button" class="btn btn-soft btn-xs" data-portal-rx-view="' + esc(rx.id) + '">e-Reçete Belgesi</button>' +
             '</div></div>';
         }).join('') : '<div class="empty-state">Kayıtlı reçeteniz bulunmuyor.</div>') +
      '</section>'
    );
  }

  function renderReportsSection(myReports, esc) {
    return (
      '<section class="card">' +
      '  <div class="card-header"><div><h3 class="card-title">Tetkik &amp; Tahlil Sonuçlarım</h3><p class="card-subtitle">Hekim onaylı laboratuvar ve görüntüleme sonuçları</p></div></div>' +
         (myReports.length ? myReports.map(function (r) {
           return '<div class="flex-between" style="padding:11px 0;border-bottom:1px solid #f1f5f9;">' +
             '<div><div class="fw-700 text-sm">' + esc(r.type) + '</div><div class="text-xs text-muted">' + esc(r.date) + ' • ' + esc(r.summary) + '</div></div>' +
             '<button type="button" class="btn btn-soft btn-xs" data-pr-rep="' + esc(r.id) + '">Görüntüle</button></div>';
         }).join('') : '<div class="empty-state">Henüz sonuçlanmış raporunuz bulunmuyor.</div>') +
      '</section>'
    );
  }

  function bindCommon(container, p) {
    const state = LuminaStore.getState();
    const sw = document.getElementById('portal-patient-switch');
    if (sw) {
      sw.addEventListener('change', function (e) {
        state.activePatientPortalId = e.target.value;
        LuminaStore.save();
        window.LuminaApp.syncChrome();
        render(container);
      });
    }

    const msgDocBtn = document.getElementById('portal-msg-doc');
    if (msgDocBtn) {
      msgDocBtn.addEventListener('click', function () {
        window.LuminaApp.navigate('messages');
      });
    }

    document.getElementById('portal-req-appt').addEventListener('click', function () {
      const esc = LuminaUI.esc;
      const body =
        '<form id="portal-appt-form" class="form-grid">' +
        '  <div class="form-group"><label class="form-label">Poliklinik / Hekim</label><select name="doctorId" class="form-control">' +
             state.doctors.map(function (d) { return '<option value="' + esc(d.id) + '">' + esc(d.clinic) + ' — ' + esc(d.name) + '</option>'; }).join('') +
        '  </select></div>' +
        '  <div class="form-group"><label class="form-label">Görüşme Kanalı</label><select name="mode" class="form-control"><option>Poliklinik</option><option>Tele-Sağlık</option></select></div>' +
        '  <div class="form-group"><label class="form-label">Tercih Edilen Tarih</label><input type="date" name="date" class="form-control" value="2026-12-14" required/></div>' +
        '  <div class="form-group"><label class="form-label">Saat</label><input type="time" name="time" class="form-control" value="11:30" required/></div>' +
        '  <div class="form-group full"><label class="form-label">Şikayetiniz</label><textarea name="notes" class="form-control" rows="2" placeholder="Kısaca belirtiniz..."></textarea></div>' +
        '</form>';
      const footer = '<button type="button" class="btn btn-secondary" id="pa-cancel">İptal</button><button type="submit" form="portal-appt-form" class="btn btn-primary">Talep Gönder</button>';
      LuminaUI.openModal('Online Randevu Talebi', body, footer);
      document.getElementById('pa-cancel').addEventListener('click', LuminaUI.closeModal);
      document.getElementById('portal-appt-form').addEventListener('submit', function (e) {
        e.preventDefault();
        const fd = new FormData(e.target);
        const doc = LuminaStore.findDoctor(String(fd.get('doctorId')));
        state.appointments.push({
          id: LuminaStore.uid('a'),
          patientId: p.id,
          doctorId: doc.id,
          clinic: doc.clinic,
          date: String(fd.get('date')),
          time: String(fd.get('time')),
          type: 'Hasta Talebi',
          mode: String(fd.get('mode')),
          status: 'Beklemede',
          notes: String(fd.get('notes') || 'Hasta portalından talep edildi').trim()
        });
        state.notifications.unshift({
          id: LuminaStore.uid('n'),
          type: 'info',
          title: 'Yeni Hasta Randevu Talebi',
          body: p.name + ' (' + doc.clinic + ') için randevu talep etti.',
          time: 'Şimdi',
          read: false,
          target: 'appointments'
        });
        LuminaStore.save();
        LuminaUI.closeModal();
        LuminaUI.toast('Randevu talebiniz hekiminize iletildi.', 'success');
        window.LuminaApp.syncChrome();
        render(container);
      });
    });

    document.getElementById('portal-log-vital').addEventListener('click', function () {
      const last = p.vitals[p.vitals.length - 1] || {};
      const body =
        '<form id="portal-vital-form" class="form-grid">' +
        '  <div class="form-group"><label class="form-label">Büyük Tansiyon (mmHg)</label><input type="number" name="bpSys" class="form-control" value="' + (last.bpSys || 120) + '" required/></div>' +
        '  <div class="form-group"><label class="form-label">Küçük Tansiyon (mmHg)</label><input type="number" name="bpDia" class="form-control" value="' + (last.bpDia || 80) + '" required/></div>' +
        '  <div class="form-group"><label class="form-label">Nabız (bpm)</label><input type="number" name="hr" class="form-control" value="' + (last.hr || 72) + '" required/></div>' +
        '  <div class="form-group"><label class="form-label">Kan Şekeri (mg/dL)</label><input type="number" name="glucose" class="form-control" value="' + (last.glucose || 95) + '" required/></div>' +
        '</form>';
      const footer = '<button type="button" class="btn btn-secondary" id="pv-cancel">Vazgeç</button><button type="submit" form="portal-vital-form" class="btn btn-primary">Ölçümü Hekimimle Paylaş</button>';
      LuminaUI.openModal('Evden Vital Ölçüm Kaydı', body, footer);
      document.getElementById('pv-cancel').addEventListener('click', LuminaUI.closeModal);
      document.getElementById('portal-vital-form').addEventListener('submit', function (e) {
        e.preventDefault();
        const fd = new FormData(e.target);
        p.vitals.push({
          date: '12 Ara (Ev)',
          bpSys: Number(fd.get('bpSys')),
          bpDia: Number(fd.get('bpDia')),
          hr: Number(fd.get('hr')),
          spo2: 98,
          temp: 36.6,
          glucose: Number(fd.get('glucose'))
        });
        LuminaStore.save();
        LuminaUI.closeModal();
        LuminaUI.toast('Ev ölçümünüz doktor dosyanıza eklendi.', 'success');
        render(container);
      });
    });
  }

  function bindRxActions(container, state, p) {
    container.querySelectorAll('[data-portal-rx-view]').forEach(function (b) {
      b.addEventListener('click', function () {
        window.LuminaViews.prescriptions.openPrescriptionPreviewModal(b.getAttribute('data-portal-rx-view'));
      });
    });
    container.querySelectorAll('[data-portal-refill]').forEach(function (b) {
      b.addEventListener('click', function () {
        const rx = state.prescriptions.find(function (x) { return x.id === b.getAttribute('data-portal-refill'); });
        if (!rx) return;
        rx.status = 'Yenileme Bekliyor';
        state.notifications.unshift({
          id: LuminaStore.uid('n'),
          type: 'warning',
          title: 'Hasta Reçete Yenileme Talebi',
          body: p.name + ' (' + rx.code + ') için yenileme talep etti.',
          time: 'Şimdi',
          read: false,
          target: 'prescriptions'
        });
        LuminaStore.save();
        window.LuminaApp.syncChrome();
        LuminaUI.toast('Reçete yenileme talebi doktorunuza gönderildi.', 'success');
        render(container);
      });
    });
  }

  return { render: render };
})();
