// ============================================
// MAIN APPLICATION - FULL CODE
// ============================================

// ============================================
// COUNTDOWN - TUNGGU SAMPAI 17 JUNI 2026
// ============================================

const TARGET_DATE = new Date('2026-06-17T00:00:00').getTime();

// DOM Elements
const countdownPage = document.getElementById('countdown-page');
const mainContent = document.getElementById('main-content');
const loadingScreen = document.getElementById('loading-screen');
const loveLetterModal = document.getElementById('love-letter-modal');

// Countdown display elements
const daysEl = document.getElementById('countdown-days');
const hoursEl = document.getElementById('countdown-hours');
const minutesEl = document.getElementById('countdown-minutes');
const secondsEl = document.getElementById('countdown-seconds');

let isWebsiteOpen = false;

// ============================================
// CHECK IF WEBSITE CAN BE OPENED
// ============================================
function checkIfCanOpen() {
    const now = new Date().getTime();
    const timeLeft = TARGET_DATE - now;
    
    console.log('📅 Target Date:', new Date(TARGET_DATE));
    console.log('⏰ Current Time:', new Date(now));
    console.log('⏳ Time Left:', timeLeft);
    
    if (timeLeft <= 0) {
        // WEBSITE SUDAH BISA DIBUKA!
        console.log('🎉 WEBSITE IS NOW OPEN! Happy Anniversary!');
        showWebsite();
        return true;
    } else {
        // MASIH COUNTDOWN
        console.log('⏳ Countdown active...');
        showCountdown(timeLeft);
        return false;
    }
}

// ============================================
// SHOW COUNTDOWN
// ============================================
function showCountdown(timeLeft) {
    // Hide loading and main content
    loadingScreen.style.display = 'none';
    mainContent.classList.add('hidden');
    countdownPage.classList.remove('hidden');
    
    // Pastikan popup surat TIDAK muncul
    if (loveLetterModal) {
        loveLetterModal.classList.add('hidden');
    }
    
    // Update countdown every second
    updateCountdown(timeLeft);
    
    const interval = setInterval(() => {
        const now = new Date().getTime();
        const remaining = TARGET_DATE - now;
        
        if (remaining <= 0) {
            clearInterval(interval);
            // WEBSITE TERBUKA!
            showWebsite();
        } else {
            updateCountdown(remaining);
        }
    }, 1000);
}

// ============================================
// UPDATE COUNTDOWN DISPLAY
// ============================================
function updateCountdown(timeLeft) {
    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
    
    if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
    if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, '0');
    if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, '0');
}

// ============================================
// SHOW WEBSITE
// ============================================
function showWebsite() {
    if (isWebsiteOpen) return;
    isWebsiteOpen = true;
    
    console.log('🎉 Opening website...');
    
    // Hide countdown
    countdownPage.classList.add('hidden');
    
    // Show main content
    mainContent.classList.remove('hidden');
    loadingScreen.style.display = 'none';
    
    // Initialize components
    if (typeof window.initGalaxy === 'function') {
        setTimeout(window.initGalaxy, 500);
    }
    
    // Trigger celebration
    createCelebration();
    
    // TAMPILKAN SURAT CINTA SETELAH 1.5 DETIK
    setTimeout(() => {
        console.log('💌 Opening love letter...');
        openLoveLetter();
    }, 1500);
    
    // Sembunyikan tombol akses cepat
    const earlyBtn = document.getElementById('early-access-btn');
    if (earlyBtn) {
        earlyBtn.style.display = 'none';
    }
}

// ============================================
// FORCE OPEN WEBSITE - AKSES CEPAT (RAHASIA)
// ============================================
function forceOpenWebsite() {
    // Guard unsupported browser environments that block prompt/confirm.
    if (typeof prompt !== 'function' || typeof confirm !== 'function') {
        alert('Akses cepat tidak tersedia di browser ini. Silakan buka website di browser standar agar fitur ini bekerja.');
        return;
    }

    // Password protection
    const password = prompt('🔐 Masukkan kode akses:');
    
    // Password = "1"
    if (password !== '1') {
        alert('❌ Kode akses salah!');
        return;
    }
    
    // Konfirmasi
    const confirmOpen = confirm(
        '🔓 Akses Cepat\n\n' +
        'Kamu akan membuka website lebih awal dari jadwal.\n' +
        'Ini hanya untuk preview ya! 😊\n\n' +
        'Lanjutkan?'
    );
    
    if (!confirmOpen) return;
    
    console.log('🔓 Force opening website...');
    
    // Hapus countdown
    const countdownPage = document.getElementById('countdown-page');
    if (countdownPage) {
        countdownPage.classList.add('hidden');
    }
    
    // Tampilkan website
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
        mainContent.classList.remove('hidden');
    }
    
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.style.display = 'none';
    }
    
    // Tandai bahwa website sudah terbuka
    isWebsiteOpen = true;
    
    // Initialize galaxy
    if (typeof window.initGalaxy === 'function') {
        setTimeout(window.initGalaxy, 500);
    }
    
    // Celebration
    createCelebration();
    
    // Tampilkan surat cinta setelah delay
    setTimeout(() => {
        openLoveLetter();
    }, 1500);
    
    // Sembunyikan tombol akses cepat
    const earlyBtn = document.getElementById('early-access-btn');
    if (earlyBtn) {
        earlyBtn.style.display = 'none';
    }
    
    console.log('🎉 Website opened early! (Preview mode)');
}

// ============================================
// CELEBRATION CONFETTI
// ============================================
function createCelebration() {
    const colors = ['#FF6B9D', '#FFD700', '#9B59B6', '#FF4081', '#FFD740', '#4CAF50', '#2196F3', '#FF8A80'];
    
    for (let i = 0; i < 80; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: fixed;
            width: ${8 + Math.random() * 12}px;
            height: ${8 + Math.random() * 12}px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            left: ${Math.random() * 100}%;
            top: -20px;
            border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
            opacity: ${0.7 + Math.random() * 0.3};
            pointer-events: none;
            z-index: 99999;
            animation: confettiFall ${2 + Math.random() * 3}s linear forwards;
            animation-delay: ${Math.random() * 1.5}s;
            transform: rotate(${Math.random() * 360}deg);
        `;
        document.body.appendChild(confetti);
        
        setTimeout(() => confetti.remove(), 5000);
    }
}

// ============================================
// LOVE LETTER FUNCTIONS
// ============================================
function openLoveLetter() {
    const modal = document.getElementById('love-letter-modal');
    if (!modal) return;
    
    // Hanya muncul jika website sudah terbuka
    if (!isWebsiteOpen) return;
    
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    
    // Add confetti effect
    createConfetti();
}

function closeLoveLetter() {
    const modal = document.getElementById('love-letter-modal');
    if (modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }
}

function createConfetti() {
    const colors = ['#FF6B9D', '#FFD700', '#FF4081', '#9B59B6', '#FF8A80', '#FFD740'];
    const container = document.querySelector('.modal-content');
    if (!container) return;
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: absolute;
            width: ${Math.random() * 8 + 4}px;
            height: ${Math.random() * 8 + 4}px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            left: ${Math.random() * 100}%;
            top: -10px;
            border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
            opacity: ${Math.random() * 0.8 + 0.2};
            pointer-events: none;
            animation: confettiFall ${Math.random() * 2 + 2}s linear forwards;
            animation-delay: ${Math.random() * 0.5}s;
            transform: rotate(${Math.random() * 360}deg);
        `;
        container.appendChild(confetti);
        
        setTimeout(() => {
            confetti.remove();
        }, 3000);
    }
}

// ============================================
// NAVIGATION
// ============================================
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = {
        galaxy: document.getElementById('galaxy-section'),
        music: document.getElementById('music-section'),
        photobooth: document.getElementById('photobooth-section'),
        timeline: document.getElementById('timeline-section'),
        letter: document.getElementById('letter-section')
    };
    
    const toggleBtn = document.getElementById('nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            navMenu.classList.toggle('open');
        });
    }
    
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            if (navMenu) navMenu.classList.remove('open');
            
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            
            const tab = item.dataset.tab;
            Object.keys(sections).forEach(key => {
                if (sections[key]) sections[key].classList.remove('active');
            });
            if (sections[tab]) sections[tab].classList.add('active');
            
            if (tab === 'galaxy' && typeof window.initGalaxy === 'function') {
                setTimeout(() => {
                    window.initGalaxy();
                }, 100);
            }
        });
    });
}

// ============================================
// COUNTDOWN
// ============================================
function initCountdown() {
    const startDate = new Date('2025-12-17');
    const today = new Date();
    const diffTime = today - startDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    const daysEl = document.getElementById('days-count');
    if (daysEl) daysEl.textContent = diffDays || 0;
}

// ============================================
// BALAS SURAT - KIRIM KE WHATSAPP
// ============================================

// WhatsApp number Fadlan
const WHATSAPP_NUMBER = '6285362682021'; // Tanpa + dan tanpa spasi

// DOM Elements untuk form balas surat
const replyForm = document.getElementById('reply-form');
const replyMessage = document.getElementById('reply-message');
const charCount = document.getElementById('char-count');
const sendBtn = document.getElementById('send-reply-btn');
const replyStatus = document.getElementById('reply-status');

// ============================================
// CHARACTER COUNTER
// ============================================
if (replyMessage) {
    replyMessage.addEventListener('input', function() {
        const count = this.value.length;
        if (charCount) charCount.textContent = count;
        
        // Warn if too long
        if (count > 900) {
            if (charCount) charCount.style.color = '#e74c3c';
        } else if (count > 700) {
            if (charCount) charCount.style.color = '#f39c12';
        } else {
            if (charCount) charCount.style.color = 'var(--gold)';
        }
        
        // Limit to 1000 characters
        if (count > 1000) {
            this.value = this.value.substring(0, 1000);
            if (charCount) charCount.textContent = 1000;
        }
    });
}

// ============================================
// ADD EMOJI TO TEXTAREA
// ============================================
function addEmoji(emoji) {
    const textarea = document.getElementById('reply-message');
    if (!textarea) return;
    
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    
    textarea.value = text.substring(0, start) + emoji + text.substring(end);
    textarea.focus();
    
    // Trigger input event
    const event = new Event('input', { bubbles: true });
    textarea.dispatchEvent(event);
}

// ============================================
// SEND REPLY TO WHATSAPP
// ============================================
function sendReply(event) {
    event.preventDefault();
    
    const message = replyMessage ? replyMessage.value.trim() : '';
    
    // Validate
    if (!message) {
        showStatus('error', '⚠️', 'Tulis pesan dulu ya, sayang! 💕');
        return;
    }
    
    if (message.length < 10) {
        showStatus('error', '⚠️', 'Pesan terlalu pendek, tulis lebih banyak ya! 😊');
        return;
    }
    
    // Disable button and show loading
    if (sendBtn) {
        sendBtn.disabled = true;
        sendBtn.classList.add('loading');
    }
    if (replyStatus) replyStatus.classList.add('hidden');
    
    // Create WhatsApp message with beautiful format
    const senderName = 'Hijriani Fadhila Ningrum';
    const date = new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
    const time = new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const fullMessage = `💌 *Surat Cinta dari Hijriani* 💌
    
📅 *Tanggal:* ${date}
⏰ *Jam:* ${time}
👤 *Dari:* ${senderName}

📝 *Pesan:*
"${message}"

✨ *Untuk Fadlan Fiqri Fauzan*
❤️ Dari Hijriani dengan segenap cinta

---
🌸 *6 Bulan Bersama* 🌸
17 Desember 2025 - 17 Juni 2026
`;
    
    // Encode for WhatsApp URL
    const encodedMessage = encodeURIComponent(fullMessage);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodedMessage}`;
    
    // Simulate sending (with delay for UX)
    setTimeout(() => {
        // Open WhatsApp
        window.open(whatsappUrl, '_blank');
        
        // Show success
        showStatus('success', '✅', 'Surat terkirim! Fadlan akan membacanya ❤️');
        
        // Reset button
        if (sendBtn) {
            sendBtn.disabled = false;
            sendBtn.classList.remove('loading');
        }
        
        // Send confetti
        createReplyConfetti();
        
    }, 1500);
}

// ============================================
// SHOW STATUS
// ============================================
function showStatus(type, icon, text) {
    if (!replyStatus) return;
    replyStatus.className = 'reply-status ' + type;
    const iconEl = replyStatus.querySelector('.status-icon');
    const textEl = replyStatus.querySelector('.status-text');
    if (iconEl) iconEl.textContent = icon;
    if (textEl) textEl.textContent = text;
    replyStatus.classList.remove('hidden');
    
    // Auto hide after 8 seconds
    setTimeout(() => {
        replyStatus.classList.add('hidden');
    }, 8000);
}

// ============================================
// REPLY CONFETTI
// ============================================
function createReplyConfetti() {
    const colors = ['#FF6B9D', '#FFD700', '#9B59B6', '#FF4081', '#FFD740', '#25D366'];
    const container = document.getElementById('reply-section');
    if (!container) return;
    
    for (let i = 0; i < 40; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: fixed;
            width: ${8 + Math.random() * 10}px;
            height: ${8 + Math.random() * 10}px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            left: ${Math.random() * 100}%;
            top: -10px;
            border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
            opacity: ${0.7 + Math.random() * 0.3};
            pointer-events: none;
            z-index: 9999;
            animation: confettiFall ${2 + Math.random() * 2}s linear forwards;
            animation-delay: ${Math.random() * 0.5}s;
            transform: rotate(${Math.random() * 360}deg);
        `;
        document.body.appendChild(confetti);
        
        setTimeout(() => confetti.remove(), 4000);
    }
}

// ============================================
// KEYBOARD SHORTCUTS
// ============================================
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeLoveLetter();
    }
});

// ============================================
// INIT
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    // Sembunyikan main content dan popup surat AWAL
    if (mainContent) mainContent.classList.add('hidden');
    if (loveLetterModal) {
        loveLetterModal.classList.add('hidden');
    }
    
    // Mulai countdown check
    checkIfCanOpen();
    
    // Initialize navigation (tapi belum aktif sampai website terbuka)
    initNavigation();
    initCountdown();
});

// ============================================
// EXPOSE FUNCTIONS GLOBALLY
// ============================================
window.forceOpenWebsite = forceOpenWebsite;
window.openLoveLetter = openLoveLetter;
window.closeLoveLetter = closeLoveLetter;
window.createConfetti = createConfetti;
window.addEmoji = addEmoji;
window.sendReply = sendReply;