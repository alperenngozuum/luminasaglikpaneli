/**
 * Lumina Sağlık Paneli - Randevular, Takvim ve Klinik Muayene Modülü
 */
window.LuminaViews = window.LuminaViews || {};

window.LuminaViews.appointments = (function () {
  let filterStatus = 'Tümü';
  let filterClinic = 'Tüm Klinikler';
  let layoutMode = 'list'; // 'list' | 'calendar'

  function render(container) {
    const state = LuminaStore.getState();
    const esc = LuminaUI.esc;

    const list = state.appointments.filter(function (a) {
      const stOk = filterStatus === 'Tümü' || a.status === filterStatus;
      const clOk = filterClinic === 'Tüm Klinikler' || a.clinic === filterClinic;
      return stOk && clOk;
    }).sort(function (a, b) {
      return (a.date + a.time).localeCompare(b.date + b.time);
    });

    const todayAll = state.appointments.filter(function (a) { return a.date === state.selectedDate; });
    const pendingCount = state.appointments.filter(function (a) { return a.status === 'Beklemede'; }).length;
    const teleCount = state.appointments.filter(function (a) { return a.mode === 'Tele-Sağlık' && a.status !== 'İptal'; }).length;
    const doneCount = state.appointments.filter(function (a) { return a.status === 'Tamamlandı'; }).length;

    container.innerHTML =
      '<div class="page-header">' +
      '  <div>' +
      '    <h2 class="page-heading">Randevu &amp; Poliklinik Programı</h2>' +
      '    <p class="page-subtitle">Günlük muayene akışı, tele-sağlık oturumları ve klinik muayene başlatma</p>' +
      '  </div>' +
      '  <div class="header-controls">' +
      '    <button type="button" class="btn btn-secondary btn-sm" id="appt-layout-toggle">' +
             (layoutMode === 'list' ? LuminaIcons.get('calendar', 15) + ' Takvim Görünümü' : LuminaIcons.get('list', 15) + ' Liste Görünümü') +
      '    </button>' +
      '    <button type="button" class="btn btn-primary btn-sm" id="appt-new-btn">' + LuminaIcons.get('plus', 15) + ' Yeni Randevu</button>' +
      '  </div>' +
      '</div>' +

      '<div class="kpi-strip">' +
      '  <div class="kpi-mini">' +
      '    <div><div class="kpi-mini-label">Bugünkü Randevu</div><div class="kpi-mini-value">' + todayAll.length + '</div><div class="kpi-mini-sub">' + esc(LuminaUI.formatDateTr(state.selectedDate)) + '</div></div>' +
      '    <div class="kpi-icon-box blue">' + LuminaIcons.get('appointments', 20) + '</div>' +
      '  </div>' +
      '  <div class="kpi-mini">' +
      '    <div><div class="kpi-mini-label">Onay Bekleyen</div><div class="kpi-mini-value">' + pendingCount + '</div><div class="kpi-mini-sub">Hekim/sekreterya onayı</div></div>' +
      '    <div class="kpi-icon-box amber">' + LuminaIcons.get('alert', 20) + '</div>' +
      '  </div>' +
      '  <div class="kpi-mini">' +
      '    <div><div class="kpi-mini-label">Tele-Sağlık</div><div class="kpi-mini-value">' + teleCount + '</div><div class="kpi-mini-sub">Online görüntülü muayene</div></div>' +
      '    <div class="kpi-icon-box teal">' + LuminaIcons.get('video', 20) + '</div>' +
      '  </div>' +
      '  <div class="kpi-mini">' +
      '    <div><div class="kpi-mini-label">Tamamlanan</div><div class="kpi-mini-value">' + doneCount + '</div><div class="kpi-mini-sub">Muayenesi biten vizit</div></div>' +
      '    <div class="kpi-icon-box blue">' + LuminaIcons.get('check', 20) + '</div>' +
      '  </div>' +
      '</div>' +

      '<div class="filter-toolbar">' +
      '  <div class="filter-tabs">' +
           ['Tümü', 'Onaylandı', 'Beklemede', 'Tamamlandı', 'İptal'].map(function (st) {
             return '<button type="button" class="filter-tab' + (filterStatus === st ? ' active' : '') + '" data-ap-st="' + esc(st) + '">' + esc(st) + '</button>';
           }).join('') +
      '  </div>' +
      '  <div class="filter-right">' +
      '    <select id="ap-clinic-filter" class="select-pill">' +
             state.clinics.map(function (c) {
               return '<option value="' + esc(c) + '"' + (filterClinic === c ? ' selected' : '') + '>' + esc(c) + '</option>';
             }).join('') +
      '    </select>' +
      '  </div>' +
      '</div>' +

      '<div id="ap-stage"></div>';

    if (layoutMode === 'calendar') {
      renderCalendarBoard(document.getElementById('ap-stage'), list);
    } else {
      renderListTable(document.getElementById('ap-stage'), list);
    }

    document.getElementById('appt-layout-toggle').addEventListener('click', function () {
      layoutMode = layoutMode === 'list' ? 'calendar' : 'list';
      render(container);
    });
    document.getElementById('appt-new-btn').addEventListener('click', function () {
      openNewAppointmentModal();
    });
    container.querySelectorAll('[data-ap-st]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterStatus = btn.getAttribute('data-ap-st');
        render(container);
      });
    });
    document.getElementById('ap-clinic-filter').addEventListener('change', function (e) {
      filterClinic = e.target.value;
      render(container);
    });
  }

  function renderListTable(stage, list) {
    const esc = LuminaUI.esc;
    if (!list.length) {
      stage.innerHTML = '<div class="card empty-state">Seçili filtrelere uygun randevu bulunamadı.</div>';
      return;
    }

    stage.innerHTML =
      '<div class="card"><div class="table-wrap"><table class="data-table">' +
      '<thead><tr><th>Tarih &amp; Saat</th><th>Hasta</th><th>Hekim</th><th>Tür</th><th>Durum</th><th style="text-align:right">İşlemler</th></tr></thead>' +
      '<tbody>' +
      list.map(function (a) {
        const p = LuminaStore.findPatient(a.patientId);
        const d = LuminaStore.findDoctor(a.doctorId);
        return (
          '<tr>' +
          '  <td style="white-space:nowrap"><div class="fw-700">' + esc(a.time) + '</div><div class="text-xs text-muted">' + esc(LuminaUI.formatDateTr(a.date)) + '</div></td>' +
          '  <td><div class="patient-cell" style="cursor:pointer" data-ap-pat="' + esc(p.id) + '">' + LuminaUI.avatarHtml(p.name, p.avatarHue, 'avatar-sm') + '<div><div class="patient-cell-name">' + esc(p.name) + '</div><div class="patient-cell-sub" style="max-width:190px">' + esc(a.notes || p.phone) + '</div></div></div></td>' +
          '  <td><div class="fw-600">' + esc(d.name) + '</div><div class="text-xs text-muted">' + esc(a.clinic) + ' • ' + esc(d.room) + '</div></td>' +
          '  <td><div>' + esc(a.type) + '</div><div class="text-xs text-muted">' + esc(a.mode) + '</div></td>' +
          '  <td>' + LuminaUI.statusBadge(a.status) + '</td>' +
          '  <td style="text-align:right">' +
          '    <div class="flex-center" style="justify-content:flex-end;">' +
                 (a.status === 'Beklemede' ? '<button type="button" class="btn btn-teal btn-xs" data-ap-confirm="' + esc(a.id) + '">Onayla</button>' : '') +
                 (a.mode === 'Tele-Sağlık' && a.status !== 'İptal' ? '<button type="button" class="btn btn-soft btn-xs" data-ap-video="' + esc(p.id) + '" title="Görüntülü Görüşme">' + LuminaIcons.get('video', 14) + '</button>' : '') +
                 (a.status !== 'Tamamlandı' && a.status !== 'İptal' ? '<button type="button" class="btn btn-secondary btn-xs" data-ap-resched="' + esc(a.id) + '">Ertele</button>' : '') +
                 (a.status !== 'Tamamlandı' && a.status !== 'İptal' ? '<button type="button" class="btn btn-primary btn-xs" data-ap-exam="' + esc(a.id) + '">Muayene</button>' : '') +
                 (a.status !== 'İptal' && a.status !== 'Tamamlandı' ? '<button type="button" class="btn btn-danger-soft btn-xs" data-ap-cancel="' + esc(a.id) + '">İptal</button>' : '') +
          '    </div>' +
          '  </td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table></div></div>';

    bindRowActions(stage);
  }

  function renderCalendarBoard(stage, list) {
    const state = LuminaStore.getState();
    const esc = LuminaUI.esc;
    const weekdayNames = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
    const shortMonths = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
    const baseParts = (state.selectedDate || '2026-12-12').split('-').map(Number);
    const baseDate = new Date(baseParts[0], (baseParts[1] || 1) - 1, baseParts[2] || 1);
    const days = [];
    for (let offset = 0; offset < 5; offset++) {
      const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + offset);
      const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      days.push({
        date: iso,
        label: weekdayNames[d.getDay()] + ' • ' + d.getDate() + ' ' + shortMonths[d.getMonth()]
      });
    }

    stage.innerHTML =
      '<div class="card"><div class="schedule-grid">' +
      days.map(function (day) {
        const dayAppts = list.filter(function (a) { return a.date === day.date; });
        return (
          '<div class="schedule-day-col">' +
          '  <div class="schedule-day-header"><span>' + esc(day.label) + '</span><span class="badge badge-neutral">' + dayAppts.length + '</span></div>' +
             (dayAppts.length ? dayAppts.map(function (a) {
               const p = LuminaStore.findPatient(a.patientId);
               const stCls = a.status === 'Beklemede' ? 'status-pending' : a.status === 'Tamamlandı' ? 'status-completed' : a.status === 'İptal' ? 'status-cancelled' : '';
               return (
                 '<div class="schedule-slot-card ' + stCls + '" data-ap-exam="' + esc(a.id) + '">' +
                 '  <div class="flex-between text-xs mb-1"><span class="fw-700">' + esc(a.time) + '</span><span>' + esc(a.mode) + '</span></div>' +
                 '  <div class="fw-700 text-sm">' + esc(p.name) + '</div>' +
                 '  <div class="text-xs text-muted mt-1">' + esc(a.clinic) + ' • ' + esc(a.type) + '</div>' +
                 '  <div class="mt-1">' + LuminaUI.statusBadge(a.status) + '</div>' +
                 '</div>'
               );
             }).join('') : '<div class="text-xs text-muted" style="padding:18px 4px;text-align:center;">Boş program</div>') +
          '</div>'
        );
      }).join('') +
      '</div></div>';

    bindRowActions(stage);
  }

  function bindRowActions(scope) {
    const state = LuminaStore.getState();
    scope.querySelectorAll('[data-ap-pat]').forEach(function (el) {
      el.addEventListener('click', function () {
        window.LuminaViews.patients.openPatientDrawer(el.getAttribute('data-ap-pat'));
      });
    });
    scope.querySelectorAll('[data-ap-confirm]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const appt = state.appointments.find(function (x) { return x.id === btn.getAttribute('data-ap-confirm'); });
        if (!appt) return;
        appt.status = 'Onaylandı';
        LuminaStore.save();
        LuminaUI.toast('Randevu onaylandı.', 'success');
        window.LuminaApp.refreshCurrentView();
      });
    });
    scope.querySelectorAll('[data-ap-cancel]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const appt = state.appointments.find(function (x) { return x.id === btn.getAttribute('data-ap-cancel'); });
        if (!appt) return;
        appt.status = 'İptal';
        LuminaStore.save();
        LuminaUI.toast('Randevu iptal edildi.', 'warning');
        window.LuminaApp.refreshCurrentView();
      });
    });
    scope.querySelectorAll('[data-ap-exam]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openClinicalEncounterModal(btn.getAttribute('data-ap-exam'));
      });
    });
    scope.querySelectorAll('[data-ap-resched]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openRescheduleModal(btn.getAttribute('data-ap-resched'));
      });
    });
    scope.querySelectorAll('[data-ap-video]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.LuminaViews.messages.openTelehealthModal(btn.getAttribute('data-ap-video'));
      });
    });
  }

  function openRescheduleModal(apptId) {
    const state = LuminaStore.getState();
    const appt = state.appointments.find(function (x) { return x.id === apptId; });
    if (!appt) return;
    const p = LuminaStore.findPatient(appt.patientId);
    const esc = LuminaUI.esc;

    const body =
      '<form id="resched-form" class="form-grid">' +
      '  <div class="form-group full"><div class="text-sm"><b>Hasta:</b> ' + esc(p.name) + ' • <b>Klinik:</b> ' + esc(appt.clinic) + '</div></div>' +
      '  <div class="form-group"><label class="form-label">Yeni Tarih *</label><input type="date" name="date" class="form-control" value="' + esc(appt.date) + '" required/></div>' +
      '  <div class="form-group"><label class="form-label">Yeni Saat *</label><input type="time" name="time" class="form-control" value="' + esc(appt.time) + '" required/></div>' +
      '  <div class="form-group full"><label class="form-label">Güncel Not</label><input name="notes" class="form-control" value="' + esc(appt.notes || '') + '"/></div>' +
      '</form>';
    const footer =
      '<button type="button" class="btn btn-secondary" id="rs-cancel">Vazgeç</button>' +
      '<button type="submit" form="resched-form" class="btn btn-primary">Yeni Saati Kaydet</button>';

    LuminaUI.openModal('Randevu Ertele — ' + p.name, body, footer);
    document.getElementById('rs-cancel').addEventListener('click', LuminaUI.closeModal);
    document.getElementById('resched-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const newDate = String(fd.get('date'));
      const newTime = String(fd.get('time'));
      const conflict = state.appointments.find(function (a) {
        return a.id !== appt.id && a.doctorId === appt.doctorId && a.date === newDate && a.time === newTime && a.status !== 'İptal';
      });
      if (conflict) {
        LuminaUI.toast('Seçilen hekim için bu tarih ve saatte çakışan randevu bulunuyor!', 'danger');
        return;
      }
      appt.date = newDate;
      appt.time = newTime;
      appt.notes = String(fd.get('notes') || '').trim();
      LuminaStore.save();
      LuminaUI.closeModal();
      LuminaUI.toast('Randevu yeni tarih ve saate ertelendi.', 'success');
      window.LuminaApp.refreshCurrentView();
    });
  }

  function openNewAppointmentModal(preselectedPatientId) {
    const state = LuminaStore.getState();
    const esc = LuminaUI.esc;

    const body =
      '<form id="new-appt-form" class="form-grid">' +
      '  <div class="form-group"><label class="form-label">Hasta Seçimi *</label><select name="patientId" class="form-control">' +
           state.patients.map(function (p) {
             return '<option value="' + esc(p.id) + '"' + (p.id === preselectedPatientId ? ' selected' : '') + '>' + esc(p.name) + ' (' + esc(p.fileNo) + ')</option>';
           }).join('') +
      '  </select></div>' +
      '  <div class="form-group"><label class="form-label">Hekim *</label><select name="doctorId" class="form-control">' +
           state.doctors.map(function (d) {
             return '<option value="' + esc(d.id) + '">' + esc(d.name) + ' — ' + esc(d.clinic) + '</option>';
           }).join('') +
      '  </select></div>' +
      '  <div class="form-group"><label class="form-label">Tarih *</label><input type="date" name="date" class="form-control" value="' + esc(state.selectedDate) + '" required/></div>' +
      '  <div class="form-group"><label class="form-label">Saat *</label><input type="time" name="time" class="form-control" value="14:30" required/></div>' +
      '  <div class="form-group"><label class="form-label">Muayene Türü</label><select name="type" class="form-control"><option>Rutin Kontrol</option><option>İlk Muayene</option><option>Takip Muayenesi</option><option>Tetkik Sonucu</option><option>Acil Değerlendirme</option></select></div>' +
      '  <div class="form-group"><label class="form-label">Kanal</label><select name="mode" class="form-control"><option>Poliklinik</option><option>Tele-Sağlık</option><option>Yatan Servis</option></select></div>' +
      '  <div class="form-group full"><label class="form-label">Randevu Notu / Şikayet</label><textarea name="notes" class="form-control" rows="2" placeholder="Ön şikayet veya hatırlatma..."></textarea></div>' +
      '</form>';

    const footer =
      '<button type="button" class="btn btn-secondary" id="na-cancel">Vazgeç</button>' +
      '<button type="submit" form="new-appt-form" class="btn btn-primary">Randevuyu Kaydet</button>';

    LuminaUI.openModal('Yeni Randevu Oluştur', body, footer);
    document.getElementById('na-cancel').addEventListener('click', LuminaUI.closeModal);
    document.getElementById('new-appt-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const doctorId = String(fd.get('doctorId'));
      const date = String(fd.get('date'));
      const time = String(fd.get('time'));
      const doc = LuminaStore.findDoctor(doctorId);

      const conflict = state.appointments.find(function (a) {
        return a.doctorId === doctorId && a.date === date && a.time === time && a.status !== 'İptal';
      });
      if (conflict) {
        LuminaUI.toast('Seçilen hekim için bu tarih ve saatte çakışan bir randevu var!', 'danger');
        return;
      }

      state.appointments.push({
        id: LuminaStore.uid('a'),
        patientId: String(fd.get('patientId')),
        doctorId: doctorId,
        clinic: doc.clinic,
        date: date,
        time: time,
        type: String(fd.get('type')),
        mode: String(fd.get('mode')),
        status: state.settings.autoConfirm ? 'Onaylandı' : 'Beklemede',
        notes: String(fd.get('notes') || '').trim()
      });
      LuminaStore.save();
      LuminaUI.closeModal();
      LuminaUI.toast('Randevu başarıyla oluşturuldu.', 'success');
      window.LuminaApp.refreshCurrentView();
    });
  }

  /**
   * Klinik Muayene & Konsültasyon Çalışma Alanı
   */
  function openClinicalEncounterModal(apptId, fallbackPatientId) {
    const state = LuminaStore.getState();
    const esc = LuminaUI.esc;
    const appt = apptId ? state.appointments.find(function (a) { return a.id === apptId; }) : null;
    const patient = LuminaStore.findPatient(appt ? appt.patientId : (fallbackPatientId || 'p1'));
    const lastV = patient.vitals[patient.vitals.length - 1] || {};

    const body =
      '<div class="flex-between mb-2" style="padding:12px 14px;background:#f8fbff;border:1px solid #dbeafe;border-radius:12px;">' +
      '  <div class="patient-cell">' +
           LuminaUI.avatarHtml(patient.name, patient.avatarHue) +
      '    <div><div class="fw-700">' + esc(patient.name) + ' <span class="text-xs text-muted">(' + esc(patient.fileNo) + ')</span></div>' +
      '    <div class="text-xs text-muted">' + patient.age + ' yaş • ' + esc(patient.bloodType) + (patient.allergies.length ? ' • <b style="color:#be123c">Alerji: ' + esc(patient.allergies.join(', ')) + '</b>' : '') + '</div></div>' +
      '  </div>' +
         (appt ? '<span class="badge badge-info">' + esc(appt.time) + ' • ' + esc(appt.type) + '</span>' : '<span class="badge badge-teal">Hızlı Muayene</span>') +
      '</div>' +

      '<form id="encounter-form" class="form-grid">' +
      '  <div class="form-group"><label class="form-label">Sistolik / Diyastolik (mmHg)</label><div class="flex-center"><input type="number" name="bpSys" class="form-control" value="' + (lastV.bpSys || 120) + '" required/><input type="number" name="bpDia" class="form-control" value="' + (lastV.bpDia || 80) + '" required/></div></div>' +
      '  <div class="form-group"><label class="form-label">Nabız (bpm) &amp; Ateş (°C)</label><div class="flex-center"><input type="number" name="hr" class="form-control" value="' + (lastV.hr || 74) + '" required/><input type="number" step="0.1" name="temp" class="form-control" value="' + (lastV.temp || 36.6) + '" required/></div></div>' +
      '  <div class="form-group"><label class="form-label">ICD-10 Tanı Kodu</label><input name="icdCode" class="form-control" value="I10" placeholder="Örn: I10, E11, J06.9" required/></div>' +
      '  <div class="form-group"><label class="form-label">Klinik Tanı Adı</label><input name="icdName" class="form-control" value="Esansiyel Hipertansiyon Kontrolü" required/></div>' +
      '  <div class="form-group full"><label class="form-label">Şikayet, Anamnez &amp; Fizik Muayene Notu *</label><textarea name="note" class="form-control" rows="3" placeholder="Hastanın şikayetleri, fizik muayene bulguları ve tedavi planı..." required>Genel durum iyi, vital bulgular stabil. Mevcut tedavi planı sürdürüldü.</textarea></div>' +
      '  <div class="form-group full" style="background:#f8fafc;padding:12px;border-radius:12px;border:1px solid #e2e8f0;">' +
      '    <label class="flex-center fw-600 text-sm" style="cursor:pointer;"><input type="checkbox" id="enc-create-rx" style="width:16px;height:16px;"/> Muayene ile birlikte hızlı e-Reçete oluştur</label>' +
      '    <div id="enc-rx-fields" class="form-grid mt-1 hidden">' +
      '      <div class="form-group"><label class="form-label">İlaç Adı</label><input name="medName" class="form-control" placeholder="Örn: Parol 500 mg Tablet"/></div>' +
      '      <div class="form-group"><label class="form-label">Kullanım Sıklığı</label><input name="medFreq" class="form-control" value="2x1 Tok • 10 Gün"/></div>' +
      '    </div>' +
      '  </div>' +
      '</form>';

    const footer =
      '<button type="button" class="btn btn-secondary" id="enc-cancel">Kapat</button>' +
      '<button type="submit" form="encounter-form" class="btn btn-primary">' + LuminaIcons.get('check', 15) + ' Muayeneyi Tamamla &amp; Kaydet</button>';

    LuminaUI.openModal('Klinik Muayene Workspace', body, footer, { large: true });
    document.getElementById('enc-cancel').addEventListener('click', LuminaUI.closeModal);

    const rxToggle = document.getElementById('enc-create-rx');
    const rxFields = document.getElementById('enc-rx-fields');
    rxToggle.addEventListener('change', function () {
      rxFields.classList.toggle('hidden', !rxToggle.checked);
    });

    document.getElementById('encounter-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const fd = new FormData(e.target);

      patient.vitals.push({
        date: '12 Ara',
        bpSys: Number(fd.get('bpSys')),
        bpDia: Number(fd.get('bpDia')),
        hr: Number(fd.get('hr')),
        spo2: lastV.spo2 || 98,
        temp: Number(fd.get('temp')),
        glucose: lastV.glucose || 95
      });
      patient.lastVisit = state.selectedDate;
      patient.notes.unshift({
        date: '12.12.2026',
        author: state.settings.doctorName,
        text: '[' + String(fd.get('icdCode')).trim() + ' - ' + String(fd.get('icdName')).trim() + '] ' + String(fd.get('note')).trim()
      });

      if (appt) {
        appt.status = 'Tamamlandı';
      }

      if (rxToggle.checked && String(fd.get('medName') || '').trim()) {
        state.prescriptions.unshift({
          id: LuminaStore.uid('rx'),
          code: 'RX-' + Math.floor(1000 + Math.random() * 8999) + 'L',
          patientId: patient.id,
          doctorId: state.doctors[0].id,
          date: state.selectedDate,
          diagnosisCode: String(fd.get('icdCode')).trim(),
          diagnosisName: String(fd.get('icdName')).trim(),
          status: 'Aktif',
          validUntil: '2027-01-12',
          medications: [{
            name: String(fd.get('medName')).trim(),
            dosage: 'Standart Doz',
            frequency: String(fd.get('medFreq')).trim(),
            duration: '14 Gün',
            note: 'Muayene reçetesi'
          }]
        });
      }

      LuminaStore.save();
      LuminaUI.closeModal();
      LuminaUI.toast(patient.name + ' muayenesi başarıyla tamamlandı.', 'success');
      window.LuminaApp.refreshCurrentView();
    });
  }

  return {
    render: render,
    openNewAppointmentModal: openNewAppointmentModal,
    openClinicalEncounterModal: openClinicalEncounterModal
  };
})();
