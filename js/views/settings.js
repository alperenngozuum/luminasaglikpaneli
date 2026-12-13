/**
 * Lumina Sağlık Paneli - Sistem Ayarları, Tema & Veri Yedekleme Modülü
 */
window.LuminaViews = window.LuminaViews || {};

window.LuminaViews.settings = (function () {
  let activeTab = 'profile'; // 'profile' | 'workflow' | 'appearance'

  function render(container) {
    const state = LuminaStore.getState();
    const s = state.settings;
    const esc = LuminaUI.esc;

    let panelHtml = '';
    if (activeTab === 'profile') {
      panelHtml =
        '<form id="settings-profile-form">' +
        '  <h3 class="card-title mb-1">Hekim &amp; Klinik Profili</h3>' +
        '  <p class="card-subtitle mb-2">Üst bar, e-Reçete ve faturalarda görünen hekim/kurum bilgilerini düzenleyin.</p>' +
        '  <div class="form-grid">' +
        '    <div class="form-group"><label class="form-label">Hekim Adı &amp; Unvan</label><input name="doctorName" class="form-control" value="' + esc(s.doctorName) + '" required/></div>' +
        '    <div class="form-group"><label class="form-label">Branş / Uzmanlık</label><input name="specialty" class="form-control" value="' + esc(s.specialty) + '" required/></div>' +
        '    <div class="form-group"><label class="form-label">Diploma / Sicil No</label><input name="diplomaNo" class="form-control" value="' + esc(s.diplomaNo) + '" required/></div>' +
        '    <div class="form-group"><label class="form-label">Kurum / Klinik Adı</label><input name="clinicName" class="form-control" value="' + esc(s.clinicName) + '" required/></div>' +
        '    <div class="form-group"><label class="form-label">Çalışma Saatleri &amp; Oda</label><input name="clinicRoom" class="form-control" value="' + esc(s.clinicRoom) + '"/></div>' +
        '    <div class="form-group"><label class="form-label">İletişim Telefonu</label><input name="phone" class="form-control" value="' + esc(s.phone) + '"/></div>' +
        '  </div>' +
        '  <div class="mt-2" style="text-align:right"><button type="submit" class="btn btn-primary">Profili Kaydet</button></div>' +
        '</form>';
    } else if (activeTab === 'workflow') {
      panelHtml =
        '<h3 class="card-title mb-1">Poliklinik &amp; Bildirim Tercihleri</h3>' +
        '<p class="card-subtitle mb-2">Randevu otomasyonu, SMS hatırlatmaları ve kritik vital uyarıları</p>' +
        '<div style="display:flex;flex-direction:column;gap:14px;">' +
        '  <div class="flex-between" style="padding:12px;border:1px solid #e2e8f0;border-radius:12px;">' +
        '    <div><div class="fw-600 text-sm">Otomatik Randevu Onayı</div><div class="text-xs text-muted">Yeni randevular sekreterya beklemeden onaylansın</div></div>' +
        '    <label class="switch"><input type="checkbox" id="st-auto-confirm"' + (s.autoConfirm ? ' checked' : '') + '/><span class="slider"></span></label>' +
        '  </div>' +
        '  <div class="flex-between" style="padding:12px;border:1px solid #e2e8f0;border-radius:12px;">' +
        '    <div><div class="fw-600 text-sm">SMS / E-Posta Randevu Hatırlatması</div><div class="text-xs text-muted">Muayeneden 24 saat önce hastaya otomatik bildirim gönder</div></div>' +
        '    <label class="switch"><input type="checkbox" id="st-sms"' + (s.smsReminder ? ' checked' : '') + '/><span class="slider"></span></label>' +
        '  </div>' +
        '  <div class="flex-between" style="padding:12px;border:1px solid #e2e8f0;border-radius:12px;">' +
        '    <div><div class="fw-600 text-sm">Kritik Vital &amp; Laboratuvar Alarmı</div><div class="text-xs text-muted">Referans dışı sonuçlarda üst bildirim zilini kırmızı uyarıyla işaretle</div></div>' +
        '    <label class="switch"><input type="checkbox" id="st-crit"' + (s.criticalAlerts ? ' checked' : '') + '/><span class="slider"></span></label>' +
        '  </div>' +
        '  <div class="flex-between" style="padding:12px;border:1px solid #e2e8f0;border-radius:12px;">' +
        '    <div><div class="fw-600 text-sm">Varsayılan Muayene Süresi</div><div class="text-xs text-muted">Takvim slot aralığı</div></div>' +
        '    <select id="st-slot-dur" class="select-pill">' +
               [15, 20, 30, 45].map(function (m) {
                 return '<option value="' + m + '"' + (Number(s.slotDuration) === m ? ' selected' : '') + '>' + m + ' Dakika</option>';
               }).join('') +
        '    </select>' +
        '  </div>' +
        '</div>';
    } else {
      panelHtml =
        '<h3 class="card-title mb-1">Görünüm, Tema &amp; Veri Yönetimi</h3>' +
        '<p class="card-subtitle mb-2">Renk temasını anında değiştirin veya yerel klinik verilerini yedekleyin</p>' +
        '<div class="form-group mb-2">' +
        '  <label class="form-label">Arayüz Renk Paleti</label>' +
        '  <div class="filter-tabs">' +
        '    <button type="button" class="filter-tab' + (s.theme === 'default' ? ' active' : '') + '" data-theme-pick="default">Lumina Aurora (Varsayılan)</button>' +
        '    <button type="button" class="filter-tab' + (s.theme === 'ocean' ? ' active' : '') + '" data-theme-pick="ocean">Derin Okyanus</button>' +
        '    <button type="button" class="filter-tab' + (s.theme === 'emerald' ? ' active' : '') + '" data-theme-pick="emerald">Zümrüt Klinik</button>' +
        '  </div>' +
        '</div>' +
        '<div class="flex-between mb-2" style="padding:12px;border:1px solid #e2e8f0;border-radius:12px;">' +
        '  <div><div class="fw-600 text-sm">Daraltılmış Yan Menü</div><div class="text-xs text-muted">Masaüstünde yalnızca ikonlarla daha geniş çalışma alanı</div></div>' +
        '  <label class="switch"><input type="checkbox" id="st-compact"' + (s.compactSidebar ? ' checked' : '') + '/><span class="slider"></span></label>' +
        '</div>' +
        '<div style="padding:16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;">' +
        '  <div class="fw-700 text-sm mb-1">Veri Yedekleme &amp; Demo Sıfırlama</div>' +
        '  <p class="text-xs text-muted mb-2">Tüm hasta, randevu, reçete ve mesaj kayıtları tarayıcınızda güvenle saklanır.</p>' +
        '  <div class="flex-center" style="flex-wrap:wrap;">' +
        '    <button type="button" class="btn btn-secondary btn-sm" id="st-export-json">' + LuminaIcons.get('download', 14) + ' JSON Yedeği İndir</button>' +
        '    <button type="button" class="btn btn-danger-soft btn-sm" id="st-reset-demo">' + LuminaIcons.get('refresh', 14) + ' Demo Verilerini Sıfırla</button>' +
        '  </div>' +
        '</div>';
    }

    container.innerHTML =
      '<div class="page-header">' +
      '  <div>' +
      '    <h2 class="page-heading">Sistem Ayarları</h2>' +
      '    <p class="page-subtitle">Hekim bilgileri, poliklinik kuralları, tema ve veri yönetimi</p>' +
      '  </div>' +
      '</div>' +
      '<div class="settings-layout">' +
      '  <div class="card" style="padding:10px;">' +
      '    <div class="settings-nav">' +
      '      <button type="button" class="settings-tab-btn' + (activeTab === 'profile' ? ' active' : '') + '" data-stab="profile">' + LuminaIcons.get('user', 16) + ' Hekim &amp; Klinik Profili</button>' +
      '      <button type="button" class="settings-tab-btn' + (activeTab === 'workflow' ? ' active' : '') + '" data-stab="workflow">' + LuminaIcons.get('bell', 16) + ' Bildirim &amp; Randevu</button>' +
      '      <button type="button" class="settings-tab-btn' + (activeTab === 'appearance' ? ' active' : '') + '" data-stab="appearance">' + LuminaIcons.get('settings', 16) + ' Tema &amp; Veri Yedeği</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="card">' + panelHtml + '</div>' +
      '</div>';

    container.querySelectorAll('[data-stab]').forEach(function (b) {
      b.addEventListener('click', function () {
        activeTab = b.getAttribute('data-stab');
        render(container);
      });
    });

    const pForm = document.getElementById('settings-profile-form');
    if (pForm) {
      pForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const fd = new FormData(pForm);
        s.doctorName = String(fd.get('doctorName')).trim();
        s.specialty = String(fd.get('specialty')).trim();
        s.diplomaNo = String(fd.get('diplomaNo')).trim();
        s.clinicName = String(fd.get('clinicName')).trim();
        s.clinicRoom = String(fd.get('clinicRoom')).trim();
        s.phone = String(fd.get('phone')).trim();
        LuminaStore.save();
        window.LuminaApp.syncChrome();
        LuminaUI.toast('Hekim ve klinik profili güncellendi.', 'success');
      });
    }

    const bindToggle = function (id, key) {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', function () {
        s[key] = el.checked;
        LuminaStore.save();
        window.LuminaApp.syncChrome();
        LuminaUI.toast('Ayar kaydedildi.', 'success');
      });
    };
    bindToggle('st-auto-confirm', 'autoConfirm');
    bindToggle('st-sms', 'smsReminder');
    bindToggle('st-crit', 'criticalAlerts');
    bindToggle('st-compact', 'compactSidebar');

    const slotEl = document.getElementById('st-slot-dur');
    if (slotEl) {
      slotEl.addEventListener('change', function () {
        s.slotDuration = Number(slotEl.value);
        LuminaStore.save();
        LuminaUI.toast('Varsayılan randevu süresi güncellendi.', 'success');
      });
    }

    container.querySelectorAll('[data-theme-pick]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        s.theme = btn.getAttribute('data-theme-pick');
        LuminaStore.save();
        window.LuminaApp.syncChrome();
        render(container);
        LuminaUI.toast('Tema paleti uygulandı.', 'success');
      });
    });

    const expBtn = document.getElementById('st-export-json');
    if (expBtn) {
      expBtn.addEventListener('click', function () {
        LuminaUI.downloadFile('lumina-saglik-yedek.json', JSON.stringify(state, null, 2), 'application/json');
        LuminaUI.toast('Tüm sistem yedeği JSON olarak indirildi.', 'success');
      });
    }

    const resetBtn = document.getElementById('st-reset-demo');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        LuminaStore.resetAll();
        window.LuminaApp.syncChrome();
        render(container);
        LuminaUI.toast('Tüm veriler ilk demo haline sıfırlandı.', 'info');
      });
    }
  }

  return { render: render };
})();
