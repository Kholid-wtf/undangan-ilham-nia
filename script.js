// =========================================================================
// 1. KONFIGURASI GOOGLE MAPS (PLUS CODE WH6C+GXQ PASIRHUNI)
// =========================================================================
const GOOGLE_MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=WH6C%2BGXQ+Pasirhuni%2C+Bandung+Regency%2C+West+Java';

document.querySelectorAll('.maps-link-target').forEach((link) => {
  link.href = GOOGLE_MAPS_URL;
});

// =========================================================================
// 2. KONFIGURASI FIREBASE FIRESTORE (SUDAH TERPASANG)
// =========================================================================
const firebaseConfig = {
  apiKey: "AIzaSyApoBlGd6eLVqbazZSzjaraCrRUKgVDw4k",
  authDomain: "ilham-nia-wedding.firebaseapp.com",
  projectId: "ilham-nia-wedding",
  storageBucket: "ilham-nia-wedding.firebasestorage.app",
  messagingSenderId: "625343860772",
  appId: "1:625343860772:web:baee2523ea18630ade88b1"
};

let db = null;
const COLLECTION_NAME = 'ucapan_ilham_nia';

if (firebaseConfig.apiKey && firebaseConfig.projectId && typeof firebase !== 'undefined') {
  firebase.initializeApp(firebaseConfig);
  db = firebase.firestore();
}

// =========================================================================
// 3. NAMA TAMU OTOMATIS DARI URL (?to=Nama+Tamu) & MODE ADMIN (?admin=1)
// =========================================================================
const urlParams = new URLSearchParams(window.location.search);
const guestParam = urlParams.get('to');
if (guestParam && guestParam.trim() !== '') {
  document.getElementById('guestNameDisplay').textContent = guestParam;
  document.getElementById('senderName').value = guestParam;
  document.getElementById('previewSender').textContent = '— ' + guestParam;
}

if (urlParams.get('admin') === '1') {
  document.getElementById('adminModal').classList.add('active');
  const currentOrigin = window.location.href.split('?')[0];
  if (currentOrigin.startsWith('http')) {
    document.getElementById('baseInviteUrl').value = currentOrigin;
  }
}

function generateGuestLinks() {
  const baseUrl = document.getElementById('baseInviteUrl').value.trim() || 'https://ilham-nia.vercel.app';
  const rawNames = document.getElementById('guestNamesInput').value.split('\n');
  const container = document.getElementById('generatedLinksList');
  container.innerHTML = '';

  rawNames.forEach((line) => {
    const name = line.trim();
    if (!name) return;
    const cleanBase = baseUrl.replace(/\/$/, '');
    const fullLink = `${cleanBase}/?to=${encodeURIComponent(name)}`;
    const waMessage = `Assalamu'alaikum Wr. Wb.\n\nTanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i *${name}* untuk hadir dan memberikan doa restu pada acara pernikahan kami:\n\n*Ilham Sudarmawan & Neng Nia Yuningsih*\n\nInfo lengkap & lokasi acara:\n${fullLink}\n\nMerupakan suatu kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir. Terima kasih.`;

    const row = document.createElement('div');
    row.className = 'gen-item';
    row.innerHTML = `
      <span><strong>${escapeHtml(name)}</strong></span>
      <button type="button" class="btn-copy">Salin Teks WA</button>
    `;
    row.querySelector('button').addEventListener('click', () => {
      copyText(waMessage, `Undangan WA untuk ${name} disalin`);
    });
    container.appendChild(row);
  });
}

// =========================================================================
// 4. BUKA UNDANGAN + MULAI MUSIK LATAR & AUTO-SLIDE SAMPING
// =========================================================================
const coverScreen = document.getElementById('coverScreen');
const btnOpen = document.getElementById('btnOpenInvitation');
const bgMusic = document.getElementById('bgMusic');
const floatingControls = document.getElementById('floatingControls');
const musicIcon = document.getElementById('musicIcon');
let isPlaying = false;

btnOpen.addEventListener('click', () => {
  coverScreen.classList.add('opened');
  document.body.classList.remove('locked');
  floatingControls.style.display = 'flex';
  startAllHorizontalAutoSlides();

  bgMusic.play().then(() => {
    isPlaying = true;
    musicIcon.classList.add('spinning');
  }).catch(() => {
    isPlaying = false;
    musicIcon.classList.remove('spinning');
  });
});

document.getElementById('btnMusic').addEventListener('click', () => {
  if (isPlaying) {
    bgMusic.pause();
    isPlaying = false;
    musicIcon.classList.remove('spinning');
    showToast('Musik dijeda');
  } else {
    bgMusic.play();
    isPlaying = true;
    musicIcon.classList.add('spinning');
    showToast('Memutar: Nadin Amizah - Di Akhir Perang');
  }
});

// =========================================================================
// 5. FITUR AUTO-SCROLL VERTIKAL HALUS
// =========================================================================
let autoScrollInterval = null;
const btnAutoScroll = document.getElementById('btnAutoScroll');
const scrollIcon = document.getElementById('scrollIcon');

btnAutoScroll.addEventListener('click', () => {
  if (autoScrollInterval) {
    clearInterval(autoScrollInterval);
    autoScrollInterval = null;
    scrollIcon.innerHTML = '<polygon points="5 3 19 12 5 21 5 3"></polygon>';
    showToast('Auto-scroll berhenti');
  } else {
    autoScrollInterval = setInterval(() => {
      window.scrollBy(0, 1);
      if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 2) {
        clearInterval(autoScrollInterval);
        autoScrollInterval = null;
        scrollIcon.innerHTML = '<polygon points="5 3 19 12 5 21 5 3"></polygon>';
      }
    }, 22);
    scrollIcon.innerHTML = '<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>';
    showToast('Auto-scroll aktif');
  }
});

// =========================================================================
// 6. AUTO-SLIDE SAMPING OTOMATIS (LANGSUNG BERGERAK SAAT TERLIHAT DI LAYAR)
// =========================================================================
const carouselControllers = {};

function setupAutoCarousel({ trackId, slideSelector, dotsId, counterId, intervalMs }) {
  const track = document.getElementById(trackId);
  if (!track) return;

  const slides = track.querySelectorAll(slideSelector);
  const total = slides.length;
  if (total <= 1) return;

  let currentIndex = 0;
  let timer = null;
  let initialKickoff = null;
  let resumeTimeout = null;
  let isInView = false;

  function updateIndicators(idx) {
    currentIndex = idx;
    if (dotsId) {
      const dotsWrap = document.getElementById(dotsId);
      if (dotsWrap) {
        dotsWrap.querySelectorAll('.dot').forEach((d, i) => {
          d.classList.toggle('active', i === idx);
        });
      }
    }
    if (counterId) {
      const counterEl = document.getElementById(counterId);
      if (counterEl) {
        counterEl.textContent = `${idx + 1} / ${total}`;
      }
    }
  }

  function goToSlide(idx) {
    const targetIdx = ((idx % total) + total) % total;
    const targetSlide = slides[targetIdx];
    if (!targetSlide) return;

    const targetLeft = targetSlide.offsetLeft - (track.clientWidth - targetSlide.offsetWidth) / 2;
    track.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    updateIndicators(targetIdx);
  }

  function stopAuto() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    if (initialKickoff) {
      clearTimeout(initialKickoff);
      initialKickoff = null;
    }
    if (resumeTimeout) {
      clearTimeout(resumeTimeout);
      resumeTimeout = null;
    }
  }

  function startAuto(quickStart = false) {
    stopAuto();
    if (quickStart) {
      initialKickoff = setTimeout(() => {
        goToSlide(currentIndex + 1);
        timer = setInterval(() => {
          goToSlide(currentIndex + 1);
        }, intervalMs);
      }, 1500);
    } else {
      timer = setInterval(() => {
        goToSlide(currentIndex + 1);
      }, intervalMs);
    }
  }

  function pauseTemporarily() {
    stopAuto();
    resumeTimeout = setTimeout(() => {
      if (isInView) startAuto(false);
    }, 4000);
  }

  // Pantau geseran manual
  track.addEventListener('scroll', () => {
    let closestIdx = 0;
    let minDiff = Infinity;
    const trackCenter = track.scrollLeft + track.clientWidth / 2;

    slides.forEach((slide, i) => {
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
      const diff = Math.abs(trackCenter - slideCenter);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = i;
      }
    });
    updateIndicators(closestIdx);
  }, { passive: true });

  // Jeda sejenak saat disentuh/ditahan
  track.addEventListener('touchstart', pauseTemporarily, { passive: true });
  track.addEventListener('pointerdown', pauseTemporarily, { passive: true });
  track.addEventListener('mouseenter', stopAuto);
  track.addEventListener('mouseleave', () => {
    if (isInView) startAuto(false);
  });

  // Otomatis mulai berjalan begitu bagian ini terlihat di layar
  const viewObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        isInView = entry.isIntersecting;
        if (entry.isIntersecting) {
          startAuto(true);
        } else {
          stopAuto();
        }
      });
    },
    { threshold: 0.35 }
  );
  viewObserver.observe(track);

  carouselControllers[trackId] = {
    step(dir) {
      goToSlide(currentIndex + dir);
      pauseTemporarily();
    },
    startAuto: () => startAuto(true)
  };
}

function manualSlide(trackId, direction) {
  if (carouselControllers[trackId]) {
    carouselControllers[trackId].step(direction);
  }
}

function startAllHorizontalAutoSlides() {
  Object.values(carouselControllers).forEach((ctrl) => ctrl.startAuto());
}

setupAutoCarousel({
  trackId: 'coupleTrack',
  slideSelector: '.horizontal-slide',
  dotsId: 'coupleDots',
  intervalMs: 3400
});

setupAutoCarousel({
  trackId: 'storyTrack',
  slideSelector: '.horizontal-slide',
  dotsId: 'storyDots',
  intervalMs: 4800
});

setupAutoCarousel({
  trackId: 'galleryTrack',
  slideSelector: '.gallery-slide',
  counterId: 'galleryCounter',
  intervalMs: 2600
});

// =========================================================================
// 7. LIVE COUNTDOWN KE MINGGU, 27 DESEMBER 2026 PUKUL 10:00 WIB
// =========================================================================
const targetDate = new Date('2026-12-27T10:00:00+07:00').getTime();

function updateCountdown() {
  const now = new Date().getTime();
  const distance = targetDate - now;

  let d = '00', h = '00', m = '00', s = '00';

  if (distance > 0) {
    d = String(Math.floor(distance / (1000 * 60 * 60 * 24))).padStart(2, '0');
    h = String(Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))).padStart(2, '0');
    m = String(Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
    s = String(Math.floor((distance % (1000 * 60)) / 1000)).padStart(2, '0');
  }

  const coverD = document.getElementById('coverCdDays');
  if (coverD) {
    coverD.textContent = d;
    document.getElementById('coverCdHours').textContent = h;
    document.getElementById('coverCdMinutes').textContent = m;
    document.getElementById('coverCdSeconds').textContent = s;
  }

  const mainD = document.getElementById('cdDays');
  if (mainD) {
    mainD.textContent = d;
    document.getElementById('cdHours').textContent = h;
    document.getElementById('cdMinutes').textContent = m;
    document.getElementById('cdSeconds').textContent = s;
  }
}
setInterval(updateCountdown, 1000);
updateCountdown();

// =========================================================================
// 8. TOGGLE AMPLOP DIGITAL & SALIN TEKS
// =========================================================================
const btnToggleGift = document.getElementById('btnToggleGift');
const giftCardsContainer = document.getElementById('giftCardsContainer');
const giftArrow = document.getElementById('giftArrow');

btnToggleGift.addEventListener('click', () => {
  const isOpen = giftCardsContainer.classList.toggle('open');
  giftArrow.innerHTML = isOpen ? '&#9652;' : '&#9662;';
});

function copyText(text, msg) {
  navigator.clipboard.writeText(text).then(() => {
    showToast(msg);
  });
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2400);
}

// =========================================================================
// 9. LIGHTBOX GALERI
// =========================================================================
function openLightbox(src) {
  document.getElementById('lightboxImg').src = src;
  document.getElementById('lightbox').classList.add('active');
}

// =========================================================================
// 10. KARTU UCAPAN DIGITAL & RSVP (FIREBASE REAL-TIME / LOCAL FALLBACK)
// =========================================================================
let selectedCardTheme = 'theme-noir';
const cardPreviewBox = document.getElementById('cardPreviewBox');
const senderNameInput = document.getElementById('senderName');
const senderMessageInput = document.getElementById('senderMessage');
const previewSender = document.getElementById('previewSender');
const previewMessage = document.getElementById('previewMessage');

document.querySelectorAll('.theme-option-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.theme-option-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectedCardTheme = btn.dataset.theme;
    cardPreviewBox.className = 'greeting-card-preview ' + selectedCardTheme;
  });
});

senderNameInput.addEventListener('input', () => {
  const val = senderNameInput.value.trim();
  previewSender.textContent = val ? '— ' + val : '— Nama Anda';
});

senderMessageInput.addEventListener('input', () => {
  const val = senderMessageInput.value.trim();
  previewMessage.textContent = val
    ? '“' + val + '”'
    : '“Selamat menempuh hidup baru, semoga sakinah mawaddah warahmah.”';
});

const STORAGE_KEY = 'rsvp_cards_ilham_nia_2026';
const defaultWishes = [
  {
    name: 'Keluarga Besar Cimaung',
    message: 'Barakallahu lakuma wa baraka alaikuma wa jama’a bainakuma fi khair. Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.',
    status: 'Hadir',
    theme: 'theme-noir'
  }
];

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function renderWishes(wishes) {
  const listEl = document.getElementById('wishesList');
  let hadirCount = 0;
  let tidakCount = 0;

  listEl.innerHTML = '';
  wishes.forEach((item) => {
    if (item.status === 'Hadir') hadirCount++;
    else tidakCount++;

    const cardTheme = item.theme || 'theme-noir';
    const div = document.createElement('div');
    div.className = 'wish-card-item ' + cardTheme;
    div.innerHTML = `
      <div class="wish-header">
        <span class="wish-sender">${escapeHtml(item.name)}</span>
        <span class="wish-badge ${item.status === 'Tidak Hadir' ? 'absent' : ''}">${escapeHtml(item.status)}</span>
      </div>
      <p class="wish-message">“${escapeHtml(item.message)}”</p>
    `;
    listEl.appendChild(div);
  });

  document.getElementById('countHadir').textContent = hadirCount;
  document.getElementById('countTidak').textContent = tidakCount;
}

if (db) {
  db.collection(COLLECTION_NAME)
    .orderBy('createdAt', 'desc')
    .onSnapshot(
      (snapshot) => {
        const wishes = [];
        snapshot.forEach((doc) => {
          wishes.push(doc.data());
        });
        renderWishes(wishes.length > 0 ? wishes : defaultWishes);
      },
      (err) => {
        console.error('Firestore listener error:', err);
        const saved = localStorage.getItem(STORAGE_KEY);
        renderWishes(saved ? JSON.parse(saved) : defaultWishes);
      }
    );
} else {
  const saved = localStorage.getItem(STORAGE_KEY);
  renderWishes(saved ? JSON.parse(saved) : defaultWishes);
}

document.getElementById('rsvpForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btnSubmit = document.getElementById('btnSubmitRsvp');
  const name = senderNameInput.value.trim();
  const message = senderMessageInput.value.trim();
  const status = document.getElementById('attendanceStatus').value;

  if (!name || !message || !status) return;

  btnSubmit.disabled = true;
  btnSubmit.textContent = 'Mengirim...';

  if (db) {
    try {
      await db.collection(COLLECTION_NAME).add({
        name,
        message,
        status,
        theme: selectedCardTheme,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      showToast('Kartu ucapan terkirim secara real-time');
    } catch (err) {
      console.error('Gagal menyimpan ke Firestore:', err);
      showToast('Gagal menyimpan ke Firebase, cek Rules Firestore');
    }
  } else {
    const saved = localStorage.getItem(STORAGE_KEY);
    const wishes = saved ? JSON.parse(saved) : [...defaultWishes];
    wishes.unshift({ name, message, status, theme: selectedCardTheme });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    renderWishes(wishes);
    showToast('Kartu ucapan tersimpan (Mode Lokal)');
  }

  senderMessageInput.value = '';
  previewMessage.textContent = '“Selamat menempuh hidup baru, semoga sakinah mawaddah warahmah.”';
  document.getElementById('attendanceStatus').selectedIndex = 0;
  btnSubmit.disabled = false;
  btnSubmit.textContent = 'Kirim Kartu Ucapan';
});

// =========================================================================
// 11. OBSERVER ANIMASI SCROLL (BAWAH, KIRI, DAN KANAN)
// =========================================================================
const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  },
  { threshold: 0.12 }
);
revealElements.forEach((el) => observer.observe(el));
