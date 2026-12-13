/**
 * Lumina Sağlık Paneli - Ortak Arayüz Bileşenleri (Modal, Drawer, Toast, Avatar, Rozet)
 */
window.LuminaUI = (function () {
  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initials(name) {
    const parts = String(name || 'L S').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function avatarHtml(name, hue, sizeClass) {
    const color = hue || '#2f7cf6';
    const cls = sizeClass ? 'avatar ' + sizeClass : 'avatar';
    const init = esc(initials(name));
    return (
      '<div class="' + cls + '" style="background: linear-gradient(135deg, ' + esc(color) + '22, ' + esc(color) + '44); color: ' + esc(color) + ';">' +
      '<span>' + init + '</span>' +
      '</div>'
    );
  }

  const BADGE_MAP = {
    'Onaylandı': 'badge-success',
    'Tamamlandı': 'badge-success',
    'Aktif': 'badge-success',
    'Aktif Takip': 'badge-success',
    'Hazır': 'badge-success',
    'Ödendi': 'badge-success',
    'Eczaneden Alındı': 'badge-info',
    'Beklemede': 'badge-warning',
    'Bekliyor': 'badge-warning',
    'Yenileme Bekliyor': 'badge-warning',
    'Kısmi': 'badge-warning',
    'İptal': 'badge-danger',
    'Kritik Takip': 'badge-danger',
    'Kritik İnceleme': 'badge-danger',
    'Yatan Hasta': 'badge-info',
    'Süresi Doldu': 'badge-neutral'
  };

  function statusBadge(status) {
    const cls = BADGE_MAP[status] || 'badge-neutral';
    return '<span class="badge ' + cls + '"><span class="badge-dot"></span>' + esc(status) + '</span>';
  }

  function formatCurrency(val) {
    return '₺' + Number(val || 0).toLocaleString('tr-TR');
  }

  function formatDateTr(iso) {
    if (!iso) return '';
    const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    const parts = iso.split('-');
    if (parts.length !== 3) return iso;
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    return d + ' ' + (months[m] || parts[1]) + ' ' + parts[0];
  }

  function toast(message, type) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const t = document.createElement('div');
    t.className = 'toast ' + (type || 'success');
    const iconName = type === 'danger' ? 'alert' : type === 'warning' ? 'alert' : 'check';
    t.innerHTML = '<span>' + LuminaIcons.get(iconName, 16) + '</span><span>' + esc(message) + '</span>';
    container.appendChild(t);
    setTimeout(function () {
      t.style.opacity = '0';
      t.style.transform = 'translateY(8px)';
      t.style.transition = '0.2s ease';
      setTimeout(function () { t.remove(); }, 220);
    }, 2400);
  }

  function openModal(title, bodyHtml, footerHtml, opts) {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.style.zIndex = '95';
    const large = opts && opts.large ? ' modal-lg' : '';
    root.innerHTML =
      '<div class="modal-card' + large + '">' +
      '  <div class="modal-header">' +
      '    <h3 class="modal-title">' + esc(title) + '</h3>' +
      '    <button type="button" class="icon-btn" id="modal-close-x" aria-label="Kapat">' + LuminaIcons.get('close', 18) + '</button>' +
      '  </div>' +
      '  <div class="modal-body">' + bodyHtml + '</div>' +
      (footerHtml ? '  <div class="modal-footer">' + footerHtml + '</div>' : '') +
      '</div>';
    root.classList.remove('hidden');
    LuminaIcons.hydrate(root);

    const closeBtn = document.getElementById('modal-close-x');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    root.onclick = function (e) {
      if (e.target === root) closeModal();
    };
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.classList.add('hidden');
    root.innerHTML = '';
  }

  function openDrawer(title, bodyHtml, footerHtml) {
    const root = document.getElementById('drawer-root');
    if (!root) return;
    root.style.zIndex = '75';
    root.innerHTML =
      '<div class="drawer-panel">' +
      '  <div class="modal-header">' +
      '    <h3 class="modal-title">' + esc(title) + '</h3>' +
      '    <button type="button" class="icon-btn" id="drawer-close-x" aria-label="Kapat">' + LuminaIcons.get('close', 18) + '</button>' +
      '  </div>' +
      '  <div class="modal-body">' + bodyHtml + '</div>' +
      (footerHtml ? '  <div class="modal-footer">' + footerHtml + '</div>' : '') +
      '</div>';
    root.classList.remove('hidden');
    LuminaIcons.hydrate(root);

    const closeBtn = document.getElementById('drawer-close-x');
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    root.onclick = function (e) {
      if (e.target === root) closeDrawer();
    };
  }

  function closeDrawer() {
    const root = document.getElementById('drawer-root');
    if (!root) return;
    root.classList.add('hidden');
    root.innerHTML = '';
  }

  function printDocument(htmlContent) {
    const printRoot = document.getElementById('print-root');
    if (!printRoot) return;
    printRoot.innerHTML = htmlContent;
    window.print();
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  return {
    esc: esc,
    initials: initials,
    avatarHtml: avatarHtml,
    statusBadge: statusBadge,
    formatCurrency: formatCurrency,
    formatDateTr: formatDateTr,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    printDocument: printDocument,
    downloadFile: downloadFile
  };
})();
