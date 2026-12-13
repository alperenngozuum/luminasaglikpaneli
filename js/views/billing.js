/**
 * Lumina Sağlık Paneli - Faturalama & Ödeme Takibi Modülü
 */
window.LuminaViews = window.LuminaViews || {};

window.LuminaViews.billing = (function () {
  let statusFilter = 'Tümü';

  function invoiceTotal(inv) {
    return inv.items.reduce(function (sum, it) { return sum + Number(it.amount || 0); }, 0);
  }

  function render(container) {
    const state = LuminaStore.getState();
    const esc = LuminaUI.esc;

    const list = state.invoices.filter(function (inv) {
      return statusFilter === 'Tümü' || inv.status === statusFilter;
    });

    const paidSum = state.invoices.filter(function (i) { return i.status === 'Ödendi'; }).reduce(function (s, i) { return s + invoiceTotal(i); }, 0);
    const pendingSum = state.invoices.filter(function (i) { return i.status !== 'Ödendi'; }).reduce(function (s, i) { return s + invoiceTotal(i); }, 0);
    const totalSum = paidSum + pendingSum || 1;
    const rate = Math.round((paidSum / totalSum) * 100);

    container.innerHTML =
      '<div class="page-header">' +
      '  <div>' +
      '    <h2 class="page-heading">Faturalama &amp; Finans Yönetimi</h2>' +
      '    <p class="page-subtitle">Poliklinik tahsilatları, SGK / özel sigorta faturaları ve makbuz çıktıları</p>' +
      '  </div>' +
      '  <div class="header-controls">' +
      '    <button type="button" class="btn btn-secondary btn-sm" id="bill-export-csv">' + LuminaIcons.get('download', 15) + ' CSV İndir</button>' +
      '    <button type="button" class="btn btn-primary btn-sm" id="bill-new-btn">' + LuminaIcons.get('plus', 15) + ' Yeni Fatura Oluştur</button>' +
      '  </div>' +
      '</div>' +

      '<div class="kpi-strip">' +
      '  <div class="kpi-mini">' +
      '    <div><div class="kpi-mini-label">Tahsil Edilen</div><div class="kpi-mini-value">' + LuminaUI.formatCurrency(paidSum) + '</div><div class="kpi-mini-sub">Aralık dönemi gelir</div></div>' +
      '    <div class="kpi-icon-box teal">' + LuminaIcons.get('billing', 20) + '</div>' +
      '  </div>' +
      '  <div class="kpi-mini">' +
      '    <div><div class="kpi-mini-label">Bekleyen Bakiye</div><div class="kpi-mini-value">' + LuminaUI.formatCurrency(pendingSum) + '</div><div class="kpi-mini-sub">Tahsilat bekleyen işlemler</div></div>' +
      '    <div class="kpi-icon-box amber">' + LuminaIcons.get('alert', 20) + '</div>' +
      '  </div>' +
      '  <div class="kpi-mini">' +
      '    <div><div class="kpi-mini-label">Tahsilat Oranı</div><div class="kpi-mini-value">%' + rate + '</div><div class="kpi-mini-sub">Toplam faturalar içinde</div></div>' +
      '    <div class="kpi-icon-box blue">' + LuminaIcons.get('check', 20) + '</div>' +
      '  </div>' +
      '  <div class="kpi-mini">' +
      '    <div><div class="kpi-mini-label">Toplam İşlem</div><div class="kpi-mini-value">' + state.invoices.length + '</div><div class="kpi-mini-sub">e-Arşiv / Sigorta faturası</div></div>' +
      '    <div class="kpi-icon-box blue">' + LuminaIcons.get('clipboard', 20) + '</div>' +
      '  </div>' +
      '</div>' +

      '<div class="filter-toolbar">' +
      '  <div class="filter-tabs">' +
           ['Tümü', 'Ödendi', 'Bekliyor', 'Kısmi'].map(function (st) {
             return '<button type="button" class="filter-tab' + (statusFilter === st ? ' active' : '') + '" data-bill-st="' + esc(st) + '">' + esc(st) + '</button>';
           }).join('') +
      '  </div>' +
      '</div>' +

      '<div class="card"><div class="table-wrap"><table class="data-table">' +
      '<thead><tr><th>Fatura</th><th>Hasta</th><th>Hizmet Kalemleri</th><th>Ödeme Kanalı</th><th>Tutar</th><th>Durum</th><th style="text-align:right">İşlemler</th></tr></thead>' +
      '<tbody>' +
      list.map(function (inv) {
        const p = LuminaStore.findPatient(inv.patientId);
        const total = invoiceTotal(inv);
        return (
          '<tr>' +
          '  <td style="white-space:nowrap"><div class="fw-700" style="font-family:monospace">' + esc(inv.no) + '</div><div class="text-xs text-muted">' + esc(inv.date) + '</div></td>' +
          '  <td><div class="patient-cell">' + LuminaUI.avatarHtml(p.name, p.avatarHue, 'avatar-sm') + '<span class="patient-cell-name">' + esc(p.name) + '</span></div></td>' +
          '  <td class="text-xs text-muted" style="max-width:200px">' + esc(inv.items.map(function (it) { return it.desc; }).join(', ')) + '</td>' +
          '  <td><span class="chip">' + esc(inv.method) + '</span></td>' +
          '  <td class="fw-700" style="white-space:nowrap">' + LuminaUI.formatCurrency(total) + '</td>' +
          '  <td>' + LuminaUI.statusBadge(inv.status) + '</td>' +
          '  <td style="text-align:right">' +
          '    <div class="flex-center" style="justify-content:flex-end;">' +
                 (inv.status !== 'Ödendi' ? '<button type="button" class="btn btn-teal btn-xs" data-bill-pay="' + esc(inv.id) + '">Ödeme Al</button>' : '') +
          '      <button type="button" class="btn btn-soft btn-xs" data-bill-view="' + esc(inv.id) + '">' + LuminaIcons.get('printer', 13) + ' Makbuz</button>' +
          '    </div>' +
          '  </td>' +
          '</tr>'
        );
      }).join('') +
      '</tbody></table></div></div>';

    document.getElementById('bill-new-btn').addEventListener('click', openNewInvoiceModal);
    document.getElementById('bill-export-csv').addEventListener('click', function () {
      const lines = ['Fatura No,Hasta,Tarih,Odeme Kanali,Tutar,Durum'];
      list.forEach(function (inv) {
        const p = LuminaStore.findPatient(inv.patientId);
        lines.push([inv.no, p.name, inv.date, inv.method, invoiceTotal(inv), inv.status].map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','));
      });
      LuminaUI.downloadFile('lumina-faturalar.csv', '\uFEFF' + lines.join('\n'), 'text/csv;charset=utf-8');
      LuminaUI.toast('Fatura listesi CSV olarak indirildi.', 'success');
    });
    container.querySelectorAll('[data-bill-st]').forEach(function (b) {
      b.addEventListener('click', function () {
        statusFilter = b.getAttribute('data-bill-st');
        render(container);
      });
    });
    container.querySelectorAll('[data-bill-pay]').forEach(function (b) {
      b.addEventListener('click', function () {
        const inv = state.invoices.find(function (x) { return x.id === b.getAttribute('data-bill-pay'); });
        if (!inv) return;
        inv.status = 'Ödendi';
        LuminaStore.save();
        LuminaUI.toast(inv.no + ' numaralı fatura tahsil edildi.', 'success');
        render(container);
      });
    });
    container.querySelectorAll('[data-bill-view]').forEach(function (b) {
      b.addEventListener('click', function () {
        openInvoicePreviewModal(b.getAttribute('data-bill-view'));
      });
    });
  }

  function openNewInvoiceModal() {
    const state = LuminaStore.getState();
    const esc = LuminaUI.esc;
    const body =
      '<form id="new-inv-form" class="form-grid">' +
      '  <div class="form-group"><label class="form-label">Hasta *</label><select name="patientId" class="form-control">' +
           state.patients.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.name) + '</option>'; }).join('') +
      '  </select></div>' +
      '  <div class="form-group"><label class="form-label">Ödeme Kanalı</label><select name="method" class="form-control"><option>Kredi Kartı</option><option>Özel Sigorta</option><option>SGK + Tamamlayıcı</option><option>Nakit</option></select></div>' +
      '  <div class="form-group"><label class="form-label">Hizmet Kalemi *</label><input name="desc1" class="form-control" value="Uzman Hekim Muayenesi" required/></div>' +
      '  <div class="form-group"><label class="form-label">Tutar (₺) *</label><input type="number" name="amt1" class="form-control" value="1850" min="50" required/></div>' +
      '  <div class="form-group"><label class="form-label">Ek Tetkik / İşlem (opsiyonel)</label><input name="desc2" class="form-control" placeholder="Örn: Laboratuvar Kan Paneli"/></div>' +
      '  <div class="form-group"><label class="form-label">Ek Tutar (₺)</label><input type="number" name="amt2" class="form-control" value="0" min="0"/></div>' +
      '</form>';
    const footer =
      '<button type="button" class="btn btn-secondary" id="ni-cancel">İptal</button>' +
      '<button type="submit" form="new-inv-form" class="btn btn-primary">Fatura Oluştur</button>';

    LuminaUI.openModal('Yeni Fatura Oluştur', body, footer);
    document.getElementById('ni-cancel').addEventListener('click', LuminaUI.closeModal);
    document.getElementById('new-inv-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const items = [{ desc: String(fd.get('desc1')).trim(), amount: Number(fd.get('amt1')) }];
      if (String(fd.get('desc2') || '').trim() && Number(fd.get('amt2')) > 0) {
        items.push({ desc: String(fd.get('desc2')).trim(), amount: Number(fd.get('amt2')) });
      }
      const no = 'FTR-2026-' + Math.floor(1000 + Math.random() * 8999);
      state.invoices.unshift({
        id: LuminaStore.uid('inv'),
        no: no,
        patientId: String(fd.get('patientId')),
        date: '12.12.2026',
        method: String(fd.get('method')),
        status: 'Bekliyor',
        items: items
      });
      LuminaStore.save();
      LuminaUI.closeModal();
      LuminaUI.toast('Fatura (' + no + ') oluşturuldu.', 'success');
      window.LuminaApp.refreshCurrentView();
    });
  }

  function openInvoicePreviewModal(invId) {
    const state = LuminaStore.getState();
    const inv = state.invoices.find(function (x) { return x.id === invId; });
    if (!inv) return;
    const p = LuminaStore.findPatient(inv.patientId);
    const total = invoiceTotal(inv);
    const esc = LuminaUI.esc;

    const sheet =
      '<div class="rx-sheet">' +
      '  <div class="rx-header">' +
      '    <div><div class="fw-700" style="font-size:1.1rem">' + esc(state.settings.clinicName) + '</div><div class="text-xs text-muted">Sağlık Hizmeti Fatura / Tahsilat Makbuzu</div></div>' +
      '    <div class="rx-code-box">' + esc(inv.no) + '</div>' +
      '  </div>' +
      '  <div class="patient-meta-grid mb-2" style="grid-template-columns:repeat(3,1fr);">' +
      '    <div><div class="meta-kv-label">Hasta</div><div class="meta-kv-val">' + esc(p.name) + '</div></div>' +
      '    <div><div class="meta-kv-label">Tarih / Kanal</div><div class="meta-kv-val">' + esc(inv.date + ' • ' + inv.method) + '</div></div>' +
      '    <div><div class="meta-kv-label">Durum</div><div class="meta-kv-val">' + esc(inv.status) + '</div></div>' +
      '  </div>' +
      '  <table class="data-table">' +
      '    <thead><tr><th>Hizmet Açıklaması</th><th style="text-align:right">Tutar</th></tr></thead>' +
      '    <tbody>' +
           inv.items.map(function (it) {
             return '<tr><td>' + esc(it.desc) + '</td><td style="text-align:right" class="fw-600">' + LuminaUI.formatCurrency(it.amount) + '</td></tr>';
           }).join('') +
      '    <tr><td class="fw-700">GENEL TOPLAM (KDV Dahil)</td><td style="text-align:right;font-size:1.05rem" class="fw-700">' + LuminaUI.formatCurrency(total) + '</td></tr>' +
      '    </tbody>' +
      '  </table>' +
      '</div>';

    const footer =
      '<button type="button" class="btn btn-secondary" id="inv-p-close">Kapat</button>' +
      '<button type="button" class="btn btn-primary" id="inv-p-print">' + LuminaIcons.get('printer', 15) + ' Yazdır / PDF</button>';

    LuminaUI.openModal('Fatura Makbuzu — ' + inv.no, sheet, footer);
    document.getElementById('inv-p-close').addEventListener('click', LuminaUI.closeModal);
    document.getElementById('inv-p-print').addEventListener('click', function () {
      LuminaUI.printDocument(sheet);
    });
  }

  return { render: render };
})();
