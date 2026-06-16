// ============================================
// TIMELINE - WITH PHOTO ANIMATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    const timelineItems = document.querySelectorAll('.timeline-item');
    
    // Create observer for fade-in animation
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Add visible class with delay
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, index * 150);
                
                // If it's the highlight item, add special animation
                if (entry.target.classList.contains('highlight')) {
                    entry.target.querySelector('.timeline-photo img')?.addEventListener('load', function() {
                        this.style.animation = 'highlightReveal 1s ease';
                    });
                }
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });
    
    // Observe each item
    timelineItems.forEach((item, index) => {
        observer.observe(item);
        
        // Add click handler for photo zoom
        const photo = item.querySelector('.timeline-photo img');
        if (photo) {
            photo.addEventListener('click', function(e) {
                e.stopPropagation();
                openPhotoModal(this.src, this.alt);
            });
        }
        
        // Click on content to zoom photo
        const content = item.querySelector('.timeline-content');
        if (content) {
            content.addEventListener('click', function() {
                const img = this.querySelector('.timeline-photo img');
                if (img) {
                    openPhotoModal(img.src, img.alt);
                }
            });
        }
    });
    
    // Add highlight class to today's date
    const today = new Date();
    const todayStr = today.toLocaleDateString('id-ID', {
        day: 'numeric', 
        month: 'short', 
        year: 'numeric'
    });
    
    timelineItems.forEach(item => {
        const dateEl = item.querySelector('.timeline-date');
        if (dateEl && dateEl.textContent.trim() === '17 Jun 2026') {
            item.classList.add('highlight');
            // Trigger confetti
            setTimeout(() => {
                createTimelineCelebration();
            }, 1000);
        }
    });
});

// ============================================
// PHOTO ZOOM MODAL FOR TIMELINE
// ============================================
function openPhotoModal(src, alt) {
    // Check if modal already exists
    let modal = document.getElementById('timeline-photo-modal');
    if (modal) {
        modal.remove();
    }
    
    modal = document.createElement('div');
    modal.id = 'timeline-photo-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        backdrop-filter: blur(30px);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 9999;
        animation: fadeIn 0.4s ease;
        padding: 20px;
        cursor: pointer;
    `;
    
    const content = document.createElement('div');
    content.style.cssText = `
        max-width: 700px;
        width: 100%;
        max-height: 85vh;
        background: linear-gradient(145deg, #1a1a3e, #2a1a4e);
        border-radius: 24px;
        padding: 20px;
        border: 1px solid rgba(255, 215, 0, 0.1);
        box-shadow: 0 30px 80px rgba(0, 0, 0, 0.8);
        animation: scaleIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        cursor: default;
        position: relative;
    `;
    
    // Close button
    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '✕';
    closeBtn.style.cssText = `
        position: absolute;
        top: 12px;
        right: 16px;
        font-size: 1.5rem;
        color: rgba(255, 255, 255, 0.4);
        background: rgba(255, 255, 255, 0.05);
        border: none;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        cursor: pointer;
        transition: all 0.3s ease;
        z-index: 10;
        font-family: 'Poppins', sans-serif;
    `;
    closeBtn.onmouseover = () => {
        closeBtn.style.color = '#FFD700';
        closeBtn.style.background = 'rgba(255, 215, 0, 0.1)';
    };
    closeBtn.onmouseout = () => {
        closeBtn.style.color = 'rgba(255, 255, 255, 0.4)';
        closeBtn.style.background = 'rgba(255, 255, 255, 0.05)';
    };
    closeBtn.onclick = (e) => {
        e.stopPropagation();
        modal.remove();
    };
    content.appendChild(closeBtn);
    
    // Image
    const img = document.createElement('img');
    img.src = src;
    img.alt = alt || 'Kenangan Indah';
    img.style.cssText = `
        width: 100%;
        height: auto;
        max-height: 65vh;
        object-fit: contain;
        border-radius: 16px;
        border: 2px solid rgba(255, 215, 0, 0.05);
        display: block;
    `;
    content.appendChild(img);
    
    // Title
    const title = document.createElement('p');
    title.textContent = alt || '📸 Kenangan Indah';
    title.style.cssText = `
        text-align: center;
        color: rgba(255, 255, 255, 0.6);
        font-family: 'Great Vibes', cursive;
        font-size: 1.2rem;
        margin-top: 12px;
        font-family: 'Poppins', sans-serif;
        letter-spacing: 0.5px;
    `;
    content.appendChild(title);
    
    modal.appendChild(content);
    document.body.appendChild(modal);
    
    // Click outside to close
    modal.addEventListener('click', function(e) {
        if (e.target === this) {
            this.remove();
        }
    });
    
    // ESC key to close
    document.addEventListener('keydown', function closeModal(e) {
        if (e.key === 'Escape') {
            const m = document.getElementById('timeline-photo-modal');
            if (m) {
                m.remove();
                document.removeEventListener('keydown', closeModal);
            }
        }
    });
}

// ============================================
// CELEBRATION EFFECT FOR HIGHLIGHT
// ============================================
function createTimelineCelebration() {
    const colors = ['#FF6B9D', '#FFD700', '#9B59B6', '#FF4081', '#FFD740', '#4CAF50', '#2196F3'];
    const container = document.querySelector('.timeline-container');
    
    for (let i = 0; i < 30; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: fixed;
            width: ${6 + Math.random() * 8}px;
            height: ${6 + Math.random() * 8}px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            left: ${Math.random() * 100}%;
            top: -10px;
            border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
            opacity: ${0.6 + Math.random() * 0.4};
            pointer-events: none;
            z-index: 999;
            animation: confettiFall ${2 + Math.random() * 2}s linear forwards;
            animation-delay: ${Math.random() * 1}s;
            transform: rotate(${Math.random() * 360}deg);
        `;
        document.body.appendChild(confetti);
        
        setTimeout(() => confetti.remove(), 4000);
    }
}

// Add confetti animation if not exists
if (!document.getElementById('confetti-style')) {
    const style = document.createElement('style');
    style.id = 'confetti-style';
    style.textContent = `
        @keyframes confettiFall {
            0% {
                transform: translateY(0) rotate(0deg) scale(1);
                opacity: 1;
            }
            100% {
                transform: translateY(${window.innerHeight}px) rotate(720deg) scale(0.3);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}