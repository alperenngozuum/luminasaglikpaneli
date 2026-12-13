/**
 * Lumina Sağlık Paneli - Klinik Mesajlaşma & Tele-Sağlık Modülü
 */
window.LuminaViews = window.LuminaViews || {};

window.LuminaViews.messages = (function () {
  let activeThreadId = null;
  let threadSearch = '';

  function ensureThreadForPatient(state, patientId) {
    let existing = state.threads.find(function (t) { return t.patientId === patientId; });
    if (!existing) {
      const pat = LuminaStore.findPatient(patientId);
      existing = {
        id: LuminaStore.uid('t'),
        patientId: pat.id,
        role: 'Hasta • ' + pat.clinic,
        online: true,
        unread: 0,
        messages: []
      };
      state.threads.unshift(existing);
      LuminaStore.save();
    }
    return existing;
  }

  function render(container, params) {
    const state = LuminaStore.getState();
    const esc = LuminaUI.esc;
    const isPatientMode = state.role === 'patient';

    if (isPatientMode) {
      const myThread = ensureThreadForPatient(state, state.activePatientPortalId);
      activeThreadId = myThread.id;
    } else if (params && params.patientId) {
      const th = ensureThreadForPatient(state, params.patientId);
      activeThreadId = th.id;
    }

    if (!activeThreadId && state.threads.length) {
      activeThreadId = state.threads[0].id;
    }

    const visibleThreads = isPatientMode
      ? state.threads.filter(function (t) { return t.patientId === state.activePatientPortalId; })
      : state.threads.filter(function (t) {
          const p = LuminaStore.findPatient(t.patientId);
          return !threadSearch.trim() || p.name.toLowerCase().includes(threadSearch.trim().toLowerCase());
        });

    const activeThread = state.threads.find(function (t) { return t.id === activeThreadId; }) || visibleThreads[0];
    if (activeThread && !isPatientMode && activeThread.unread > 0) {
      activeThread.unread = 0;
      LuminaStore.save();
    }
    const activePat = activeThread ? LuminaStore.findPatient(activeThread.patientId) : null;
    const assignedDoctor = state.doctors.find(function (d) { return activePat && d.clinic === activePat.clinic; }) || state.doctors[0];

    const quickReplies = isPatientMode
      ? [
          'Son ev ölçüm değerlerimi paylaştım.',
          'İlacımın kullanım saati hakkında sorum var.',
          'Tahlil sonuçlarım hakkında bilgi alabilir miyim?',
          'Online kontrol randevuma hazırım.'
        ]
      : [
          'Tahlil sonuçlarınız normal sınırlardadır.',
          'Reçeteniz güncellendi, eczaneden temin edebilirsiniz.',
          'Tansiyonunuzu sabah-akşam ölçüp paylaşır mısınız?',
          'Online kontrol randevunuza katılabilirsiniz.'
        ];

    const partnerName = isPatientMode ? assignedDoctor.name : (activePat ? activePat.name : '');
    const partnerSub = isPatientMode
      ? assignedDoctor.clinic + ' Polikliniği • ' + assignedDoctor.room
      : (activeThread ? activeThread.role : '');
    const partnerHue = isPatientMode ? assignedDoctor.color : (activePat ? activePat.avatarHue : '#2f7cf6');

    container.innerHTML =
      '<div class="page-header">' +
      '  <div>' +
      '    <h2 class="page-heading">' + (isPatientMode ? 'Doktoruma Mesaj &amp; Tele-Sağlık' : 'Hasta İletişimi &amp; Tele-Sağlık') + '</h2>' +
      '    <p class="page-subtitle">' + (isPatientMode ? 'Hekiminizle güvenli mesajlaşma ve görüntülü kontrol bağlantısı' : 'Şifreli hasta mesajlaşması, hızlı klinik yanıtlar ve görüntülü konsültasyon') + '</p>' +
      '  </div>' +
      '</div>' +

      '<div class="messages-shell">' +
      '  <aside class="threads-pane">' +
      '    <div class="threads-header">' +
             (isPatientMode
               ? '<div class="fw-700 text-sm">İlgili Hekiminiz</div><div class="text-xs text-muted">Doğrudan klinik hattı</div>'
               : '<input id="msg-thread-search" type="search" class="form-control" placeholder="Hasta ara..." value="' + esc(threadSearch) + '"/>') +
      '    </div>' +
      '    <div class="threads-list">' +
             visibleThreads.map(function (t) {
               const p = LuminaStore.findPatient(t.patientId);
               const doc = state.doctors.find(function (d) { return d.clinic === p.clinic; }) || state.doctors[0];
               const itemTitle = isPatientMode ? doc.name : p.name;
               const itemHue = isPatientMode ? doc.color : p.avatarHue;
               const lastMsg = t.messages[t.messages.length - 1];
               return (
                 '<button type="button" class="thread-item' + (activeThread && t.id === activeThread.id ? ' active' : '') + '" data-thread-id="' + esc(t.id) + '">' +
                 '  <div style="position:relative">' +
                      LuminaUI.avatarHtml(itemTitle, itemHue) +
                      (t.online ? '<span style="position:absolute;bottom:0;right:0;width:10px;height:10px;border-radius:50%;background:#10b981;border:2px solid #fff"></span>' : '') +
                 '  </div>' +
                 '  <div class="thread-content">' +
                 '    <div class="thread-top">' +
                 '      <span class="thread-name">' + esc(itemTitle) + '</span>' +
                 '      <span class="thread-time">' + (lastMsg ? esc(lastMsg.time) : '') + '</span>' +
                 '    </div>' +
                 '    <div class="flex-between">' +
                 '      <span class="thread-preview">' + esc(lastMsg ? lastMsg.text : 'Yeni konuşma başlatın') + '</span>' +
                        (!isPatientMode && t.unread > 0 ? '<span class="nav-badge blue" style="min-width:18px;height:18px;font-size:0.68rem">' + t.unread + '</span>' : '') +
                 '    </div>' +
                 '  </div>' +
                 '</button>'
               );
             }).join('') +
      '    </div>' +
      '  </aside>' +

      '  <section class="chat-pane">' +
           (activeThread && activePat ? (
             '<div class="chat-header">' +
             '  <div class="patient-cell">' +
                  LuminaUI.avatarHtml(partnerName, partnerHue) +
             '    <div>' +
             '      <div class="fw-700">' + esc(partnerName) + '</div>' +
             '      <div class="text-xs text-muted">' + esc(partnerSub) + ' • ' + (activeThread.online ? '<span style="color:#10b981;font-weight:600">Çevrimiçi</span>' : 'Son görülme bugün') + '</div>' +
             '    </div>' +
             '  </div>' +
             '  <div class="flex-center">' +
                  (isPatientMode
                    ? '<button type="button" class="btn btn-secondary btn-sm" id="chat-portal-back">' + LuminaIcons.get('overview', 14) + ' Özetim</button>'
                    : '<button type="button" class="btn btn-secondary btn-sm" id="chat-open-ehr">' + LuminaIcons.get('user', 14) + ' Hasta Dosyası</button>') +
             '    <button type="button" class="btn btn-primary btn-sm" id="chat-start-video">' + LuminaIcons.get('video', 14) + ' Görüntülü Görüşme</button>' +
             '  </div>' +
             '</div>' +

             '<div id="chat-messages-box" class="chat-messages">' +
                (activeThread.messages.length ? activeThread.messages.map(function (m) {
                  const isOut = isPatientMode ? m.sender === 'patient' : m.sender === 'doctor';
                  return (
                    '<div class="msg-bubble-wrap ' + (isOut ? 'outgoing' : 'incoming') + '">' +
                    '  <div class="msg-bubble">' + esc(m.text) + '</div>' +
                    '  <span class="msg-time">' + esc(m.time) + '</span>' +
                    '</div>'
                  );
                }).join('') : '<div class="empty-state">Henüz mesaj yok. Aşağıdan ilk mesajı gönderebilirsiniz.</div>') +
             '</div>' +

             '<div class="chat-quick-replies">' +
                quickReplies.map(function (qr) {
                  return '<button type="button" class="quick-reply-chip" data-qr="' + esc(qr) + '">' + esc(qr) + '</button>';
                }).join('') +
             '</div>' +

             '<form id="chat-send-form" class="chat-composer">' +
             '  <button type="button" class="btn btn-secondary btn-sm" id="chat-attach-btn" title="Rapor veya e-Reçete Bağlantısı Ekle">' + LuminaIcons.get('clipboard', 15) + '</button>' +
             '  <input id="chat-msg-input" type="text" placeholder="' + esc(partnerName) + ' kişisine mesaj yazın..." autocomplete="off" required/>' +
             '  <button type="submit" class="btn btn-primary btn-sm">' + LuminaIcons.get('send', 15) + ' Gönder</button>' +
             '</form>'
           ) : '<div class="empty-state">Sol taraftan bir konuşma seçin.</div>') +
      '  </section>' +
      '</div>';

    const box = document.getElementById('chat-messages-box');
    if (box) box.scrollTop = box.scrollHeight;

    const searchEl = document.getElementById('msg-thread-search');
    if (searchEl) {
      searchEl.addEventListener('input', function (e) {
        threadSearch = e.target.value;
        render(container);
      });
    }

    container.querySelectorAll('[data-thread-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeThreadId = btn.getAttribute('data-thread-id');
        render(container);
      });
    });

    if (activeThread && activePat) {
      const ehrBtn = document.getElementById('chat-open-ehr');
      if (ehrBtn) {
        ehrBtn.addEventListener('click', function () {
          window.LuminaViews.patients.openPatientDrawer(activePat.id);
        });
      }
      const backBtn = document.getElementById('chat-portal-back');
      if (backBtn) {
        backBtn.addEventListener('click', function () {
          window.LuminaApp.navigate('portal-home');
        });
      }
      document.getElementById('chat-start-video').addEventListener('click', function () {
        openTelehealthModal(activePat.id);
      });
      document.getElementById('chat-attach-btn').addEventListener('click', function () {
        const lastRx = state.prescriptions.find(function (r) { return r.patientId === activePat.id; });
        const lastRep = state.reports.find(function (r) { return r.patientId === activePat.id; });
        const text = lastRep
          ? '[Rapor Eki: ' + lastRep.type + ' (' + lastRep.date + ') — ' + lastRep.status + ']'
          : lastRx
            ? '[e-Reçete Eki: ' + lastRx.code + ' — ' + lastRx.diagnosisName + ']'
            : '[Klinik Özet Dosyası Eklendi]';
        sendMessage(activeThread, text, container);
      });
      container.querySelectorAll('[data-qr]').forEach(function (chip) {
        chip.addEventListener('click', function () {
          sendMessage(activeThread, chip.getAttribute('data-qr'), container);
        });
      });
      document.getElementById('chat-send-form').addEventListener('submit', function (e) {
        e.preventDefault();
        const inp = document.getElementById('chat-msg-input');
        const txt = inp.value.trim();
        if (!txt) return;
        sendMessage(activeThread, txt, container);
      });
    }
  }

  function sendMessage(thread, text, container) {
    const state = LuminaStore.getState();
    const isPatient = state.role === 'patient';
    const now = new Date();
    const hhmm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    thread.messages.push({ sender: isPatient ? 'patient' : 'doctor', text: text, time: hhmm });
    if (isPatient) {
      thread.unread = (thread.unread || 0) + 1;
    }
    LuminaStore.save();
    render(container);
    window.LuminaApp.syncChrome();
  }

  function openTelehealthModal(patientId) {
    const state = LuminaStore.getState();
    const pat = LuminaStore.findPatient(patientId);
    const isPatient = state.role === 'patient';
    const doc = state.doctors.find(function (d) { return d.clinic === pat.clinic; }) || state.doctors[0];
    const displayName = isPatient ? doc.name : pat.name;
    const displayHue = isPatient ? doc.color : pat.avatarHue;
    const esc = LuminaUI.esc;
    let micMuted = false;
    let camOff = false;
    let seconds = 0;

    const body =
      '<div class="telehealth-stage">' +
      '  <div class="badge badge-success" style="position:absolute;top:16px;left:16px;"><span class="badge-dot"></span> Canlı Tele-Sağlık Bağlantısı • <span id="call-timer">00:00</span></div>' +
      '  <div style="margin-bottom:12px;">' + LuminaUI.avatarHtml(displayName, displayHue, 'avatar-lg') + '</div>' +
      '  <div class="fw-700" style="font-size:1.15rem">' + esc(displayName) + '</div>' +
      '  <div class="text-xs" style="color:#cbd5e1;margin-top:4px">' + esc(pat.clinic) + ' • Şifreli HD Video Görüşmesi</div>' +
      '  <div id="call-status-label" class="text-xs mt-1" style="color:#5eead4">Ses ve görüntü kalitesi yüksek</div>' +
      '  <div class="telehealth-controls">' +
      '    <button type="button" class="call-ctrl-btn" id="call-mic-btn" title="Mikrofonu Kapat/Aç">' + LuminaIcons.get('mic', 18) + '</button>' +
      '    <button type="button" class="call-ctrl-btn" id="call-cam-btn" title="Kamerayı Kapat/Aç">' + LuminaIcons.get('video', 18) + '</button>' +
      '    <button type="button" class="call-ctrl-btn end" id="call-end-btn" title="Görüşmeyi Sonlandır">' + LuminaIcons.get('phone', 18) + '</button>' +
      '  </div>' +
      '</div>';

    LuminaUI.openModal('Tele-Sağlık Görüntülü Muayene', body, '');

    const timer = setInterval(function () {
      const el = document.getElementById('call-timer');
      if (!el) {
        clearInterval(timer);
        return;
      }
      seconds += 1;
      const m = String(Math.floor(seconds / 60)).padStart(2, '0');
      const s = String(seconds % 60).padStart(2, '0');
      el.textContent = m + ':' + s;
    }, 1000);

    document.getElementById('call-mic-btn').addEventListener('click', function () {
      micMuted = !micMuted;
      this.classList.toggle('muted', micMuted);
      document.getElementById('call-status-label').textContent = micMuted ? 'Mikrofonunuz sessize alındı' : 'Ses ve görüntü kalitesi yüksek';
    });

    document.getElementById('call-cam-btn').addEventListener('click', function () {
      camOff = !camOff;
      this.classList.toggle('muted', camOff);
      document.getElementById('call-status-label').textContent = camOff ? 'Kameranız kapatıldı' : 'Ses ve görüntü kalitesi yüksek';
    });

    document.getElementById('call-end-btn').addEventListener('click', function () {
      clearInterval(timer);
      LuminaUI.closeModal();
      LuminaUI.toast('Tele-sağlık görüşmesi sonlandırıldı (' + Math.max(1, seconds) + ' sn).', 'info');
    });
  }

  return {
    render: render,
    openTelehealthModal: openTelehealthModal
  };
})();
