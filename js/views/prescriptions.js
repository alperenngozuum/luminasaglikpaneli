/**
 * Lumina Sağlık Paneli - e-Reçete & İlaç Takip Modülü
 */
window.LuminaViews = window.LuminaViews || {};

window.LuminaViews.prescriptions = (function () {
  let filterStatus = 'Tümü';
  let searchTerm = '';

  const MED_PRESETS = [
    { name: 'Parol 500 mg Tablet', dosage: '500 mg', freq: '3x1 Tok', dur: '7 Gün' },
    { name: 'Augmentin BID 1000 mg Tablet', dosage: '1000 mg', freq: '2x1 Tok', dur: '10 Gün', allergen: 'Penisilin' },
    { name: 'Coraspin 100 mg Enterik Tablet', dosage: '100 mg', freq: '1x1 Öğle', dur: '30 Gün', allergen: 'Aspirin' },
    { name: 'Beloc Zok 50 mg Tablet', dosage: '50 mg', freq: '1x1 Sabah', dur: '30 Gün' },
    { name: 'Glucophage 1000 mg Film Tablet', dosage: '1000 mg', freq: '2x1 Tok', dur: '30 Gün' },
    { name: 'Ventolin İnhaler 100 mcg', dosage: '100 mcg', freq: 'Lüzum Halinde 2 Puf', dur: '30 Gün' },
    { name: 'Majezik 100 mg Film Tablet', dosage: '100 mg', freq: '2x1 Tok', dur: '5 Gün' }
  ];

  function render(container) {
    const state = LuminaStore.getState();
    const esc = LuminaUI.esc;

    const list = state.prescriptions.filter(function (rx) {
      const p = LuminaStore.findPatient(rx.patientId);
      const q = searchTerm.trim().toLowerCase();
      const matchQ = !q || rx.code.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || rx.diagnosisName.toLowerCase().includes(q) || rx.medications.some(function (m) { return m.name.toLowerCase().includes(q); });
      const matchSt = filterStatus === 'Tümü' || rx.status === filterStatus;
      return matchQ && matchSt;
    });

    const activeCount = state.prescriptions.filter(function (r) { return r.status === 'Aktif'; }).length;
    const refillCount = state.prescriptions.filter(function (r) { return r.status === 'Yenileme Bekliyor'; }).length;
    const dispensedCount = state.prescriptions.filter(function (r) { return r.status === 'Eczaneden Alındı'; }).length;

    container.innerHTML =
      '<div class="page-header">' +
      '  <div>' +
      '    <h2 class="page-heading">e-Reçete &amp; İlaç Yönetimi</h2>' +
      '    <p class="page-subtitle">Alerji etkileşim kontrolü, ICD-10 tanı bazlı reçete yazımı ve karekodlu belge çıktısı</p>' +
      '  </div>' +
      '  <div class="header-controls">' +
      '    <button type="button" class="btn btn-primary btn-sm" id="rx-new-btn">' + LuminaIcons.get('plus', 15) + ' Yeni e-Reçete Yaz</button>' +
      '  </div>' +
      '</div>' +

      '<div class="kpi-strip">' +
      '  <div class="kpi-mini">' +
      '    <div><div class="kpi-mini-label">Toplam e-Reçete</div><div class="kpi-mini-value">' + state.prescriptions.length + '</div><div class="kpi-mini-sub">Medula / e-Nabız uyumlu</div></div>' +
      '    <div class="kpi-icon-box blue">' + LuminaIcons.get('prescriptions', 20) + '</div>' +
      '  </div>' +
      '  <div class="kpi-mini">' +
      '    <div><div class="kpi-mini-label">Aktif Reçete</div><div class="kpi-mini-value">' + activeCount + '</div><div class="kpi-mini-sub">Geçerlilik süresi devam ediyor</div></div>' +
      '    <div class="kpi-icon-box teal">' + LuminaIcons.get('pill', 20) + '</div>' +
      '  </div>' +
      '  <div class="kpi-mini">' +
      '    <div><div class="kpi-mini-label">Yenileme Talebi</div><div class="kpi-mini-value">' + refillCount + '</div><div class="kpi-mini-sub">Kronik ilaç onayı bekliyor</div></div>' +
      '    <div class="kpi-icon-box amber">' + LuminaIcons.get('refresh', 20) + '</div>' +
      '  </div>' +
      '  <div class="kpi-mini">' +
      '    <div><div class="kpi-mini-label">Eczaneden Alınan</div><div class="kpi-mini-value">' + dispensedCount + '</div><div class="kpi-mini-sub">Teslimatı tamamlandı</div></div>' +
      '    <div class="kpi-icon-box blue">' + LuminaIcons.get('check', 20) + '</div>' +
      '  </div>' +
      '</div>' +

      '<div class="filter-toolbar">' +
      '  <div class="filter-tabs">' +
           ['Tümü', 'Aktif', 'Yenileme Bekliyor', 'Eczaneden Alındı'].map(function (st) {
             return '<button type="button" class="filter-tab' + (filterStatus === st ? ' active' : '') + '" data-rx-st="' + esc(st) + '">' + esc(st) + '</button>';
           }).join('') +
      '  </div>' +
      '  <div class="filter-right">' +
      '    <input id="rx-search-input" type="search" class="input-control" placeholder="Reçete kodu, hasta veya ilaç..." value="' + esc(searchTerm) + '" style="width:240px"/>' +
      '  </div>' +
      '</div>' +

      '<div class="card"><div class="table-wrap"><table class="data-table">' +
      '<thead><tr><th>Reçete</th><th>Hasta</th><th>Tanı</th><th>İlaçlar</th><th>Durum</th><th style="text-align:right">İşlem</th></tr></thead>' +
      '<tbody>' +
      (list.length ? list.map(function (rx) {
        const p = LuminaStore.findPatient(rx.patientId);
        return (
          '<tr>' +
          '  <td><div class="fw-700" style="font-family:monospace;white-space:nowrap">' + esc(rx.code) + '</div><div class="text-xs text-muted">' + esc(LuminaUI.formatDateTr(rx.date)) + '</div></td>' +
          '  <td><div class="patient-cell">' + LuminaUI.avatarHtml(p.name, p.avatarHue, 'avatar-sm') + '<div><div class="patient-cell-name">' + esc(p.name) + '</div><div class="text-xs text-muted">' + esc(p.fileNo) + '</div></div></div></td>' +
          '  <td style="max-width:190px;"><span class="chip">' + esc(rx.diagnosisCode) + '</span> <span class="text-xs">' + esc(rx.diagnosisName) + '</span></td>' +
          '  <td style="min-width:200px;">' + rx.medications.map(function (m) { return '<div class="text-xs" style="line-height:1.45;">• <b>' + esc(m.name) + '</b> (' + esc(m.frequency) + ')</div>'; }).join('') + '</td>' +
          '  <td>' + LuminaUI.statusBadge(rx.status) + '</td>' +
          '  <td style="text-align:right">' +
          '    <div class="flex-center" style="justify-content:flex-end;">' +
                 (rx.status === 'Yenileme Bekliyor' ? '<button type="button" class="btn btn-teal btn-xs" data-rx-refill="' + esc(rx.id) + '">Yenile</button>' : '') +
                 (rx.status === 'Aktif' ? '<button type="button" class="btn btn-secondary btn-xs" data-rx-dispense="' + esc(rx.id) + '">Teslim Edildi</button>' : '') +
          '      <button type="button" class="btn btn-soft btn-xs" data-rx-preview="' + esc(rx.id) + '">' + LuminaIcons.get('printer', 13) + ' Önizle</button>' +
          '    </div>' +
          '  </td>' +
          '</tr>'
        );
      }).join('') : '<tr><td colspan="6" class="empty-state">Eşleşen e-Reçete bulunamadı.</td></tr>') +
      '</tbody></table></div></div>';

    document.getElementById('rx-new-btn').addEventListener('click', function () {
      openNewPrescriptionModal();
    });

    container.querySelectorAll('[data-rx-st]').forEach(function (b) {
      b.addEventListener('click', function () {
        filterStatus = b.getAttribute('data-rx-st');
        render(container);
      });
    });

    document.getElementById('rx-search-input').addEventListener('input', function (e) {
      searchTerm = e.target.value;
      render(container);
    });

    container.querySelectorAll('[data-rx-preview]').forEach(function (b) {
      b.addEventListener('click', function () {
        openPrescriptionPreviewModal(b.getAttribute('data-rx-preview'));
      });
    });

    container.querySelectorAll('[data-rx-refill]').forEach(function (b) {
      b.addEventListener('click', function () {
        const rx = state.prescriptions.find(function (x) { return x.id === b.getAttribute('data-rx-refill'); });
        if (!rx) return;
        rx.status = 'Aktif';
        rx.date = state.selectedDate;
        rx.code = 'RX-' + Math.floor(1000 + Math.random() * 8999) + 'Y';
        LuminaStore.save();
        LuminaUI.toast('Reçete yenilendi ve hastaya bildirildi (' + rx.code + ').', 'success');
        render(container);
      });
    });

    container.querySelectorAll('[data-rx-dispense]').forEach(function (b) {
      b.addEventListener('click', function () {
        const rx = state.prescriptions.find(function (x) { return x.id === b.getAttribute('data-rx-dispense'); });
        if (!rx) return;
        rx.status = 'Eczaneden Alındı';
        LuminaStore.save();
        LuminaUI.toast(rx.code + ' eczaneden teslim alındı olarak işaretlendi.', 'info');
        render(container);
      });
    });
  }

  function openNewPrescriptionModal(preselectedPatientId) {
    const state = LuminaStore.getState();
    const esc = LuminaUI.esc;

    let draftMeds = [{ name: 'Beloc Zok 50 mg Tablet', dosage: '50 mg', frequency: '1x1 Sabah', duration: '30 Gün', note: 'Tok karnına' }];

    const body =
      '<form id="new-rx-form">' +
      '  <div class="form-grid mb-2">' +
      '    <div class="form-group"><label class="form-label">Hasta *</label><select id="rx-patient-select" name="patientId" class="form-control">' +
             state.patients.map(function (p) {
               return '<option value="' + esc(p.id) + '"' + (p.id === preselectedPatientId ? ' selected' : '') + '>' + esc(p.name) + ' (' + esc(p.fileNo) + ')</option>';
             }).join('') +
      '    </select></div>' +
      '    <div class="form-group"><label class="form-label">Hekim</label><select name="doctorId" class="form-control">' +
             state.doctors.map(function (d) { return '<option value="' + esc(d.id) + '">' + esc(d.name) + '</option>'; }).join('') +
      '    </select></div>' +
      '    <div class="form-group"><label class="form-label">ICD-10 Kodu *</label><input id="rx-icd-code" name="diagnosisCode" class="form-control" value="I10" list="icd-presets-list" required/>' +
      '      <datalist id="icd-presets-list">' +
      '        <option value="I10">Esansiyel Hipertansiyon</option>' +
      '        <option value="E11">Tip 2 Diyabet</option>' +
      '        <option value="J06.9">Üst Solunum Yolu Enfeksiyonu</option>' +
      '        <option value="G43.1">Auralı Migren</option>' +
      '        <option value="E03.9">Hipotiroidi</option>' +
      '      </datalist>' +
      '    </div>' +
      '    <div class="form-group"><label class="form-label">Tanı Açıklaması *</label><input id="rx-icd-name" name="diagnosisName" class="form-control" value="Esansiyel Hipertansiyon" required/></div>' +
      '  </div>' +
      '  <div id="rx-allergy-alert" class="mb-2"></div>' +
      '  <div class="flex-between mb-1">' +
      '    <span class="fw-700 text-sm">İlaç Listesi</span>' +
      '    <div class="flex-center">' +
      '      <select id="rx-preset-picker" class="select-pill select-compact">' +
      '        <option value="">+ Hazır İlaç Şablonu Ekle...</option>' +
               MED_PRESETS.map(function (m, i) { return '<option value="' + i + '">' + esc(m.name) + '</option>'; }).join('') +
      '      </select>' +
      '      <button type="button" class="btn btn-soft btn-xs" id="rx-add-empty-med">+ Boş Satır</button>' +
      '    </div>' +
      '  </div>' +
      '  <div id="rx-meds-list"></div>' +
      '</form>';

    const footer =
      '<button type="button" class="btn btn-secondary" id="rx-cancel">İptal</button>' +
      '<button type="submit" form="new-rx-form" class="btn btn-primary">' + LuminaIcons.get('check', 15) + ' e-Reçeteyi Onayla &amp; Oluştur</button>';

    LuminaUI.openModal('Yeni e-Reçete Oluştur', body, footer, { large: true });

    function checkAllergies() {
      const pid = document.getElementById('rx-patient-select').value;
      const p = LuminaStore.findPatient(pid);
      const alertBox = document.getElementById('rx-allergy-alert');
      if (!p || !p.allergies.length) {
        alertBox.innerHTML = '';
        return;
      }
      const conflicts = [];
      draftMeds.forEach(function (m) {
        p.allergies.forEach(function (al) {
          const alLow = al.toLowerCase();
          const mLow = m.name.toLowerCase();
          if ((alLow.includes('penisilin') && (mLow.includes('augmentin') || mLow.includes('amoksisilin'))) ||
              (alLow.includes('aspirin') && (mLow.includes('coraspin') || mLow.includes('aspirin')))) {
            conflicts.push(m.name + ' ↔ ' + al);
          }
        });
      });

      alertBox.innerHTML =
        '<div class="badge ' + (conflicts.length ? 'badge-danger' : 'badge-warning') + '" style="width:100%;padding:10px 14px;border-radius:11px;justify-content:flex-start;">' +
        LuminaIcons.get('alert', 16) +
        '<span><b>Hasta Alerjisi:</b> ' + esc(p.allergies.join(', ')) +
        (conflicts.length ? ' — <u style="font-weight:800">KRİTİK ETKİLEŞİM TESPİT EDİLDİ: ' + esc(conflicts.join(', ')) + '</u>' : ' (Seçili ilaçlarla çakışma görünmüyor)') +
        '</span></div>';
    }

    function renderMeds() {
      const wrap = document.getElementById('rx-meds-list');
      wrap.innerHTML = draftMeds.map(function (m, idx) {
        return (
          '<div class="form-grid" style="background:#f8fafc;border:1px solid #e2e8f0;padding:10px;border-radius:11px;margin-bottom:8px;">' +
          '  <div class="form-group"><label class="form-label">İlaç Adı</label><input class="form-control med-field" data-idx="' + idx + '" data-key="name" value="' + esc(m.name) + '" required/></div>' +
          '  <div class="form-group"><label class="form-label">Kullanım Sıklığı</label><input class="form-control med-field" data-idx="' + idx + '" data-key="frequency" value="' + esc(m.frequency) + '" required/></div>' +
          '  <div class="form-group"><label class="form-label">Süre &amp; Doz</label><div class="flex-center"><input class="form-control med-field" data-idx="' + idx + '" data-key="dosage" value="' + esc(m.dosage) + '" placeholder="Doz"/><input class="form-control med-field" data-idx="' + idx + '" data-key="duration" value="' + esc(m.duration) + '" placeholder="Süre"/></div></div>' +
          '  <div class="form-group"><label class="form-label">Not / İşlem</label><div class="flex-center"><input class="form-control med-field" data-idx="' + idx + '" data-key="note" value="' + esc(m.note || '') + '" placeholder="Aç/Tok notu"/><button type="button" class="btn btn-danger-soft btn-xs remove-med-btn" data-idx="' + idx + '">' + LuminaIcons.get('trash', 14) + '</button></div></div>' +
          '</div>'
        );
      }).join('');

      wrap.querySelectorAll('.med-field').forEach(function (inp) {
        inp.addEventListener('input', function () {
          const i = Number(inp.getAttribute('data-idx'));
          const k = inp.getAttribute('data-key');
          draftMeds[i][k] = inp.value;
          if (k === 'name') checkAllergies();
        });
      });

      wrap.querySelectorAll('.remove-med-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (draftMeds.length <= 1) return;
          draftMeds.splice(Number(btn.getAttribute('data-idx')), 1);
          renderMeds();
          checkAllergies();
        });
      });
      checkAllergies();
    }

    renderMeds();

    document.getElementById('rx-patient-select').addEventListener('change', checkAllergies);
    const icdMap = {
      'I10': 'Esansiyel Hipertansiyon',
      'E11': 'Tip 2 Diyabet',
      'J06.9': 'Akut Üst Solunum Yolu Enfeksiyonu',
      'G43.1': 'Auralı Migren',
      'E03.9': 'Hipotiroidi'
    };
    document.getElementById('rx-icd-code').addEventListener('input', function (e) {
      const match = icdMap[e.target.value.trim().toUpperCase()];
      if (match) document.getElementById('rx-icd-name').value = match;
    });
    document.getElementById('rx-preset-picker').addEventListener('change', function (e) {
      if (e.target.value === '') return;
      const preset = MED_PRESETS[Number(e.target.value)];
      draftMeds.push({ name: preset.name, dosage: preset.dosage, frequency: preset.freq, duration: preset.dur, note: '' });
      e.target.value = '';
      renderMeds();
    });
    document.getElementById('rx-add-empty-med').addEventListener('click', function () {
      draftMeds.push({ name: '', dosage: '100 mg', frequency: '1x1 Tok', duration: '14 Gün', note: '' });
      renderMeds();
    });

    document.getElementById('rx-cancel').addEventListener('click', LuminaUI.closeModal);
    document.getElementById('new-rx-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const code = 'RX-' + Math.floor(1000 + Math.random() * 8999) + 'K';
      state.prescriptions.unshift({
        id: LuminaStore.uid('rx'),
        code: code,
        patientId: String(fd.get('patientId')),
        doctorId: String(fd.get('doctorId')),
        date: state.selectedDate,
        diagnosisCode: String(fd.get('diagnosisCode')).trim(),
        diagnosisName: String(fd.get('diagnosisName')).trim(),
        status: 'Aktif',
        validUntil: '2027-01-12',
        medications: draftMeds.filter(function (m) { return m.name.trim(); })
      });
      LuminaStore.save();
      LuminaUI.closeModal();
      LuminaUI.toast('e-Reçete (' + code + ') oluşturuldu.', 'success');
      window.LuminaApp.refreshCurrentView();
    });
  }

  function openPrescriptionPreviewModal(rxId) {
    const state = LuminaStore.getState();
    const rx = state.prescriptions.find(function (x) { return x.id === rxId; });
    if (!rx) return;
    const p = LuminaStore.findPatient(rx.patientId);
    const d = LuminaStore.findDoctor(rx.doctorId);
    const esc = LuminaUI.esc;

    const qrSvg =
      '<svg width="64" height="64" viewBox="0 0 24 24" fill="#0f172a">' +
      '<rect x="2" y="2" width="7" height="7" rx="1"/><rect x="3.5" y="3.5" width="4" height="4" fill="#fff"/><rect x="4.5" y="4.5" width="2" height="2"/>' +
      '<rect x="15" y="2" width="7" height="7" rx="1"/><rect x="16.5" y="3.5" width="4" height="4" fill="#fff"/><rect x="17.5" y="4.5" width="2" height="2"/>' +
      '<rect x="2" y="15" width="7" height="7" rx="1"/><rect x="3.5" y="16.5" width="4" height="4" fill="#fff"/><rect x="4.5" y="17.5" width="2" height="2"/>' +
      '<rect x="11" y="3" width="2" height="4"/><rect x="11" y="9" width="3" height="3"/><rect x="3" y="11" width="5" height="2"/>' +
      '<rect x="15" y="11" width="2" height="4"/><rect x="19" y="11" width="3" height="2"/><rect x="12" y="15" width="4" height="2"/>' +
      '<rect x="18" y="16" width="4" height="6"/><rect x="11" y="19" width="5" height="3"/>' +
      '</svg>';

    const sheetHtml =
      '<div class="rx-sheet">' +
      '  <div class="rx-header">' +
      '    <div>' +
      '      <div class="fw-700" style="font-size:1.1rem">' + esc(state.settings.clinicName) + '</div>' +
      '      <div class="text-xs text-muted">Elektronik Reçete Belgesi (e-Reçete)</div>' +
      '      <div class="text-xs text-muted mt-1">Hekim: <b>' + esc(d.name) + '</b> • Dip. No: ' + esc(state.settings.diplomaNo) + '</div>' +
      '    </div>' +
      '    <div class="flex-center">' +
      '      <div class="rx-code-box">' + esc(rx.code) + '</div>' +
             qrSvg +
      '    </div>' +
      '  </div>' +
      '  <div class="patient-meta-grid meta-grid-4 mb-2">' +
      '    <div><div class="meta-kv-label">Hasta</div><div class="meta-kv-val">' + esc(p.name) + '</div></div>' +
      '    <div><div class="meta-kv-label">T.C. / Dosya</div><div class="meta-kv-val">' + esc(p.tcNo) + '</div></div>' +
      '    <div><div class="meta-kv-label">Tanı</div><div class="meta-kv-val">' + esc(rx.diagnosisCode + ' • ' + rx.diagnosisName) + '</div></div>' +
      '    <div><div class="meta-kv-label">Tarih</div><div class="meta-kv-val">' + esc(LuminaUI.formatDateTr(rx.date)) + '</div></div>' +
      '  </div>' +
      '  <table class="data-table">' +
      '    <thead><tr><th>#</th><th>İlaç Adı</th><th>Doz</th><th>Kullanım Sıklığı</th><th>Süre</th><th>Açıklama</th></tr></thead>' +
      '    <tbody>' +
           rx.medications.map(function (m, i) {
             return '<tr><td>' + (i + 1) + '</td><td class="fw-700">' + esc(m.name) + '</td><td>' + esc(m.dosage) + '</td><td>' + esc(m.frequency) + '</td><td>' + esc(m.duration) + '</td><td class="text-muted">' + esc(m.note || '—') + '</td></tr>';
           }).join('') +
      '    </tbody>' +
      '  </table>' +
      '  <div class="flex-between mt-2 text-xs text-muted" style="padding-top:14px;border-top:1px solid #e2e8f0;">' +
      '    <span>Geçerlilik Sonu: ' + esc(LuminaUI.formatDateTr(rx.validUntil)) + '</span>' +
      '    <span>Elektronik İmza ile Doğrulanmıştır • Lumina Sağlık</span>' +
      '  </div>' +
      '</div>';

    const footer =
      '<button type="button" class="btn btn-secondary" id="rxp-close">Kapat</button>' +
      '<button type="button" class="btn btn-primary" id="rxp-print">' + LuminaIcons.get('printer', 15) + ' Yazdır / PDF</button>';

    LuminaUI.openModal('e-Reçete Önizleme — ' + rx.code, sheetHtml, footer, { large: true });
    document.getElementById('rxp-close').addEventListener('click', LuminaUI.closeModal);
    document.getElementById('rxp-print').addEventListener('click', function () {
      LuminaUI.printDocument(sheetHtml);
    });
  }

  return {
    render: render,
    openNewPrescriptionModal: openNewPrescriptionModal,
    openPrescriptionPreviewModal: openPrescriptionPreviewModal
  };
})();
