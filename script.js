// =========================================================================
// 1. KONFIGURASI GOOGLE MAPS (PLUS CODE WH6C+GXQ PASIRHUNI)
// =========================================================================
const GOOGLE_MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=WH6C%2BGXQ+Pasirhuni%2C+Bandung+Regency%2C+West+Java';

document.querySelectorAll('.maps-link-target').forEach((link) => {
  link.href = GOOGLE_MAPS_URL;
});

// =========================================================================
// 2. KONFIGURASI FIREBASE FIRESTORE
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
// 3. NAMA TAMU OTOMATIS (?to=Nama) & MODE ADMIN (?admin=1)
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
  const baseUrl = document.getElementById('baseInviteUrl').value.trim() || 'https://kholid-wtf.github.io/undangan-ilham-nia';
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
      <button type="button" class="btn-copy-glass">Salin Teks WA</button>
    `;
    row.querySelector('button').addEventListener('click', () => {
      copyText(waMessage, `Undangan WA untuk ${name} disalin`);
    });
    container.appendChild(row);
  });
}

// =========================================================================
// 4. BUKA UNDANGAN, ANIMASI REVEAL & AUTO-SCROLL HALUS
// =========================================================================
const coverScreen = document.getElementById('coverScreen');
const btnOpen = document.getElementById('btnOpenInvitation');
const scroller = document.getElementById('invitationScroller');
const secHero = document.getElementById('secHero');
const floatingBtns = document.getElementById('floatingBtns');
const btnAutoScroll = document.getElementById('btnAutoScroll');
const autoScrollIcon = document.getElementById('autoScrollIcon');
const bgMusic = document.getElementById('bgMusic');
const musicIcon = document.getElementById('musicIcon');

let isPlayingMusic = false;
let isAutoScrolling = false;
let scrollAccumulator = 0;
let lastFrameTime = null;
const AUTO_SCROLL_SPEED = 42; // piksel per detik

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  },
  {
    root: scroller,
    threshold: 0.12
  }
);

document.querySelectorAll('.reveal-up').forEach((el) => {
  revealObserver.observe(el);
});

function updateAutoScrollIcon() {
  autoScrollIcon.innerHTML = isAutoScrolling
    ? '<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>'
    : '<polygon points="5 3 19 12 5 21 5 3"></polygon>';
}

function autoScrollLoop(timestamp) {
  if (!isAutoScrolling) {
    lastFrameTime = null;
    return;
  }

  if (lastFrameTime !== null) {
    const deltaSec = (timestamp - lastFrameTime) / 1000;
    scrollAccumulator += AUTO_SCROLL_SPEED * deltaSec;

    if (scrollAccumulator >= 1) {
      const step = Math.floor(scrollAccumulator);
      scroller.scrollTop += step;
      scrollAccumulator -= step;
    }

    if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2) {
      isAutoScrolling = false;
      updateAutoScrollIcon();
      lastFrameTime = null;
      return;
    }
  }

  lastFrameTime = timestamp;
  requestAnimationFrame(autoScrollLoop);
}

function startAutoScroll() {
  if (isAutoScrolling) return;
  isAutoScrolling = true;
  lastFrameTime = null;
  updateAutoScrollIcon();
  requestAnimationFrame(autoScrollLoop);
}

function stopAutoScroll() {
  if (!isAutoScrolling) return;
  isAutoScrolling = false;
  lastFrameTime = null;
  updateAutoScrollIcon();
}

scroller.addEventListener('touchstart', stopAutoScroll, { passive: true });
scroller.addEventListener('wheel', stopAutoScroll, { passive: true });

btnAutoScroll.addEventListener('click', () => {
  if (isAutoScrolling) {
    stopAutoScroll();
    showToast('Auto-scroll dijeda');
  } else {
    if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4) {
      scroller.scrollTop = 0;
    }
    startAutoScroll();
    showToast('Auto-scroll aktif');
  }
});

btnOpen.addEventListener('click', () => {
  coverScreen.classList.add('opened');
  floatingBtns.style.display = 'flex';

  setTimeout(() => {
    secHero.classList.add('hero-entered');
  }, 180);

  setTimeout(() => {
    startAutoScroll();
  }, 3600);

  bgMusic.play().then(() => {
    isPlayingMusic = true;
    musicIcon.classList.add('spinning');
  }).catch(() => {
    isPlayingMusic = false;
    musicIcon.classList.remove('spinning');
  });
});

document.getElementById('btnMusic').addEventListener('click', () => {
  if (isPlayingMusic) {
    bgMusic.pause();
    isPlayingMusic = false;
    musicIcon.classList.remove('spinning');
    showToast('Musik dijeda');
  } else {
    bgMusic.play();
    isPlayingMusic = true;
    musicIcon.classList.add('spinning');
    showToast('Memutar: Nadin Amizah - Di Akhir Perang');
  }
});

// =========================================================================
// 5. LIVE COUNTDOWN KE MINGGU, 27 DESEMBER 2026 PUKUL 10:00 WIB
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

  document.getElementById('cdDays').textContent = d;
  document.getElementById('cdHours').textContent = h;
  document.getElementById('cdMinutes').textContent = m;
  document.getElementById('cdSeconds').textContent = s;
}
setInterval(updateCountdown, 1000);
updateCountdown();

// =========================================================================
// 6. LIGHTBOX FOTO, SALIN TEKS & TOAST
// =========================================================================
function openLightbox(src) {
  stopAutoScroll();
  document.getElementById('lightboxImg').src = src;
  document.getElementById('lightbox').classList.add('active');
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('active');
}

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
// 7. KARTU UCAPAN DIGITAL & RSVP (FIREBASE REAL-TIME)
// =========================================================================
let selectedCardTheme = 'theme-noir';
const cardPreviewBox = document.getElementById('cardPreviewBox');
const senderNameInput = document.getElementById('senderName');
const senderMessageInput = document.getElementById('senderMessage');
const previewSender = document.getElementById('previewSender');
const previewMessage = document.getElementById('previewMessage');

[senderNameInput, senderMessageInput, document.getElementById('attendanceStatus')].forEach((el) => {
  el.addEventListener('focus', stopAutoScroll);
});

document.querySelectorAll('.theme-chip').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.theme-chip').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectedCardTheme = btn.dataset.theme;
    cardPreviewBox.className = 'live-card-preview ' + selectedCardTheme;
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
    div.className = 'wish-item-box ' + cardTheme;
    div.innerHTML = `
      <div class="wish-top-row">
        <span class="wish-author-name">${escapeHtml(item.name)}</span>
        <span class="wish-status-tag">${escapeHtml(item.status)}</span>
      </div>
      <p class="wish-body-txt">“${escapeHtml(item.message)}”</p>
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
        snapshot.forEach((doc) => wishes.push(doc.data()));
        renderWishes(wishes.length > 0 ? wishes : defaultWishes);
      },
      () => {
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
      showToast('Gagal menyimpan ke Firebase, cek Rules Firestore');
    }
  } else {
    const saved = localStorage.getItem(STORAGE_KEY);
    const wishes = saved ? JSON.parse(saved) : [...defaultWishes];
    wishes.unshift({ name, message, status, theme: selectedCardTheme });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    renderWishes(wishes);
    showToast('Kartu ucapan tersimpan');
  }

  senderMessageInput.value = '';
  previewMessage.textContent = '“Selamat menempuh hidup baru, semoga sakinah mawaddah warahmah.”';
  document.getElementById('attendanceStatus').selectedIndex = 0;
  btnSubmit.disabled = false;
  btnSubmit.textContent = 'Kirim Ucapan';
});
