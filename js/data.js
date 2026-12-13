/**
 * Lumina Sağlık Paneli - Merkezi Veri Deposu ve Kalıcı State Yönetimi
 */
window.LuminaStore = (function () {
  const STORAGE_KEY = 'lumina_health_panel_v1';

  const DEFAULT_DATA = {
    role: 'doctor', // 'doctor' | 'patient'
    activePatientPortalId: 'p1',
    selectedDate: '2026-12-12',
    clinics: ['Tüm Klinikler', 'Kardiyoloji', 'Dahiliye', 'Nöroloji', 'Pediatri'],
    settings: {
      doctorName: 'Uzm. Dr. Elif Kaya',
      specialty: 'Kardiyoloji Uzmanı',
      diplomaNo: 'TR-34-18492',
      clinicName: 'Lumina Medikal Merkezi',
      clinicRoom: '08:30 – 17:30 • 3. Kat Oda 304',
      phone: '+90 (212) 444 08 12',
      email: 'elif.kaya@luminasaglik.com',
      theme: 'default',
      compactSidebar: false,
      slotDuration: 20,
      autoConfirm: false,
      smsReminder: true,
      criticalAlerts: true
    },
    doctors: [
      { id: 'd1', name: 'Uzm. Dr. Elif Kaya', clinic: 'Kardiyoloji', room: 'Oda 304', color: '#2f7cf6' },
      { id: 'd2', name: 'Prof. Dr. Kerem Aydın', clinic: 'Dahiliye', room: 'Oda 201', color: '#0d9488' },
      { id: 'd3', name: 'Doç. Dr. Deniz Arslan', clinic: 'Nöroloji', room: 'Oda 408', color: '#6366f1' },
      { id: 'd4', name: 'Uzm. Dr. Selin Aksoy', clinic: 'Pediatri', room: 'Oda 105', color: '#ec4899' }
    ],
    patients: [
      {
        id: 'p1',
        fileNo: 'LM-2026-1041',
        tcNo: '24891038412',
        name: 'Zeynep Yılmaz',
        age: 34,
        gender: 'Kadın',
        bloodType: 'A Rh+',
        phone: '+90 532 418 72 19',
        email: 'zeynep.yilmaz@mail.com',
        clinic: 'Kardiyoloji',
        status: 'Aktif Takip',
        heightCm: 166,
        weightKg: 61,
        chronic: ['Hafif Hipertansiyon', 'Demir Eksikliği'],
        allergies: ['Penisilin'],
        emergencyContact: 'Murat Yılmaz (Eşi) • +90 532 418 72 20',
        lastVisit: '2026-12-12',
        avatarHue: '#3b82f6',
        vitals: [
          { date: '06 Ara', bpSys: 128, bpDia: 84, hr: 78, spo2: 98, temp: 36.6, glucose: 96 },
          { date: '08 Ara', bpSys: 124, bpDia: 82, hr: 74, spo2: 99, temp: 36.5, glucose: 94 },
          { date: '10 Ara', bpSys: 122, bpDia: 80, hr: 72, spo2: 98, temp: 36.7, glucose: 92 },
          { date: '12 Ara', bpSys: 120, bpDia: 78, hr: 71, spo2: 99, temp: 36.6, glucose: 91 }
        ],
        notes: [
          { date: '12.12.2026', author: 'Uzm. Dr. Elif Kaya', text: 'Tansiyon regülasyonu olumlu ilerliyor. Tuz kısıtlaması ve düzenli yürüyüşe devam edilecek.' },
          { date: '28.11.2026', author: 'Uzm. Dr. Elif Kaya', text: 'Efor EKG normal sinüs ritminde. 2 hafta sonra kontrol planlandı.' }
        ]
      },
      {
        id: 'p2',
        fileNo: 'LM-2026-1042',
        tcNo: '39184720194',
        name: 'Mert Canpolat',
        age: 47,
        gender: 'Erkek',
        bloodType: '0 Rh+',
        phone: '+90 533 892 14 55',
        email: 'mert.canpolat@mail.com',
        clinic: 'Dahiliye',
        status: 'Kritik Takip',
        heightCm: 178,
        weightKg: 89,
        chronic: ['Tip 2 Diyabet', 'Dislipidemi'],
        allergies: ['Sülfonamid'],
        emergencyContact: 'Ayşe Canpolat • +90 533 892 14 56',
        lastVisit: '2026-12-12',
        avatarHue: '#0d9488',
        vitals: [
          { date: '06 Ara', bpSys: 142, bpDia: 90, hr: 84, spo2: 97, temp: 36.8, glucose: 164 },
          { date: '08 Ara', bpSys: 138, bpDia: 88, hr: 81, spo2: 97, temp: 36.7, glucose: 152 },
          { date: '10 Ara', bpSys: 136, bpDia: 86, hr: 79, spo2: 98, temp: 36.6, glucose: 144 },
          { date: '12 Ara', bpSys: 134, bpDia: 84, hr: 76, spo2: 98, temp: 36.6, glucose: 138 }
        ],
        notes: [
          { date: '12.12.2026', author: 'Prof. Dr. Kerem Aydın', text: 'HbA1c %7.4 saptandı. Metformin dozu değerlendirildi, beslenme programı güncellendi.' }
        ]
      },
      {
        id: 'p3',
        fileNo: 'LM-2026-1043',
        tcNo: '51928374610',
        name: 'Defne Karahan',
        age: 29,
        gender: 'Kadın',
        bloodType: 'B Rh-',
        phone: '+90 541 209 33 81',
        email: 'defne.karahan@mail.com',
        clinic: 'Nöroloji',
        status: 'Aktif Takip',
        heightCm: 170,
        weightKg: 58,
        chronic: ['Auralı Migren'],
        allergies: [],
        emergencyContact: 'Selma Karahan • +90 541 209 33 80',
        lastVisit: '2026-12-11',
        avatarHue: '#6366f1',
        vitals: [
          { date: '06 Ara', bpSys: 112, bpDia: 72, hr: 68, spo2: 99, temp: 36.4, glucose: 88 },
          { date: '09 Ara', bpSys: 114, bpDia: 74, hr: 70, spo2: 99, temp: 36.5, glucose: 90 },
          { date: '11 Ara', bpSys: 110, bpDia: 70, hr: 66, spo2: 99, temp: 36.5, glucose: 87 }
        ],
        notes: [
          { date: '11.12.2026', author: 'Doç. Dr. Deniz Arslan', text: 'Beyin MR temiz. Atak sıklığı ayda 4ten 1e geriledi.' }
        ]
      },
      {
        id: 'p4',
        fileNo: 'LM-2026-1044',
        tcNo: '18273645902',
        name: 'Emre Yıldırım',
        age: 56,
        gender: 'Erkek',
        bloodType: 'AB Rh+',
        phone: '+90 505 612 44 90',
        email: 'emre.yildirim@mail.com',
        clinic: 'Kardiyoloji',
        status: 'Yatan Hasta',
        heightCm: 175,
        weightKg: 84,
        chronic: ['Koroner Arter Hastalığı', 'Hipertansiyon'],
        allergies: ['Aspirin Duyarlılığı'],
        emergencyContact: 'Leyla Yıldırım • +90 505 612 44 91',
        lastVisit: '2026-12-12',
        avatarHue: '#e11d48',
        vitals: [
          { date: '09 Ara', bpSys: 146, bpDia: 92, hr: 88, spo2: 96, temp: 36.9, glucose: 112 },
          { date: '11 Ara', bpSys: 138, bpDia: 86, hr: 80, spo2: 97, temp: 36.7, glucose: 106 },
          { date: '12 Ara', bpSys: 130, bpDia: 82, hr: 75, spo2: 98, temp: 36.6, glucose: 102 }
        ],
        notes: [
          { date: '12.12.2026', author: 'Uzm. Dr. Elif Kaya', text: 'Troponin değerleri normal aralığa indi. Taburculuk öncesi son EKO planlandı.' }
        ]
      },
      {
        id: 'p5',
        fileNo: 'LM-2026-1045',
        tcNo: '64738291054',
        name: 'Hülya Öztürk',
        age: 41,
        gender: 'Kadın',
        bloodType: '0 Rh-',
        phone: '+90 555 319 88 12',
        email: 'hulya.ozturk@mail.com',
        clinic: 'Dahiliye',
        status: 'Aktif Takip',
        heightCm: 162,
        weightKg: 64,
        chronic: ['Hipotiroidi'],
        allergies: [],
        emergencyContact: 'Kemal Öztürk • +90 555 319 88 13',
        lastVisit: '2026-12-10',
        avatarHue: '#f59e0b',
        vitals: [
          { date: '08 Ara', bpSys: 118, bpDia: 76, hr: 65, spo2: 99, temp: 36.4, glucose: 91 },
          { date: '10 Ara', bpSys: 120, bpDia: 78, hr: 67, spo2: 99, temp: 36.5, glucose: 89 }
        ],
        notes: [
          { date: '10.12.2026', author: 'Prof. Dr. Kerem Aydın', text: 'TSH normal düzeyde, mevcut levotiroksin dozu ile devam.' }
        ]
      },
      {
        id: 'p6',
        fileNo: 'LM-2026-1046',
        tcNo: '73829104568',
        name: 'Arda Demirtaş',
        age: 9,
        gender: 'Erkek',
        bloodType: 'A Rh+',
        phone: '+90 536 774 10 28',
        email: 'veli.demirtas@mail.com',
        clinic: 'Pediatri',
        status: 'Tamamlandı',
        heightCm: 136,
        weightKg: 31,
        chronic: ['Mevsimsel Alerjik Rinit'],
        allergies: ['Polen', 'Fıstık'],
        emergencyContact: 'Seda Demirtaş (Annesi) • +90 536 774 10 28',
        lastVisit: '2026-12-12',
        avatarHue: '#ec4899',
        vitals: [
          { date: '10 Ara', bpSys: 102, bpDia: 66, hr: 90, spo2: 99, temp: 37.4, glucose: 86 },
          { date: '12 Ara', bpSys: 100, bpDia: 64, hr: 84, spo2: 99, temp: 36.6, glucose: 85 }
        ],
        notes: [
          { date: '12.12.2026', author: 'Uzm. Dr. Selin Aksoy', text: 'Üst solunum yolu enfeksiyonu geriledi. Büyüme persentili normal.' }
        ]
      }
    ],
    appointments: [
      { id: 'a1', patientId: 'p1', doctorId: 'd1', clinic: 'Kardiyoloji', date: '2026-12-12', time: '09:30', type: 'Rutin Kontrol', mode: 'Poliklinik', status: 'Onaylandı', notes: 'Tansiyon günlüğü ve EKG değerlendirmesi' },
      { id: 'a2', patientId: 'p2', doctorId: 'd2', clinic: 'Dahiliye', date: '2026-12-12', time: '11:00', type: 'Takip Muayenesi', mode: 'Poliklinik', status: 'Onaylandı', notes: 'HbA1c ve açlık glukoz tahlili yorumlanacak' },
      { id: 'a3', patientId: 'p4', doctorId: 'd1', clinic: 'Kardiyoloji', date: '2026-12-12', time: '14:00', type: 'Yeni Konsültasyon', mode: 'Yatan Servis', status: 'Beklemede', notes: 'Taburculuk öncesi EKO ve ilaç planlaması' },
      { id: 'a4', patientId: 'p3', doctorId: 'd3', clinic: 'Nöroloji', date: '2026-12-12', time: '15:20', type: 'Online Görüşme', mode: 'Tele-Sağlık', status: 'Beklemede', notes: 'Migren profilaksisi aylık kontrol' },
      { id: 'a5', patientId: 'p5', doctorId: 'd2', clinic: 'Dahiliye', date: '2026-12-12', time: '16:10', type: 'Tetkik Sonucu', mode: 'Poliklinik', status: 'Tamamlandı', notes: 'Tiroid paneli kontrol edildi' },
      { id: 'a6', patientId: 'p6', doctorId: 'd4', clinic: 'Pediatri', date: '2026-12-12', time: '10:15', type: 'Aşı & Gelişim', mode: 'Poliklinik', status: 'Tamamlandı', notes: 'Mevsimsel kontrol tamamlandı' },
      { id: 'a7', patientId: 'p1', doctorId: 'd1', clinic: 'Kardiyoloji', date: '2026-12-14', time: '10:00', type: 'Holter Çıkarımı', mode: 'Poliklinik', status: 'Onaylandı', notes: '24 saatlik ritim holter değerlendirmesi' },
      { id: 'a8', patientId: 'p2', doctorId: 'd2', clinic: 'Dahiliye', date: '2026-12-15', time: '13:30', type: 'Diyet Takip', mode: 'Tele-Sağlık', status: 'Beklemede', notes: 'Kan şekeri ölçüm tablosu kontrolü' }
    ],
    prescriptions: [
      {
        id: 'rx1',
        code: 'RX-8942K',
        patientId: 'p1',
        doctorId: 'd1',
        date: '2026-12-12',
        diagnosisCode: 'I10',
        diagnosisName: 'Esansiyel (Primer) Hipertansiyon',
        status: 'Aktif',
        validUntil: '2027-01-12',
        medications: [
          { name: 'Beloc Zok 50 mg Tablet', dosage: '50 mg', frequency: '1x1 Sabah (Tok)', duration: '30 Gün', note: 'Düzenli saatte alınmalı' },
          { name: 'Ferro Sanol Duodenal Kapsül', dosage: '100 mg', frequency: '1x1 Aç', duration: '30 Gün', note: 'Süt ürünleriyle birlikte almayın' }
        ]
      },
      {
        id: 'rx2',
        code: 'RX-8940M',
        patientId: 'p2',
        doctorId: 'd2',
        date: '2026-12-11',
        diagnosisCode: 'E11',
        diagnosisName: 'İnsüline Bağımlı Olmayan Diyabetes Mellitus',
        status: 'Yenileme Bekliyor',
        validUntil: '2026-12-15',
        medications: [
          { name: 'Glucophage 1000 mg Film Tablet', dosage: '1000 mg', frequency: '2x1 Sabah-Akşam (Tok)', duration: '30 Gün', note: 'Yemek sonrası bol su ile' },
          { name: 'Lipitor 20 mg Film Tablet', dosage: '20 mg', frequency: '1x1 Gece', duration: '30 Gün', note: 'Yatmadan önce' }
        ]
      },
      {
        id: 'rx3',
        code: 'RX-8937D',
        patientId: 'p3',
        doctorId: 'd3',
        date: '2026-12-10',
        diagnosisCode: 'G43.1',
        diagnosisName: 'Auralı Migren',
        status: 'Eczaneden Alındı',
        validUntil: '2027-01-10',
        medications: [
          { name: 'Relpax 40 mg Film Tablet', dosage: '40 mg', frequency: 'Atak Başlangıcında 1 adet', duration: 'Lüzum Halinde', note: '24 saatte en fazla 2 tablet' },
          { name: 'Magnezyum Sitrat 200 mg', dosage: '200 mg', frequency: '1x1 Akşam', duration: '30 Gün', note: 'Destek tedavi' }
        ]
      },
      {
        id: 'rx4',
        code: 'RX-8931E',
        patientId: 'p4',
        doctorId: 'd1',
        date: '2026-12-09',
        diagnosisCode: 'I25.1',
        diagnosisName: 'Aterosklerotik Kalp Hastalığı',
        status: 'Aktif',
        validUntil: '2027-01-09',
        medications: [
          { name: 'Plavix 75 mg Film Tablet', dosage: '75 mg', frequency: '1x1 Öğle (Tok)', duration: '30 Gün', note: 'Aspirin duyarlılığı nedeniyle alternatif antiagregan' },
          { name: 'Concor 5 mg Film Tablet', dosage: '5 mg', frequency: '1x1 Sabah', duration: '30 Gün', note: 'Nabız 55 altına düşerse hekime bildirin' }
        ]
      }
    ],
    reports: [
      {
        id: 'r1',
        patientId: 'p1',
        doctorId: 'd1',
        type: 'Tam Kan & Biyokimya',
        category: 'Laboratuvar',
        date: '12.12.2026',
        status: 'Hazır',
        summary: 'Genel metabolik değerler stabil, ferritin hafif düşük sınırda.',
        doctorNote: 'Oral demir takviyesine devam edilmesi uygundur. 1 ay sonra kontrol ferritin önerilir.',
        biomarkers: [
          { name: 'Hemoglobin (HGB)', value: 12.1, unit: 'g/dL', min: 12.0, max: 15.5, status: 'Normal' },
          { name: 'Ferritin', value: 16, unit: 'ng/mL', min: 20, max: 150, status: 'Düşük' },
          { name: 'Açlık Kan Şekeri', value: 91, unit: 'mg/dL', min: 70, max: 100, status: 'Normal' },
          { name: 'Potasyum (K)', value: 4.3, unit: 'mmol/L', min: 3.5, max: 5.1, status: 'Normal' }
        ]
      },
      {
        id: 'r2',
        patientId: 'p2',
        doctorId: 'd2',
        type: 'Diyabet & Lipid Paneli',
        category: 'Laboratuvar',
        date: '12.12.2026',
        status: 'Kritik İnceleme',
        summary: 'HbA1c ve LDL kolesterol hedef değerin üzerinde saptandı.',
        doctorNote: 'Glisemik kontrol için doz ayarlaması yapıldı; diyetisyen konsültasyonu planlandı.',
        biomarkers: [
          { name: 'HbA1c', value: 7.4, unit: '%', min: 4.0, max: 5.6, status: 'Yüksek' },
          { name: 'Açlık Glukozu', value: 138, unit: 'mg/dL', min: 70, max: 100, status: 'Yüksek' },
          { name: 'LDL Kolesterol', value: 146, unit: 'mg/dL', min: 0, max: 100, status: 'Yüksek' },
          { name: 'Kreatinin', value: 0.96, unit: 'mg/dL', min: 0.7, max: 1.3, status: 'Normal' }
        ]
      },
      {
        id: 'r3',
        patientId: 'p4',
        doctorId: 'd1',
        type: 'Kardiyak Troponin & EKG',
        category: 'Kardiyoloji',
        date: '11.12.2026',
        status: 'Hazır',
        summary: 'Troponin-I normal sınıra döndü, ST-T segment değişikliği izlenmedi.',
        doctorNote: 'Klinik stabilizasyon sağlandı. EKO sonrası taburculuk planlanabilir.',
        biomarkers: [
          { name: 'Troponin I (hs)', value: 11, unit: 'ng/L', min: 0, max: 19, status: 'Normal' },
          { name: 'NT-proBNP', value: 118, unit: 'pg/mL', min: 0, max: 125, status: 'Normal' },
          { name: 'CRP (Yüksek Duyarlı)', value: 3.2, unit: 'mg/L', min: 0, max: 5.0, status: 'Normal' }
        ]
      },
      {
        id: 'r4',
        patientId: 'p3',
        doctorId: 'd3',
        type: 'Kranial MR Görüntüleme',
        category: 'Radyoloji',
        date: '10.12.2026',
        status: 'Hazır',
        summary: 'İntrakraniyal parankim ve vasküler yapılar tamamen normal.',
        doctorNote: 'Sekonder baş ağrısı nedeni dışlandı. Primer migren protokolü sürdürülüyor.',
        biomarkers: [
          { name: 'Ventriküler Sistem', value: 100, unit: '% Normal', min: 80, max: 100, status: 'Normal' },
          { name: 'Sinüs Havalanması', value: 95, unit: '% Normal', min: 80, max: 100, status: 'Normal' }
        ]
      }
    ],
    threads: [
      {
        id: 't1',
        patientId: 'p1',
        role: 'Hasta • Kardiyoloji',
        online: true,
        unread: 2,
        messages: [
          { sender: 'patient', text: 'Merhaba Elif Hanım, son 3 gündür sabah tansiyonlarım 120/78 civarında seyrediyor.', time: '09:12' },
          { sender: 'doctor', text: 'Harika haber Zeynep Hanım, ilaca tam uyumunuz çok etkili olmuş. Tuz kısıtlamasına devam edelim.', time: '09:18' },
          { sender: 'patient', text: 'Bugünkü 09:30 randevum için tahlillerim çıktı mı acaba?', time: '09:24' }
        ]
      },
      {
        id: 't2',
        patientId: 'p2',
        role: 'Hasta • Dahiliye',
        online: false,
        unread: 1,
        messages: [
          { sender: 'patient', text: 'İyi günler hocam, şeker ilacımın bitmesine 3 gün kaldı. Reçete yenileyebilir miyiz?', time: '10:05' }
        ]
      },
      {
        id: 't3',
        patientId: 'p3',
        role: 'Hasta • Nöroloji',
        online: true,
        unread: 0,
        messages: [
          { sender: 'doctor', text: 'Defne Hanım, MR sonucunuz sisteme yüklendi ve her şey temiz görünüyor.', time: 'Dün 17:40' },
          { sender: 'patient', text: 'Çok rahatladım hocam, teşekkür ederim. 15:20 online görüşmede buluşuruz.', time: 'Dün 18:02' }
        ]
      },
      {
        id: 't4',
        patientId: 'p4',
        role: 'Yatan Hasta • 3. Kat',
        online: true,
        unread: 0,
        messages: [
          { sender: 'doctor', text: 'Emre Bey, bugünkü troponin sonucunuz normal sınıra indi. Öğleden sonra EKO kontrolü yapacağız.', time: '08:50' },
          { sender: 'patient', text: 'Teşekkürler doktor hanım, göğsümde hiçbir ağrı hissetmiyorum.', time: '08:55' }
        ]
      }
    ],
    invoices: [
      { id: 'inv1', no: 'FTR-2026-0891', patientId: 'p1', date: '12.12.2026', method: 'Özel Sigorta', status: 'Ödendi', items: [{ desc: 'Kardiyoloji Uzman Muayenesi', amount: 1850 }, { desc: '12 Kanal EKG Çekimi', amount: 450 }] },
      { id: 'inv2', no: 'FTR-2026-0892', patientId: 'p2', date: '12.12.2026', method: 'Kredi Kartı', status: 'Bekliyor', items: [{ desc: 'Dahiliye Takip Muayenesi', amount: 1500 }, { desc: 'Diyabet & Lipid Kan Paneli', amount: 980 }] },
      { id: 'inv3', no: 'FTR-2026-0893', patientId: 'p3', date: '11.12.2026', method: 'Online Ödeme', status: 'Ödendi', items: [{ desc: 'Tele-Sağlık Nöroloji Görüşmesi', amount: 1350 }] },
      { id: 'inv4', no: 'FTR-2026-0894', patientId: 'p4', date: '11.12.2026', method: 'SGK + Tamamlayıcı', status: 'Kısmi', items: [{ desc: 'Servis Yatış (2 Gün)', amount: 5200 }, { desc: 'Troponin & Kardiyak Panel', amount: 1400 }] },
      { id: 'inv5', no: 'FTR-2026-0895', patientId: 'p5', date: '10.12.2026', method: 'Nakit', status: 'Ödendi', items: [{ desc: 'Dahiliye Muayenesi', amount: 1500 }, { desc: 'Tiroid Paneli', amount: 720 }] }
    ],
    notifications: [
      { id: 'n1', type: 'danger', title: 'Kritik Laboratuvar Değeri', body: 'Mert Canpolat (HbA1c: %7.4) sonuçları hekim onayı bekliyor.', time: '8 dk önce', read: false, target: 'reports' },
      { id: 'n2', type: 'warning', title: 'Reçete Yenileme Talebi', body: 'RX-8940M kodlu diyabet reçetesi için yenileme istendi.', time: '22 dk önce', read: false, target: 'prescriptions' },
      { id: 'n3', type: 'info', title: 'Yeni Online Randevu', body: 'Defne Karahan 15:20 Tele-Sağlık görüşmesi için onay bekliyor.', time: '1 saat önce', read: false, target: 'appointments' },
      { id: 'n4', type: 'success', title: 'EKO Cihazı Kalibrasyonu', body: 'Oda 304 kardiyak cihaz bakımı başarıyla tamamlandı.', time: 'Dün', read: true, target: 'settings' }
    ],
    analytics: {
      weeklyActivity: {
        'Tüm Klinikler': [
          { label: 'Pzt', visits: 14, newPatients: 4 },
          { label: 'Sal', visits: 19, newPatients: 6 },
          { label: 'Çar', visits: 24, newPatients: 10 },
          { label: 'Per', visits: 12, newPatients: 3 },
          { label: 'Cum', visits: 18, newPatients: 6 },
          { label: 'Cmt', visits: 15, newPatients: 5 },
          { label: 'Paz', visits: 8, newPatients: 2 }
        ],
        'Kardiyoloji': [
          { label: 'Pzt', visits: 5, newPatients: 2 },
          { label: 'Sal', visits: 7, newPatients: 2 },
          { label: 'Çar', visits: 9, newPatients: 4 },
          { label: 'Per', visits: 4, newPatients: 1 },
          { label: 'Cum', visits: 7, newPatients: 2 },
          { label: 'Cmt', visits: 5, newPatients: 2 },
          { label: 'Paz', visits: 3, newPatients: 1 }
        ],
        'Dahiliye': [
          { label: 'Pzt', visits: 4, newPatients: 1 },
          { label: 'Sal', visits: 6, newPatients: 2 },
          { label: 'Çar', visits: 8, newPatients: 3 },
          { label: 'Per', visits: 5, newPatients: 1 },
          { label: 'Cum', visits: 6, newPatients: 2 },
          { label: 'Cmt', visits: 5, newPatients: 2 },
          { label: 'Paz', visits: 2, newPatients: 0 }
        ],
        'Nöroloji': [
          { label: 'Pzt', visits: 3, newPatients: 1 },
          { label: 'Sal', visits: 3, newPatients: 1 },
          { label: 'Çar', visits: 4, newPatients: 2 },
          { label: 'Per', visits: 2, newPatients: 1 },
          { label: 'Cum', visits: 3, newPatients: 1 },
          { label: 'Cmt', visits: 3, newPatients: 1 },
          { label: 'Paz', visits: 2, newPatients: 1 }
        ],
        'Pediatri': [
          { label: 'Pzt', visits: 2, newPatients: 0 },
          { label: 'Sal', visits: 3, newPatients: 1 },
          { label: 'Çar', visits: 3, newPatients: 1 },
          { label: 'Per', visits: 1, newPatients: 0 },
          { label: 'Cum', visits: 2, newPatients: 1 },
          { label: 'Cmt', visits: 2, newPatients: 0 },
          { label: 'Paz', visits: 1, newPatients: 0 }
        ]
      },
      vitalTrends: [
        { day: 'Paz', sys: 118, hr: 72, spo2: 98, glucose: 98 },
        { day: 'Pzt', sys: 126, hr: 78, spo2: 98, glucose: 106 },
        { day: 'Sal', sys: 121, hr: 71, spo2: 99, glucose: 101 },
        { day: 'Çar', sys: 119, hr: 69, spo2: 98, glucose: 96 },
        { day: 'Per', sys: 120, hr: 72, spo2: 99, glucose: 94 },
        { day: 'Cum', sys: 124, hr: 76, spo2: 98, glucose: 99 },
        { day: 'Cmt', sys: 132, hr: 82, spo2: 97, glucose: 108 }
      ]
    }
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  let state = loadState();
  const listeners = [];

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.patients && parsed.appointments) {
          return Object.assign(clone(DEFAULT_DATA), parsed);
        }
      }
    } catch (e) {
      // Fallback to default seed
    }
    return clone(DEFAULT_DATA);
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota issues
    }
    listeners.forEach(function (fn) {
      try { fn(state); } catch (err) {}
    });
  }

  function getState() {
    return state;
  }

  function subscribe(fn) {
    listeners.push(fn);
  }

  function resetAll() {
    state = clone(DEFAULT_DATA);
    save();
  }

  function findPatient(id) {
    return state.patients.find(function (p) { return p.id === id; }) || state.patients[0];
  }

  function findDoctor(id) {
    return state.doctors.find(function (d) { return d.id === id; }) || state.doctors[0];
  }

  function uid(prefix) {
    return prefix + '_' + Math.random().toString(36).slice(2, 8);
  }

  return {
    getState: getState,
    save: save,
    subscribe: subscribe,
    resetAll: resetAll,
    findPatient: findPatient,
    findDoctor: findDoctor,
    uid: uid
  };
})();
