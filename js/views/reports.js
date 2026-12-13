/**
 * Lumina Sağlık Paneli - Tıbbi Raporlar & Klinik Analitik Modülü
 */
window.LuminaViews = window.LuminaViews || {};

window.LuminaViews.reports = (function () {
  let categoryFilter = 'Tümü';

  function render(container) {
    const state = LuminaStore.getState();
    const esc = LuminaUI.esc;

    const list = state.reports.filter(function (r) {
      return categoryFilter === 'Tümü' || r.category === categoryFilter;
    });

    const critCount = state.reports.filter(function (r) { return r.status === 'Kritik İnceleme'; }).length;
    const readyCount = state.reports.filter(function (r) { return r.status === 'Hazır'; }).length;

    container.innerHTML =
      '<div class="page-header">' +
      '  <div>' +
      '    <h2 class="page-heading">Tıbbi Raporlar &amp; Tetkik Sonuçları</h2>' +
      '    <p class="page-subtitle">Laboratuvar biyobelirteç analizi, radyoloji raporları ve bölüm dağılımı</p>' +
      '  </div>' +
      '  <div class="header-controls">' +
      '    <button type="button" class="btn btn-primary btn-sm" id="rep-new-btn">' + LuminaIcons.get('plus', 15) + ' Yeni Tetkik Raporu</button>' +
      '  </div>' +
      '</div>' +

      '<div class="overview-bottom-grid mb-2">' +
      '  <section class="card">' +
      '    <div class="card-header"><div><h3 class="card-title">Kategori Dağılımı</h3><p class="card-subtitle">Kayıtlı rapor türlerine göre dağılım</p></div></div>' +
      '    <div id="rep-donut-chart"></div>' +
      '  </section>' +
      '  <section class="card" style="display:flex;flex-direction:column;justify-content:space-between;">' +
      '    <div class="card-header"><div><h3 class="card-title">Klinik Özet</h3><p class="card-subtitle">Sonuç onay durumu</p></div></div>' +
      '    <div class="patient-meta-grid" style="grid-template-columns:repeat(3,1fr);">' +
      '      <div><div class="meta-kv-label">Toplam Rapor</div><div class="meta-kv-val" style="font-size:1.35rem">' + state.reports.length + '</div></div>' +
      '      <div><div class="meta-kv-label">Onaylanan</div><div class="meta-kv-val" style="font-size:1.35rem;color:var(--success-text)">' + readyCount + '</div></div>' +
      '      <div><div class="meta-kv-label">Kritik İnceleme</div><div class="meta-kv-val" style="font-size:1.35rem;color:var(--danger-text)">' + critCount + '</div></div>' +
      '    </div>' +
      '    <div class="text-xs text-muted mt-1">Kritik değer içeren raporlar hekim incelemesi sonrası "Hazır" durumuna çekilebilir.</div>' +
      '  </section>' +
      '</div>' +

      '<div class="filter-toolbar">' +
      '  <div class="filter-tabs">' +
           ['Tümü', 'Laboratuvar', 'Kardiyoloji', 'Radyoloji'].map(function (c) {
             return '<button type="button" class="filter-tab' + (categoryFilter === c ? ' active' : '') + '" data-rep-cat="' + esc(c) + '">' + esc(c) + '</button>';
           }).join('') +
      '  </div>' +
      '</div>' +

      '<div class="card"><div class="table-wrap"><table class="data-table">' +
      '<thead><tr><th>Hasta Adı</th><th>Tetkik Türü</th><th>Tarih</th><th>Özet</th><th>Durum</th><th style="text-align:right">İşlem</th></tr></thead>' +
      '<tbody>' +
      list.map(function (r) {
        const p = LuminaStore.findPatient(r.patientId);
        return (
          '<tr>' +
          '  <td><div class="patient-cell">' + LuminaUI.avatarHtml(p.name, p.avatarHue, 'avatar-sm') + '<span class="patient-cell-name">' + esc(p.name) + '</span></div></td>' +
          '  <td><div class="fw-600">' + esc(r.type) + '</div><div class="text-xs text-muted">' + esc(r.category) + '</div></td>' +
          '  <td class="text-muted" style="white-space:nowrap">' + esc(r.date) + '</td>' +
          '  <td class="text-xs text-muted" style="max-width:220px">' + esc(r.summary) + '</td>' +
          '  <td>' + LuminaUI.statusBadge(r.status) + '</td>' +
          '  <td style="text-align:right"><button type="button" class="btn btn-soft btn-xs" data-rep-open="' + esc(r.id) + '">' + LuminaIcons.get('eye', 13) + ' Görüntüle</button></td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table></div></div>';

    const labN = state.reports.filter(function (r) { return r.category === 'Laboratuvar'; }).length;
    const cardN = state.reports.filter(function (r) { return r.category === 'Kardiyoloji'; }).length;
    const radN = state.reports.filter(function (r) { return r.category === 'Radyoloji'; }).length;

    LuminaCharts.renderDonutChart(
      document.getElementById('rep-donut-chart'),
      [
        { label: 'Laboratuvar', value: labN, color: '#2f7cf6' },
        { label: 'Kardiyoloji', value: cardN, color: '#20c9b0' },
        { label: 'Radyoloji', value: radN, color: '#6366f1' }
      ],
      String(state.reports.length),
      'Rapor'
    );

    document.getElementById('rep-new-btn').addEventListener('click', openNewReportModal);
    container.querySelectorAll('[data-rep-cat]').forEach(function (b) {
      b.addEventListener('click', function () {
        categoryFilter = b.getAttribute('data-rep-cat');
        render(container);
      });
    });
    container.querySelectorAll('[data-rep-open]').forEach(function (b) {
      b.addEventListener('click', function () {
        openReportModal(b.getAttribute('data-rep-open'));
      });
    });
  }

  function openReportModal(reportId) {
    const state = LuminaStore.getState();
    const r = state.reports.find(function (x) { return x.id === reportId; });
    if (!r) return;
    const p = LuminaStore.findPatient(r.patientId);
    const d = LuminaStore.findDoctor(r.doctorId);
    const esc = LuminaUI.esc;

    function markerPos(bm) {
      const span = (bm.max - bm.min) || 1;
      const extendedMin = bm.min - span * 0.4;
      const extendedMax = bm.max + span * 0.4;
      const pct = ((bm.value - extendedMin) / (extendedMax - extendedMin)) * 100;
      return Math.max(6, Math.min(94, pct));
    }

    const body =
      '<div class="flex-between mb-2" style="padding-bottom:12px;border-bottom:1px solid #e2e8f0;">' +
      '  <div class="patient-cell">' + LuminaUI.avatarHtml(p.name, p.avatarHue) +
      '    <div><div class="fw-700">' + esc(p.name) + ' • ' + esc(r.type) + '</div><div class="text-xs text-muted">' + esc(r.category) + ' • ' + esc(r.date) + ' • İsteyen: ' + esc(d.name) + '</div></div>' +
      '  </div>' +
         LuminaUI.statusBadge(r.status) +
      '</div>' +
      '<div class="table-wrap mb-2"><table class="data-table">' +
      '<thead><tr><th>Parametre</th><th>Sonuç</th><th>Referans Aralığı</th><th>Görsel Aralık</th><th>Durum</th></tr></thead>' +
      '<tbody>' +
      r.biomarkers.map(function (bm) {
        const badgeCls = bm.status === 'Normal' ? 'badge-success' : 'badge-danger';
        const dotColor = bm.status === 'Normal' ? '#10b981' : '#e11d48';
        return (
          '<tr>' +
          '  <td class="fw-600">' + esc(bm.name) + '</td>' +
          '  <td class="fw-700">' + bm.value + ' <span class="text-xs text-muted">' + esc(bm.unit) + '</span></td>' +
          '  <td class="text-muted">' + bm.min + ' – ' + bm.max + ' ' + esc(bm.unit) + '</td>' +
          '  <td><div class="range-bar"><div class="range-normal-zone"></div><div class="range-marker" style="left:' + markerPos(bm).toFixed(0) + '%;background:' + dotColor + '"></div></div></td>' +
          '  <td><span class="badge ' + badgeCls + '">' + esc(bm.status) + '</span></td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table></div>' +
      '<div class="form-group">' +
      '  <label class="form-label">Hekim Yorumu ve Değerlendirme</label>' +
      '  <textarea id="rep-doctor-note" class="form-control" rows="2">' + esc(r.doctorNote || '') + '</textarea>' +
      '</div>';

    const footer =
      (r.status === 'Kritik İnceleme' ? '<button type="button" class="btn btn-teal btn-sm" id="rep-approve-btn">' + LuminaIcons.get('check', 14) + ' İncelendi &amp; Onayla</button>' : '') +
      '<button type="button" class="btn btn-secondary btn-sm" id="rep-print-btn">' + LuminaIcons.get('printer', 14) + ' Yazdır</button>' +
      '<button type="button" class="btn btn-primary btn-sm" id="rep-save-note">Yorumu Kaydet</button>';

    LuminaUI.openModal('Tıbbi Rapor İnceleme', body, footer, { large: true });

    const approveBtn = document.getElementById('rep-approve-btn');
    if (approveBtn) {
      approveBtn.addEventListener('click', function () {
        r.status = 'Hazır';
        LuminaStore.save();
        LuminaUI.toast('Rapor onaylandı.', 'success');
        openReportModal(r.id);
        window.LuminaApp.refreshCurrentView();
      });
    }

    document.getElementById('rep-save-note').addEventListener('click', function () {
      r.doctorNote = document.getElementById('rep-doctor-note').value.trim();
      LuminaStore.save();
      LuminaUI.closeModal();
      LuminaUI.toast('Hekim değerlendirmesi rapora kaydedildi.', 'success');
      window.LuminaApp.refreshCurrentView();
    });

    document.getElementById('rep-print-btn').addEventListener('click', function () {
      const printable =
        '<div class="rx-sheet">' +
        '  <h2>' + esc(state.settings.clinicName) + ' — Tıbbi Tetkik Raporu</h2>' +
        '  <p><b>Hasta:</b> ' + esc(p.name) + ' (' + esc(p.fileNo) + ') | <b>Tetkik:</b> ' + esc(r.type) + ' | <b>Tarih:</b> ' + esc(r.date) + '</p>' +
        '  <hr/>' +
        '  <table style="width:100%;border-collapse:collapse;margin:14px 0;" border="1" cellpadding="6">' +
        '    <tr><th>Parametre</th><th>Değer</th><th>Referans</th><th>Durum</th></tr>' +
             r.biomarkers.map(function (b) { return '<tr><td>' + esc(b.name) + '</td><td>' + b.value + ' ' + esc(b.unit) + '</td><td>' + b.min + ' - ' + b.max + '</td><td>' + esc(b.status) + '</td></tr>'; }).join('') +
        '  </table>' +
        '  <p><b>Hekim Notu:</b> ' + esc(r.doctorNote) + '</p>' +
        '</div>';
      LuminaUI.printDocument(printable);
    });
  }

  function openNewReportModal() {
    const state = LuminaStore.getState();
    const esc = LuminaUI.esc;
    const body =
      '<form id="new-report-form" class="form-grid">' +
      '  <div class="form-group"><label class="form-label">Hasta *</label><select name="patientId" class="form-control">' +
           state.patients.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.name) + '</option>'; }).join('') +
      '  </select></div>' +
      '  <div class="form-group"><label class="form-label">Kategori</label><select name="category" class="form-control"><option>Laboratuvar</option><option>Kardiyoloji</option><option>Radyoloji</option></select></div>' +
      '  <div class="form-group full"><label class="form-label">Tetkik Adı *</label><input name="type" class="form-control" placeholder="Örn: Tiroid &amp; Vitamin D Paneli" required/></div>' +
      '  <div class="form-group"><label class="form-label">Ana Parametre Adı</label><input name="bmName" class="form-control" value="25-OH Vitamin D" required/></div>' +
      '  <div class="form-group"><label class="form-label">Değer &amp; Birim</label><div class="flex-center"><input type="number" step="0.1" name="bmVal" class="form-control" value="28.4" required/><input name="bmUnit" class="form-control" value="ng/mL" required/></div></div>' +
      '  <div class="form-group"><label class="form-label">Referans Alt Sınır</label><input type="number" step="0.1" name="bmMin" class="form-control" value="20" required/></div>' +
      '  <div class="form-group"><label class="form-label">Referans Üst Sınır</label><input type="number" step="0.1" name="bmMax" class="form-control" value="100" required/></div>' +
      '  <div class="form-group full"><label class="form-label">Klinik Özet / Hekim Notu</label><textarea name="note" class="form-control" rows="2" placeholder="Sonuç değerlendirmesi..."></textarea></div>' +
      '</form>';
    const footer =
      '<button type="button" class="btn btn-secondary" id="nr-cancel">İptal</button>' +
      '<button type="submit" form="new-report-form" class="btn btn-primary">Raporu Sisteme Ekle</button>';

    LuminaUI.openModal('Yeni Tıbbi Rapor Ekle', body, footer);
    document.getElementById('nr-cancel').addEventListener('click', LuminaUI.closeModal);
    document.getElementById('new-report-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const val = Number(fd.get('bmVal'));
      const minV = Number(fd.get('bmMin'));
      const maxV = Number(fd.get('bmMax'));
      const bmStatus = val < minV ? 'Düşük' : val > maxV ? 'Yüksek' : 'Normal';
      state.reports.unshift({
        id: LuminaStore.uid('r'),
        patientId: String(fd.get('patientId')),
        doctorId: state.doctors[0].id,
        type: String(fd.get('type')).trim(),
        category: String(fd.get('category')),
        date: '12.12.2026',
        status: bmStatus === 'Normal' ? 'Hazır' : 'Kritik İnceleme',
        summary: String(fd.get('note') || 'Yeni tetkik sonucu sisteme işlendi.').trim(),
        doctorNote: String(fd.get('note') || '').trim(),
        biomarkers: [
          { name: String(fd.get('bmName')).trim(), value: val, unit: String(fd.get('bmUnit')).trim(), min: minV, max: maxV, status: bmStatus }
        ]
      });
      LuminaStore.save();
      LuminaUI.closeModal();
      LuminaUI.toast('Yeni tıbbi rapor eklendi.', 'success');
      window.LuminaApp.refreshCurrentView();
    });
  }

  return {
    render: render,
    openReportModal: openReportModal,
    openNewReportModal: openNewReportModal
  };
})();
