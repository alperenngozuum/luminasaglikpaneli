/**
 * Lumina Sağlık Paneli - Ana Uygulama Kontrolcüsü ve Yönlendirici
 */
window.LuminaApp = (function () {
  let currentRoute = 'overview';
  let currentParams = null;

  const DOCTOR_NAV = [
    { section: 'Klinik Yönetim' },
    { id: 'overview', label: 'Genel Bakış', icon: 'overview' },
    { id: 'patients', label: 'Hastalar', icon: 'patients' },
    { id: 'appointments', label: 'Randevular', icon: 'appointments', badgeKey: 'appts', badgeColor: 'green' },
    { id: 'prescriptions', label: 'e-Reçete', icon: 'prescriptions', badgeKey: 'rx', badgeColor: 'amber' },
    { id: 'reports', label: 'Raporlar & Tetkik', icon: 'reports' },
    { section: 'İletişim & Finans' },
    { id: 'messages', label: 'Mesajlar', icon: 'messages', badgeKey: 'msgs', badgeColor: 'blue' },
    { id: 'billing', label: 'Faturalama', icon: 'billing' },
    { id: 'settings', label: 'Ayarlar', icon: 'settings' }
  ];

  const PATIENT_NAV = [
    { section: 'Hasta Portalım' },
    { id: 'portal-home', label: 'Sağlık Özetim', icon: 'overview' },
    { id: 'portal-rx', label: 'Reçetelerim', icon: 'prescriptions' },
    { id: 'portal-reports', label: 'Tahlil Sonuçlarım', icon: 'reports' },
    { id: 'messages', label: 'Doktoruma Mesaj', icon: 'messages', badgeKey: 'msgs', badgeColor: 'blue' }
  ];

  const TITLES = {
    overview: 'Genel Bakış',
    patients: 'Hastalar',
    appointments: 'Randevular',
    prescriptions: 'e-Reçete',
    reports: 'Tıbbi Raporlar',
    messages: 'Mesajlar',
    billing: 'Faturalama',
    settings: 'Ayarlar',
    'portal-home': 'Hasta Portalı',
    'portal-rx': 'Reçetelerim',
    'portal-reports': 'Tahlil Sonuçlarım'
  };

  function getBadgeCount(key) {
    const st = LuminaStore.getState();
    if (key === 'appts') {
      return st.appointments.filter(function (a) { return a.status === 'Beklemede' || (a.date === st.selectedDate && a.status === 'Onaylandı'); }).length;
    }
    if (key === 'rx') {
      return st.prescriptions.filter(function (r) { return r.status === 'Yenileme Bekliyor'; }).length;
    }
    if (key === 'msgs') {
      return st.threads.reduce(function (sum, t) { return sum + (t.unread || 0); }, 0);
    }
    return 0;
  }

  function renderSidebarNav() {
    const state = LuminaStore.getState();
    const navEl = document.getElementById('sidebar-nav');
    const items = state.role === 'patient' ? PATIENT_NAV : DOCTOR_NAV;
    const esc = LuminaUI.esc;

    navEl.innerHTML = items.map(function (item) {
      if (item.section) {
        return '<div class="nav-section-title">' + esc(item.section) + '</div>';
      }
      const badgeVal = item.badgeKey ? getBadgeCount(item.badgeKey) : 0;
      const activeCls = currentRoute === item.id ? ' active' : '';
      return (
        '<button type="button" class="nav-item' + activeCls + '" data-route="' + esc(item.id) + '" title="' + esc(item.label) + '">' +
        '  <span class="nav-icon">' + LuminaIcons.get(item.icon, 18) + '</span>' +
        '  <span class="nav-label">' + esc(item.label) + '</span>' +
           (badgeVal > 0 ? '<span class="nav-badge ' + esc(item.badgeColor) + '">' + badgeVal + '</span>' : '') +
        '</button>'
      );
    }).join('');

    navEl.querySelectorAll('[data-route]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        navigate(btn.getAttribute('data-route'));
        closeMobileSidebar();
      });
    });
  }

  function syncChrome() {
    const state = LuminaStore.getState();
    const s = state.settings;
    const esc = LuminaUI.esc;

    // Theme & Sidebar Collapse
    document.documentElement.setAttribute('data-theme', s.theme || 'default');
    const appShell = document.getElementById('app');
    appShell.classList.toggle('sidebar-collapsed', Boolean(s.compactSidebar));

    // Role Switcher UI
    document.querySelectorAll('.role-btn').forEach(function (b) {
      const active = b.getAttribute('data-role') === state.role;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    const rolePill = document.getElementById('role-badge-pill');
    rolePill.textContent = state.role === 'patient' ? 'Hasta Modu' : 'Hekim Modu';
    rolePill.className = 'role-pill ' + (state.role === 'patient' ? 'patient' : 'doctor');

    // Profile info in Topbar
    const avatarBox = document.getElementById('topbar-user-avatar');
    if (state.role === 'patient') {
      const p = LuminaStore.findPatient(state.activePatientPortalId);
      document.getElementById('topbar-user-name').textContent = p.name;
      document.getElementById('topbar-user-sub').textContent = 'Dosya • ' + p.fileNo;
      avatarBox.style.background = 'linear-gradient(135deg, ' + p.avatarHue + '22, ' + p.avatarHue + '44)';
      avatarBox.style.color = p.avatarHue;
      avatarBox.textContent = LuminaUI.initials(p.name);
    } else {
      document.getElementById('topbar-user-name').textContent = s.doctorName;
      document.getElementById('topbar-user-sub').textContent = s.specialty;
      avatarBox.style.background = 'linear-gradient(135deg, #2f7cf622, #2f7cf644)';
      avatarBox.style.color = '#2f7cf6';
      avatarBox.textContent = LuminaUI.initials(s.doctorName);
    }

    document.getElementById('sidebar-shift-desc').textContent = s.clinicRoom;
    document.getElementById('topbar-date-text').textContent = LuminaUI.formatDateTr(state.selectedDate);
    document.getElementById('page-title').textContent = TITLES[currentRoute] || 'Genel Bakış';

    // Unread notifications dot
    const unreadNotifs = state.notifications.filter(function (n) { return !n.read; }).length;
    document.getElementById('notif-dot').classList.toggle('hidden-dot', unreadNotifs === 0);

    // Shift card visibility for doctor mode
    document.getElementById('sidebar-shift-card').classList.toggle('hidden', state.role === 'patient');

    renderSidebarNav();
  }

  function navigate(route, params) {
    const state = LuminaStore.getState();
    currentRoute = route || 'overview';
    currentParams = params || null;

    if (state.role === 'patient' && !['portal-home', 'portal-rx', 'portal-reports', 'messages'].includes(currentRoute)) {
      currentRoute = 'portal-home';
    }
    if (state.role === 'doctor' && currentRoute.indexOf('portal-') === 0) {
      currentRoute = 'overview';
    }

    if (window.location.hash !== '#' + currentRoute) {
      window.history.replaceState(null, '', '#' + currentRoute);
    }

    syncChrome();
    renderCurrentView();
  }

  function renderCurrentView() {
    const main = document.getElementById('main-content');
    const state = LuminaStore.getState();
    if (!main) return;

    if (state.role === 'patient' && currentRoute.indexOf('portal-') === 0) {
      window.LuminaViews.patientPortal.render(main, currentRoute);
    } else if (window.LuminaViews[currentRoute]) {
      window.LuminaViews[currentRoute].render(main, currentParams);
    } else {
      window.LuminaViews.overview.render(main);
    }
    LuminaIcons.hydrate(main);
  }

  function refreshCurrentView() {
    syncChrome();
    renderCurrentView();
  }

  function closeAllPopovers() {
    document.querySelectorAll('.topbar-popover').forEach(function (el) {
      el.classList.add('hidden');
    });
  }

  function togglePopover(id, buildFn) {
    const el = document.getElementById(id);
    if (!el) return;
    const isHidden = el.classList.contains('hidden');
    closeAllPopovers();
    if (isHidden) {
      buildFn(el);
      el.classList.remove('hidden');
      LuminaIcons.hydrate(el);
    }
  }

  function setupTopbarControls() {
    // Global Search
    const searchInput = document.getElementById('global-search-input');
    const searchDrop = document.getElementById('global-search-results');

    function runGlobalSearch(query) {
      const q = query.trim().toLowerCase();
      if (!q) {
        searchDrop.classList.add('hidden');
        searchDrop.innerHTML = '';
        return;
      }
      const state = LuminaStore.getState();
      const esc = LuminaUI.esc;
      const patHits = state.patients.filter(function (p) {
        return p.name.toLowerCase().includes(q) || p.fileNo.toLowerCase().includes(q);
      }).slice(0, 4);
      const rxHits = state.prescriptions.filter(function (r) {
        return r.code.toLowerCase().includes(q) || r.diagnosisName.toLowerCase().includes(q);
      }).slice(0, 3);
      const repHits = state.reports.filter(function (r) {
        return r.type.toLowerCase().includes(q);
      }).slice(0, 3);

      let html = '';
      if (patHits.length) {
        html += '<div class="search-group-label">Hastalar</div>';
        patHits.forEach(function (p) {
          html += '<button type="button" class="search-result-item" data-gs-pat="' + esc(p.id) + '"><div class="search-result-main">' + LuminaUI.avatarHtml(p.name, p.avatarHue, 'avatar-sm') + '<div><div class="search-result-title">' + esc(p.name) + '</div><div class="search-result-sub">' + esc(p.fileNo) + ' • ' + esc(p.clinic) + '</div></div></div><span class="badge badge-neutral">Dosya</span></button>';
        });
      }
      if (rxHits.length) {
        html += '<div class="search-group-label">e-Reçeteler</div>';
        rxHits.forEach(function (rx) {
          const p = LuminaStore.findPatient(rx.patientId);
          html += '<button type="button" class="search-result-item" data-gs-rx="' + esc(rx.id) + '"><div class="search-result-main"><div><div class="search-result-title">' + esc(rx.code) + ' — ' + esc(p.name) + '</div><div class="search-result-sub">' + esc(rx.diagnosisName) + '</div></div></div><span class="badge badge-info">Reçete</span></button>';
        });
      }
      if (repHits.length) {
        html += '<div class="search-group-label">Tıbbi Raporlar</div>';
        repHits.forEach(function (r) {
          const p = LuminaStore.findPatient(r.patientId);
          html += '<button type="button" class="search-result-item" data-gs-rep="' + esc(r.id) + '"><div class="search-result-main"><div><div class="search-result-title">' + esc(r.type) + '</div><div class="search-result-sub">' + esc(p.name) + ' • ' + esc(r.date) + '</div></div></div><span class="badge badge-success">Rapor</span></button>';
        });
      }
      if (!html) {
        html = '<div class="empty-state" style="padding:18px;">"' + esc(query) + '" için sonuç bulunamadı.</div>';
      }
      searchDrop.innerHTML = html;
      searchDrop.classList.remove('hidden');

      searchDrop.querySelectorAll('[data-gs-pat]').forEach(function (b) {
        b.addEventListener('click', function () {
          searchDrop.classList.add('hidden');
          window.LuminaViews.patients.openPatientDrawer(b.getAttribute('data-gs-pat'));
        });
      });
      searchDrop.querySelectorAll('[data-gs-rx]').forEach(function (b) {
        b.addEventListener('click', function () {
          searchDrop.classList.add('hidden');
          window.LuminaViews.prescriptions.openPrescriptionPreviewModal(b.getAttribute('data-gs-rx'));
        });
      });
      searchDrop.querySelectorAll('[data-gs-rep]').forEach(function (b) {
        b.addEventListener('click', function () {
          searchDrop.classList.add('hidden');
          window.LuminaViews.reports.openReportModal(b.getAttribute('data-gs-rep'));
        });
      });
    }

    searchInput.addEventListener('input', function (e) { runGlobalSearch(e.target.value); });
    searchInput.addEventListener('focus', function (e) { if (e.target.value.trim()) runGlobalSearch(e.target.value); });

    // Date Popover
    document.getElementById('topbar-date-btn').addEventListener('click', function (e) {
      e.stopPropagation();
      togglePopover('date-popover', function (el) {
        const state = LuminaStore.getState();
        el.innerHTML =
          '<div class="popover-header"><span class="popover-title">Aktif Çalışma Tarihi</span></div>' +
          '<input type="date" id="pop-date-picker" class="form-control mb-1" value="' + LuminaUI.esc(state.selectedDate) + '"/>' +
          '<div class="flex-between mt-1"><button type="button" class="btn btn-soft btn-xs" id="pop-date-today">Bugün (12 Ara)</button><span class="text-xs text-muted">Seçilen günü gösterir</span></div>';
        document.getElementById('pop-date-picker').addEventListener('change', function (ev) {
          state.selectedDate = ev.target.value;
          LuminaStore.save();
          closeAllPopovers();
          refreshCurrentView();
        });
        document.getElementById('pop-date-today').addEventListener('click', function () {
          state.selectedDate = '2026-12-12';
          LuminaStore.save();
          closeAllPopovers();
          refreshCurrentView();
        });
      });
    });

    // Quick Agenda Popover
    document.getElementById('topbar-agenda-btn').addEventListener('click', function (e) {
      e.stopPropagation();
      togglePopover('agenda-popover', function (el) {
        const state = LuminaStore.getState();
        const esc = LuminaUI.esc;
        const appts = state.appointments.filter(function (a) { return a.date === state.selectedDate && a.status !== 'İptal'; });
        el.innerHTML =
          '<div class="popover-header"><span class="popover-title">Bugünün Ajandası (' + appts.length + ')</span><button type="button" class="popover-link" id="pop-go-appts">Tüm Program</button></div>' +
          (appts.length ? appts.map(function (a) {
            const p = LuminaStore.findPatient(a.patientId);
            return '<div class="flex-between" style="padding:8px 0;border-bottom:1px solid #f1f5f9;">' +
              '<div><div class="fw-700 text-xs">' + esc(a.time) + ' • ' + esc(p.name) + '</div><div class="text-xs text-muted">' + esc(a.clinic) + ' (' + esc(a.mode) + ')</div></div>' +
              LuminaUI.statusBadge(a.status) + '</div>';
          }).join('') : '<div class="text-xs text-muted">Bugün için planlı randevu yok.</div>');
        document.getElementById('pop-go-appts').addEventListener('click', function () {
          closeAllPopovers();
          navigate('appointments');
        });
      });
    });

    // Notifications Popover
    document.getElementById('topbar-notif-btn').addEventListener('click', function (e) {
      e.stopPropagation();
      togglePopover('notif-popover', function (el) {
        const state = LuminaStore.getState();
        const esc = LuminaUI.esc;
        el.innerHTML =
          '<div class="popover-header"><span class="popover-title">Bildirimler</span><button type="button" class="popover-link" id="pop-mark-read">Tümünü Okundu İşaretle</button></div>' +
          state.notifications.map(function (n) {
            return (
              '<button type="button" class="search-result-item" data-notif-id="' + esc(n.id) + '" style="margin-bottom:4px;' + (!n.read ? 'background:#f0f6ff;' : '') + '">' +
              '  <div style="text-align:left">' +
              '    <div class="search-result-title">' + esc(n.title) + (!n.read ? ' <span class="badge badge-info" style="padding:1px 6px;font-size:0.64rem">Yeni</span>' : '') + '</div>' +
              '    <div class="search-result-sub">' + esc(n.body) + '</div>' +
              '    <div class="text-xs text-muted mt-1">' + esc(n.time) + '</div>' +
              '  </div>' +
              '</button>'
            );
          }).join('');

        document.getElementById('pop-mark-read').addEventListener('click', function () {
          state.notifications.forEach(function (n) { n.read = true; });
          LuminaStore.save();
          syncChrome();
          closeAllPopovers();
          LuminaUI.toast('Tüm bildirimler okundu işaretlendi.', 'info');
        });

        el.querySelectorAll('[data-notif-id]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const n = state.notifications.find(function (x) { return x.id === btn.getAttribute('data-notif-id'); });
            if (n) {
              n.read = true;
              LuminaStore.save();
              closeAllPopovers();
              navigate(n.target || 'overview');
            }
          });
        });
      });
    });

    // Profile Popover
    document.getElementById('topbar-profile-btn').addEventListener('click', function (e) {
      e.stopPropagation();
      togglePopover('profile-popover', function (el) {
        const state = LuminaStore.getState();
        el.innerHTML =
          '<button type="button" class="search-result-item" id="prof-switch-role"><span class="search-result-title">' +
          (state.role === 'doctor' ? 'Hasta Portalına Geç' : 'Doktor Paneline Dön') + '</span></button>' +
          '<button type="button" class="search-result-item" id="prof-go-settings"><span class="search-result-title">Ayarlar &amp; Profil</span></button>' +
          '<button type="button" class="search-result-item" id="prof-reset-data"><span class="search-result-title" style="color:var(--danger-text)">Demo Verilerini Sıfırla</span></button>';

        document.getElementById('prof-switch-role').addEventListener('click', function () {
          closeAllPopovers();
          switchRole(state.role === 'doctor' ? 'patient' : 'doctor');
        });
        document.getElementById('prof-go-settings').addEventListener('click', function () {
          closeAllPopovers();
          state.role = 'doctor';
          LuminaStore.save();
          navigate('settings');
        });
        document.getElementById('prof-reset-data').addEventListener('click', function () {
          closeAllPopovers();
          LuminaStore.resetAll();
          refreshCurrentView();
          LuminaUI.toast('Demo verileri sıfırlandı.', 'info');
        });
      });
    });
  }

  function switchRole(newRole) {
    const state = LuminaStore.getState();
    state.role = newRole;
    LuminaStore.save();
    navigate(newRole === 'patient' ? 'portal-home' : 'overview');
    LuminaUI.toast(newRole === 'patient' ? 'Hasta Portalı görünümüne geçildi.' : 'Doktor Paneli görünümüne geçildi.', 'info');
  }

  function closeMobileSidebar() {
    document.getElementById('app').classList.remove('mobile-sidebar-open');
  }

  function init() {
    LuminaIcons.hydrate(document);

    // Role Switch Buttons in Sidebar
    document.querySelectorAll('.role-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchRole(btn.getAttribute('data-role'));
      });
    });

    // Sidebar Collapse & Mobile Drawer
    document.getElementById('sidebar-collapse-btn').addEventListener('click', function () {
      const state = LuminaStore.getState();
      state.settings.compactSidebar = !state.settings.compactSidebar;
      LuminaStore.save();
      syncChrome();
    });

    document.getElementById('mobile-menu-btn').addEventListener('click', function () {
      document.getElementById('app').classList.toggle('mobile-sidebar-open');
    });
    document.getElementById('sidebar-backdrop').addEventListener('click', closeMobileSidebar);

    document.getElementById('quick-exam-btn').addEventListener('click', function () {
      window.LuminaViews.appointments.openClinicalEncounterModal();
    });

    document.getElementById('brand-home').addEventListener('click', function (e) {
      e.preventDefault();
      const state = LuminaStore.getState();
      navigate(state.role === 'patient' ? 'portal-home' : 'overview');
    });

    setupTopbarControls();

    // Outside click & Keyboard shortcuts
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.popover-anchor')) {
        closeAllPopovers();
      }
      if (!e.target.closest('#global-search-wrap')) {
        document.getElementById('global-search-results').classList.add('hidden');
      }
    });

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const inp = document.getElementById('global-search-input');
        if (inp) inp.focus();
      }
      if (e.key === 'Escape') {
        const modalRoot = document.getElementById('modal-root');
        if (modalRoot && !modalRoot.classList.contains('hidden')) {
          LuminaUI.closeModal();
        } else {
          LuminaUI.closeDrawer();
        }
        closeAllPopovers();
        document.getElementById('global-search-results').classList.add('hidden');
      }
    });

    // Hash route initialization
    const initialHash = window.location.hash.replace('#', '');
    const state = LuminaStore.getState();
    const defaultRoute = state.role === 'patient' ? 'portal-home' : 'overview';
    navigate(initialHash || defaultRoute);
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    navigate: navigate,
    refreshCurrentView: refreshCurrentView,
    syncChrome: syncChrome
  };
})();
