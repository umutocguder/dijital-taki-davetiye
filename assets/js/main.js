/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Contact: umutocgdr@gmail.com
 *
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under proprietary software license terms.
 * Any unauthorized reproduction, transfer, or distribution is strictly prohibited.
 */

import {
  DEFAULT_EVENT,
  TAKI_CATALOG,
  TEMPLATES,
  INITIAL_GIFTS,
  INITIAL_RSVPS,
  calculateTakiStats,
  calculateRsvpStats,
  generatePersonalizedInviteUrl
} from '../../src/invitationData.js';
import { metricsTracker } from '../../src/firebaseMetrics.js';

// Initialize Firebase Metrics & Telemetry (Rule 18)
metricsTracker.init();
metricsTracker.trackPageView();

// --- State Management ---
let currentEvent = { ...DEFAULT_EVENT };
let giftsList = [...INITIAL_GIFTS];
let rsvpsList = [...INITIAL_RSVPS];
let selectedCatalogItem = null;

// --- 1. Sound & Chimes (Web Audio API - Zero-Dependency) ---
let audioCtx = null;

function playAudioChime(freq = 523.25, duration = 0.8) {
  try {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.06, audioCtx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (err) {
    console.warn('Audio chime warning', err);
  }
}

// --- 2. Personalized Guest URL Detection ---
function initPersonalizedGuest() {
  const params = new URLSearchParams(window.location.search);
  const guestName = params.get('guest') || params.get('davetli') || params.get('kisi');

  if (guestName) {
    const banner = document.getElementById('guestBanner');
    const bannerName = document.getElementById('guestBannerName');
    const rsvpNameInput = document.getElementById('rsvpName');

    if (banner && bannerName) {
      bannerName.textContent = decodeURIComponent(guestName);
      banner.classList.remove('hidden');
    }
    if (rsvpNameInput) {
      rsvpNameInput.value = decodeURIComponent(guestName);
    }
  }
}

// --- 3. Interactive Wax-Seal Envelope ---
const envelopeCard = document.getElementById('envelopeCard');
const waxSealBtn = document.getElementById('waxSealBtn');

if (waxSealBtn && envelopeCard) {
  waxSealBtn.addEventListener('click', () => {
    envelopeCard.classList.add('opened');
    playAudioChime(659.25, 1.2); // Melodic opening chord E5
    triggerConfettiBurst(window.innerWidth / 2, window.innerHeight * 0.4);
    metricsTracker.trackWaxSealOpened();
  });
}

// --- 4. Wedding Countdown Timer ---
function updateCountdown() {
  const eventDateTime = new Date(`${currentEvent.date}T${currentEvent.time}:00`).getTime();
  const now = new Date().getTime();
  const diff = Math.max(0, eventDateTime - now);

  const seconds = Math.floor((diff / 1000) % 60);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  const daysEl = document.getElementById('timerDays');
  const hoursEl = document.getElementById('timerHours');
  const minutesEl = document.getElementById('timerMinutes');
  const secondsEl = document.getElementById('timerSeconds');

  if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
  if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
  if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, '0');
  if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, '0');
}
setInterval(updateCountdown, 1000);
updateCountdown();

// --- 5. Takı Merasimi Catalog & Vault Logic ---
function renderTakiCatalog() {
  const grid = document.getElementById('takiCatalogGrid');
  if (!grid) return;

  grid.innerHTML = TAKI_CATALOG.map(item => `
    <div class="taki-card glass-panel" data-item-id="${item.id}">
      <span class="taki-badge">${item.badge}</span>
      <span class="taki-card-icon">${item.icon}</span>
      <h4 class="taki-card-name">${item.name}</h4>
      <p class="taki-card-price">${item.estimatedPrice.toLocaleString('tr-TR')} ₺</p>
      <button class="btn-taki-select" data-item-id="${item.id}">Hediye Olarak Tak 🎁</button>
    </div>
  `).join('');

  grid.querySelectorAll('.btn-taki-select').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openTakiModal(btn.dataset.itemId);
    });
  });

  grid.querySelectorAll('.taki-card').forEach(card => {
    card.addEventListener('click', () => {
      openTakiModal(card.dataset.itemId);
    });
  });
}

function updateTakiStatsDisplay() {
  const stats = calculateTakiStats(giftsList);
  const goldEl = document.getElementById('statsTotalGold');
  const cashEl = document.getElementById('statsTotalCash');
  const countEl = document.getElementById('statsGiftCount');

  if (goldEl) goldEl.textContent = `${stats.totalGoldGrams} gr`;
  if (cashEl) cashEl.textContent = `${stats.totalCash.toLocaleString('tr-TR')} ₺`;
  if (countEl) countEl.textContent = `${stats.totalCount} Hediye`;
}

function renderGiftsStream() {
  const stream = document.getElementById('giftsStream');
  if (!stream) return;

  stream.innerHTML = giftsList.slice(-6).reverse().map(gift => {
    const displayName = gift.isPrivate ? 'Gizli Bir Dost 🕊️' : gift.senderName;
    return `
      <div class="stream-item glass-panel">
        <div class="stream-left">
          <span class="stream-gift-icon">🪙</span>
          <div>
            <div class="stream-name">${displayName} <small style="color:var(--gold-primary); font-weight:normal;">(${gift.itemName})</small></div>
            <div class="stream-msg">${gift.message || 'Bir ömür boyu mutluluklar dileriz!'}</div>
          </div>
        </div>
        <div class="stream-amount">${gift.amount.toLocaleString('tr-TR')} ₺</div>
      </div>
    `;
  }).join('');
}

// Modal handling
const takiModal = document.getElementById('takiModal');
const closeTakiModalBtn = document.getElementById('closeTakiModalBtn');
const takiSendForm = document.getElementById('takiSendForm');
const modalItemId = document.getElementById('modalItemId');
const modalItemIcon = document.getElementById('modalItemIcon');
const modalItemTitle = document.getElementById('modalItemTitle');
const modalItemPrice = document.getElementById('modalItemPrice');
const customAmountGroup = document.getElementById('customAmountGroup');
const modalCustomAmount = document.getElementById('modalCustomAmount');

function openTakiModal(itemId) {
  selectedCatalogItem = TAKI_CATALOG.find(i => i.id === itemId) || TAKI_CATALOG[0];
  if (!takiModal) return;

  modalItemId.value = selectedCatalogItem.id;
  modalItemIcon.textContent = selectedCatalogItem.icon;
  modalItemTitle.textContent = `${selectedCatalogItem.name} Tak`;
  modalItemPrice.textContent = `${selectedCatalogItem.estimatedPrice.toLocaleString('tr-TR')} ₺`;

  if (selectedCatalogItem.id === 'nakit-hediye') {
    customAmountGroup.style.display = 'block';
    modalCustomAmount.required = true;
  } else {
    customAmountGroup.style.display = 'none';
    modalCustomAmount.required = false;
  }

  takiModal.classList.add('active');
  takiModal.setAttribute('aria-hidden', 'false');
  metricsTracker.trackTakiCatalogSelected(
    selectedCatalogItem.id,
    selectedCatalogItem.name,
    selectedCatalogItem.estimatedPrice
  );
}

function closeTakiModal() {
  if (takiModal) {
    takiModal.classList.remove('active');
    takiModal.setAttribute('aria-hidden', 'true');
  }
}

if (closeTakiModalBtn) closeTakiModalBtn.addEventListener('click', closeTakiModal);
if (takiModal) {
  takiModal.addEventListener('click', (e) => {
    if (e.target === takiModal) closeTakiModal();
  });
}

if (takiSendForm) {
  takiSendForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const senderName = document.getElementById('modalSenderName').value.trim();
    const message = document.getElementById('modalMessage').value.trim();
    const isPrivate = document.getElementById('modalIsPrivate').checked;

    let finalAmount = selectedCatalogItem.estimatedPrice;
    let goldGrams = selectedCatalogItem.goldGrams;

    if (selectedCatalogItem.id === 'nakit-hediye') {
      finalAmount = parseFloat(modalCustomAmount.value) || 1000;
      goldGrams = 0;
    }

    const newGift = {
      id: `GIFT-${Date.now()}`,
      senderName,
      itemId: selectedCatalogItem.id,
      itemName: selectedCatalogItem.name,
      amount: finalAmount,
      goldGrams,
      message,
      isPrivate,
      date: new Date().toISOString()
    };

    giftsList.push(newGift);
    updateTakiStatsDisplay();
    renderGiftsStream();
    closeTakiModal();
    takiSendForm.reset();

    // Firebase Telemetry event (Rule 18)
    metricsTracker.trackTakiGiftSent(
      selectedCatalogItem.id,
      selectedCatalogItem.name,
      finalAmount,
      isPrivate,
      !!message
    );

    playAudioChime(784, 1.0); // celebration tone
    triggerConfettiBurst(window.innerWidth / 2, window.innerHeight / 2);
    showToast(`Tebrikler! ${selectedCatalogItem.name} hediyeniz ve mesajınız çifte iletildi! 🎁`);
  });
}

// Copy IBAN
const copyIbanBtn = document.getElementById('copyIbanBtn');
if (copyIbanBtn) {
  copyIbanBtn.addEventListener('click', () => {
    const iban = document.getElementById('eventIbanText').textContent.trim();
    navigator.clipboard.writeText(iban).then(() => {
      showToast('IBAN numarası başarıyla kopyalandı! 📋');
    });
  });
}

// --- 6. LCV (RSVP) Logic ---
const rsvpForm = document.getElementById('rsvpForm');
const attendingDetailsGroup = document.getElementById('attendingDetailsGroup');

if (rsvpForm) {
  const attendanceRadios = rsvpForm.querySelectorAll('input[name="rsvpStatus"]');
  attendanceRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      if (radio.value === 'declined') {
        attendingDetailsGroup.style.display = 'none';
      } else {
        attendingDetailsGroup.style.display = 'block';
      }
    });
  });

  rsvpForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const guestName = document.getElementById('rsvpName').value.trim();
    const statusRadio = rsvpForm.querySelector('input[name="rsvpStatus"]:checked');
    const status = statusRadio ? statusRadio.value : 'attending';
    const guestCount = parseInt(document.getElementById('rsvpGuests').value, 10) || 1;
    const childrenCount = parseInt(document.getElementById('rsvpChildren').value, 10) || 0;
    const dietary = document.getElementById('rsvpDietary').value;
    const note = document.getElementById('rsvpNote').value.trim();

    const newRsvp = {
      id: `RSVP-${Date.now()}`,
      guestName,
      status,
      guestCount: status === 'attending' ? guestCount : 0,
      childrenCount: status === 'attending' ? childrenCount : 0,
      dietary,
      note,
      date: new Date().toISOString()
    };

    rsvpsList.push(newRsvp);
    updateRsvpStatsDisplay();
    renderAttendeeList();
    rsvpForm.reset();

    // Firebase Telemetry event (Rule 18)
    metricsTracker.trackRsvpSubmitted(status, newRsvp.guestCount, newRsvp.childrenCount, dietary);

    playAudioChime(587.33, 0.8);
    showToast(status === 'attending' ? 'Harika! Katılım bildiriminiz kaydedildi 🥳' : 'Yanıtınız iletildi, teşekkürler 💌');
  });
}

function updateRsvpStatsDisplay() {
  const stats = calculateRsvpStats(rsvpsList);
  const attEl = document.getElementById('rsvpAttendingCount');
  const decEl = document.getElementById('rsvpDeclinedCount');
  const totalEl = document.getElementById('rsvpTotalGuests');

  if (attEl) attEl.textContent = stats.attendingCount;
  if (decEl) decEl.textContent = stats.declinedCount;
  if (totalEl) totalEl.textContent = stats.totalGuests;
}

function renderAttendeeList() {
  const list = document.getElementById('attendeeList');
  if (!list) return;

  list.innerHTML = rsvpsList.slice(-6).reverse().map(r => {
    const isAttending = r.status === 'attending';
    const badgeClass = isAttending ? 'status-attending' : 'status-declined';
    const badgeText = isAttending ? `Geliyor (${r.guestCount} kişi)` : 'Katılamıyor';

    return `
      <li class="attendee-item">
        <strong>${r.guestName}</strong>
        <span class="attendee-status-badge ${badgeClass}">${badgeText}</span>
      </li>
    `;
  }).join('');
}

// --- 7. Personalized Link & WhatsApp Sharer ---
const generateLinkBtn = document.getElementById('generateLinkBtn');
const customGuestNameInput = document.getElementById('customGuestName');
const generatedLinkContainer = document.getElementById('generatedLinkContainer');
const generatedUrlInput = document.getElementById('generatedUrlInput');
const copyGeneratedUrlBtn = document.getElementById('copyGeneratedUrlBtn');
const whatsappShareBtn = document.getElementById('whatsappShareBtn');
const whatsappPreviewText = document.getElementById('whatsappPreviewText');

if (generateLinkBtn) {
  generateLinkBtn.addEventListener('click', () => {
    const guestName = customGuestNameInput.value.trim();
    if (!guestName) {
      alert('Lütfen misafir adını yazınız.');
      return;
    }

    const currentOrigin = window.location.origin;
    const personalizedUrl = generatePersonalizedInviteUrl(currentOrigin, guestName);

    generatedUrlInput.value = personalizedUrl;
    generatedLinkContainer.classList.remove('hidden');

    metricsTracker.trackPersonalizedLinkGenerated(guestName);

    const msgTemplate = `Sayın ${guestName}, bu mutlu günümüzde (${currentEvent.brideName} & ${currentEvent.groomName} ${currentEvent.eventType}) sizleri de aramızda görmekten büyük onur ve mutluluk duyarız. Davetiyeniz ve LCV katılım bildiriminiz için tıklayınız: ${personalizedUrl}`;
    whatsappPreviewText.textContent = `“${msgTemplate}”`;

    whatsappShareBtn.onclick = () => {
      metricsTracker.trackWhatsAppShare('personalized_invite');
      const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(msgTemplate)}`;
      window.open(waUrl, '_blank');
    };

    showToast('Özel davetiye linki hazırlandı! 🔗');
  });
}

if (copyGeneratedUrlBtn) {
  copyGeneratedUrlBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(generatedUrlInput.value).then(() => {
      showToast('Özel davetiye bağlantısı panoya kopyalandı! 📋');
    });
  });
}

// --- 8. Invitation Design Studio Controller ---
function initDesignerStudio() {
  const selector = document.getElementById('templateSelector');
  if (!selector) return;

  selector.innerHTML = TEMPLATES.map((tmpl, idx) => `
    <button type="button" class="template-btn ${idx === 0 ? 'active' : ''}" data-tmpl-id="${tmpl.id}">
      ${tmpl.name}
    </button>
  `).join('');

  selector.querySelectorAll('.template-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      selector.querySelectorAll('.template-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyTemplateTheme(btn.dataset.tmplId);
      const chosenTmpl = TEMPLATES.find(t => t.id === btn.dataset.tmplId);
      if (chosenTmpl) metricsTracker.trackTemplateChanged(chosenTmpl.id, chosenTmpl.name);
    });
  });

  const applyBtn = document.getElementById('applyDesignerBtn');
  if (applyBtn) {
    applyBtn.addEventListener('click', () => {
      currentEvent.brideName = document.getElementById('inputBrideName').value.trim();
      currentEvent.groomName = document.getElementById('inputGroomName').value.trim();
      currentEvent.eventType = document.getElementById('inputEventType').value;
      currentEvent.date = document.getElementById('inputEventDate').value;
      currentEvent.time = document.getElementById('inputEventTime').value;
      currentEvent.venueName = document.getElementById('inputVenueName').value.trim();
      currentEvent.address = document.getElementById('inputVenueAddress').value.trim();
      currentEvent.invitationText = document.getElementById('inputInviteText').value.trim();

      syncLivePreview();
      updateCountdown();
      showToast('Davetiye tasarımı ve etkinlik detayları güncellendi! ✨');
      playAudioChime(698.46, 0.8);
    });
  }

  // Live input synchronization
  ['inputBrideName', 'inputGroomName', 'inputEventType', 'inputEventDate', 'inputEventTime', 'inputVenueName', 'inputVenueAddress', 'inputInviteText'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', syncLivePreview);
    }
  });
}

function applyTemplateTheme(tmplId) {
  const previewCard = document.getElementById('designerCardPreview');
  const letterCard = document.getElementById('invitationLetter');
  const selected = TEMPLATES.find(t => t.id === tmplId);
  if (!selected || !previewCard) return;

  currentEvent.selectedTemplate = tmplId;
  previewCard.style.backgroundColor = selected.bgColor;
  previewCard.style.fontFamily = selected.fontFamily;
  if (letterCard) {
    letterCard.style.backgroundColor = selected.bgColor;
    letterCard.style.fontFamily = selected.fontFamily;
  }
}

function syncLivePreview() {
  const bride = document.getElementById('inputBrideName').value || 'Elif';
  const groom = document.getElementById('inputGroomName').value || 'Kerem';
  const type = document.getElementById('inputEventType').value || 'Düğün Merasimi';
  const text = document.getElementById('inputInviteText').value;
  const date = document.getElementById('inputEventDate').value;
  const time = document.getElementById('inputEventTime').value;
  const venue = document.getElementById('inputVenueName').value;
  const address = document.getElementById('inputVenueAddress').value;

  // Update Designer Preview
  const liveTag = document.getElementById('liveTag');
  const liveCouple = document.getElementById('liveCouple');
  const liveText = document.getElementById('liveText');
  const liveDateTimeBlock = document.getElementById('liveDateTimeBlock');
  const liveVenueBlock = document.getElementById('liveVenueBlock');

  if (liveTag) liveTag.textContent = type;
  if (liveCouple) liveCouple.textContent = `${bride} & ${groom}`;
  if (liveText) liveText.textContent = text;
  if (liveDateTimeBlock) liveDateTimeBlock.textContent = `${date} • Saat ${time}`;
  if (liveVenueBlock) liveVenueBlock.textContent = `${venue}, ${address}`;

  // Update Envelope Preview
  const prevTag = document.getElementById('previewEventType');
  const prevBride = document.getElementById('previewBride');
  const prevGroom = document.getElementById('previewGroom');
  const prevMsg = document.getElementById('previewInviteMsg');
  const prevDateTime = document.getElementById('previewDateTime');
  const prevVenue = document.getElementById('previewVenue');
  const prevCity = document.getElementById('previewCity');

  if (prevTag) prevTag.textContent = type;
  if (prevBride) prevBride.textContent = bride;
  if (prevGroom) prevGroom.textContent = groom;
  if (prevMsg) prevMsg.textContent = text;
  if (prevDateTime) prevDateTime.textContent = `${date} • ${time}`;
  if (prevVenue) prevVenue.textContent = venue;
  if (prevCity) prevCity.textContent = address;
}

// --- 9. Toast Helper ---
function showToast(message) {
  const toast = document.getElementById('toastSuccess');
  const text = document.getElementById('toastMessageText');
  if (!toast || !text) return;

  text.textContent = message;
  toast.classList.remove('hidden');

  setTimeout(() => {
    toast.classList.add('hidden');
  }, 4000);
}

// --- 10. Canvas Sparkles & Gold Dust Engine ---
const canvas = document.getElementById('goldCanvas');
let confettiParticles = [];

if (canvas) {
  const ctx = canvas.getContext('2d');
  let width, height;

  function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  const goldColors = ['#bf953f', '#fcf6ba', '#b38728', '#fbf5b7', '#aa771c', '#f6d365', '#ffffff'];

  class DustParticle {
    constructor() {
      this.reset();
      this.y = Math.random() * height;
    }
    reset() {
      this.x = Math.random() * width;
      this.y = height + 10;
      this.size = Math.random() * 3 + 1;
      this.speedY = Math.random() * 0.7 + 0.3;
      this.speedX = Math.sin(Math.random() * Math.PI) * 0.4;
      this.color = goldColors[Math.floor(Math.random() * goldColors.length)];
      this.opacity = Math.random() * 0.6 + 0.2;
    }
    update() {
      this.y -= this.speedY;
      this.x += this.speedX;
      if (this.y < -10) this.reset();
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const dustList = [];
  for (let i = 0; i < 45; i++) {
    dustList.push(new DustParticle());
  }

  function loop() {
    ctx.clearRect(0, 0, width, height);

    // Dust particles
    for (let d of dustList) {
      d.update();
      d.draw();
    }

    // Dynamic Confetti explosions
    for (let i = confettiParticles.length - 1; i >= 0; i--) {
      const p = confettiParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.2; // gravity
      p.alpha -= 0.015;

      if (p.alpha <= 0) {
        confettiParticles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }

    requestAnimationFrame(loop);
  }
  loop();
}

function triggerConfettiBurst(originX, originY) {
  const colors = ['#bf953f', '#fcf6ba', '#b38728', '#ff4d79', '#f6d365', '#ffffff'];
  for (let i = 0; i < 60; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 8 + 3;
    confettiParticles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 3,
      size: Math.random() * 8 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      rotation: Math.random() * Math.PI
    });
  }
}

// --- Init on DOM Load ---
document.addEventListener('DOMContentLoaded', () => {
  initPersonalizedGuest();
  renderTakiCatalog();
  updateTakiStatsDisplay();
  renderGiftsStream();
  updateRsvpStatsDisplay();
  renderAttendeeList();
  initDesignerStudio();
});
