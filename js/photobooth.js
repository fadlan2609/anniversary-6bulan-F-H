// ============================================
// PHOTOBOOTH - 3 SHOT SEQUENTIAL WITH CANVA FRAME
// UKURAN: 2 x 6 INCI (600 x 1800 px @ 300 DPI)
// FULL COVER - NO GAP VERSION
// ============================================

// Get DOM elements
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const photoResult = document.getElementById('photo-result');
const capturedPhoto = document.getElementById('captured-photo');
const captureBtn = document.getElementById('capture-btn');
const retakeBtn = document.getElementById('retake-btn');
const downloadBtn = document.getElementById('download-btn');
const countdownDisplay = document.getElementById('countdown-display');
const countdownNumber = document.getElementById('countdown-number');
const shotCounter = document.getElementById('shot-counter');
const shotNumber = document.getElementById('shot-number');
const shotIndicators = document.getElementById('shot-indicators');

// State variables
let stream = null;
let currentFilter = 'none';
let currentTemplate = 0;
let isCapturing = false;
let currentShot = 0;
const TOTAL_SHOTS = 3;
let capturedImages = [];

// ============================================
// UKURAN 2x6 INCI (600 x 1800 px @ 300 DPI)
// ============================================
const OUTPUT_WIDTH = 600;
const OUTPUT_HEIGHT = 1800;

// ============================================
// FRAME DARI CANVA
// ============================================
const FRAME_IMAGES = [
    'assets/frames/frame-classic.png',
    'assets/frames/frame-modern.png',
    'assets/frames/frame-romantic.png'
];

// ============================================
// DETEKSI LUBANG TRANSPARAN - EXTRA SENSITIVE
// ============================================

function detectTransparentHoles(frameImage, canvasWidth, canvasHeight) {
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvasWidth;
    tempCanvas.height = canvasHeight;
    const ctx = tempCanvas.getContext('2d', { willReadFrequently: true });
    
    // Gambar frame
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(frameImage, 0, 0, canvasWidth, canvasHeight);
    
    const imageData = ctx.getImageData(0, 0, canvasWidth, canvasHeight);
    const data = imageData.data;
    
    const holes = [];
    const visited = new Uint8Array(canvasWidth * canvasHeight);
    
    // THRESHOLD SANGAT RENDAH untuk mendeteksi SEMUA area transparan
    const ALPHA_THRESHOLD = 1; 
    const MIN_AREA = 500; // Lebih kecil untuk menangkap semua lubang
    
    function index(x, y) {
        return y * canvasWidth + x;
    }
    
    function floodFill(startX, startY) {
        const queue = [[startX, startY]];
        const pixels = [];
        let minX = canvasWidth;
        let minY = canvasHeight;
        let maxX = 0;
        let maxY = 0;
        let touchesEdge = false;
        
        while (queue.length > 0) {
            const [x, y] = queue.shift();
            
            if (x < 0 || y < 0 || x >= canvasWidth || y >= canvasHeight) continue;
            
            const idx = index(x, y);
            if (visited[idx]) continue;
            
            visited[idx] = 1;
            
            const pixelIdx = idx * 4;
            const alpha = data[pixelIdx + 3];
            
            // Deteksi area transparan dengan threshold sangat rendah
            if (alpha > ALPHA_THRESHOLD) continue;
            
            pixels.push([x, y]);
            
            minX = Math.min(minX, x);
            minY = Math.min(minY, y);
            maxX = Math.max(maxX, x);
            maxY = Math.max(maxY, y);
            
            if (x === 0 || y === 0 || x === canvasWidth - 1 || y === canvasHeight - 1) {
                touchesEdge = true;
            }
            
            // 8-directional flood fill
            queue.push(
                [x+1, y], [x-1, y], [x, y+1], [x, y-1],
                [x+1, y+1], [x-1, y-1], [x+1, y-1], [x-1, y+1]
            );
        }
        
        return {
            pixels,
            minX,
            minY,
            maxX,
            maxY,
            touchesEdge
        };
    }
    
    // Scan semua pixel
    for (let y = 0; y < canvasHeight; y++) {
        for (let x = 0; x < canvasWidth; x++) {
            const idx = index(x, y);
            if (visited[idx]) continue;
            
            const pixelIdx = idx * 4;
            const alpha = data[pixelIdx + 3];
            
            if (alpha <= ALPHA_THRESHOLD) {
                const area = floodFill(x, y);
                
                // Filter lubang yang valid
                if (!area.touchesEdge && area.pixels.length > MIN_AREA) {
                    // TANPA PADDING - Gunakan ukuran RAW
                    holes.push({
                        x: area.minX,
                        y: area.minY,
                        width: area.maxX - area.minX + 1,
                        height: area.maxY - area.minY + 1,
                        area: area.pixels.length,
                        centerX: (area.minX + area.maxX) / 2,
                        centerY: (area.minY + area.maxY) / 2,
                        rawMinX: area.minX,
                        rawMinY: area.minY,
                        rawMaxX: area.maxX,
                        rawMaxY: area.maxY
                    });
                }
            }
        }
    }
    
    // Urutkan berdasarkan posisi Y
    holes.sort((a, b) => a.y - b.y);
    
    // Ambil 3 lubang terbesar
    const topHoles = holes
        .sort((a, b) => b.area - a.area)
        .slice(0, 3)
        .sort((a, b) => a.y - b.y);
    
    console.log(`🎯 Detected ${topHoles.length} holes (NO PADDING):`, topHoles);
    
    // Log detail
    if (topHoles.length > 0) {
        topHoles.forEach((hole, i) => {
            console.log(`Hole ${i+1}: x=${hole.x}, y=${hole.y}, w=${hole.width}, h=${hole.height}`);
        });
    }
    
    return topHoles;
}

// ============================================
// GAMBAR FOTO KE LUBANG - FULL COVER NO GAP
// ============================================

function drawPhotoWithHole(ctx, img, hole, index) {
    // GUNakan ukuran RAW tanpa padding
    let x = hole.x;
    let y = hole.y;
    let width = hole.width;
    let height = hole.height;
    
    // Tambahkan sedikit ekspansi untuk memastikan cover penuh
    const expandPixels = 2;
    x = Math.max(0, x - expandPixels);
    y = Math.max(0, y - expandPixels);
    width = Math.min(OUTPUT_WIDTH - x, width + (expandPixels * 2));
    height = Math.min(OUTPUT_HEIGHT - y, height + (expandPixels * 2));
    
    if (width < 10 || height < 10) {
        console.warn(`Hole ${index} terlalu kecil: ${width}x${height}`);
        return;
    }
    
    ctx.save();
    
    // Buat clipping path MENGIKUTI BENTUK LUBANG dengan presisi
    ctx.beginPath();
    
    // Deteksi bentuk lubang dari gambar asli untuk clipping yang presisi
    const radius = Math.min(width, height) * 0.02;
    ctx.roundRect(x, y, width, height, radius);
    ctx.clip();
    
    // HITUNG ASPECT RATIO untuk COVER PENUH
    const imgRatio = img.width / img.height;
    const frameRatio = width / height;
    
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    
    // COVER MODE - Memastikan TIDAK ADA CELAH
    if (imgRatio > frameRatio) {
        // Gambar lebih lebar, potong samping
        sw = img.height * frameRatio;
        sx = (img.width - sw) / 2;
    } else {
        // Gambar lebih tinggi, potong atas/bawah
        sh = img.width / frameRatio;
        sy = (img.height - sh) / 2;
    }
    
    // Gambar dengan kualitas tinggi dan sedikit zoom untuk cover penuh
    const zoomFactor = 1.02; // Zoom 2% untuk memastikan tidak ada celah
    const zoomedWidth = width * zoomFactor;
    const zoomedHeight = height * zoomFactor;
    const offsetX = (width - zoomedWidth) / 2;
    const offsetY = (height - zoomedHeight) / 2;
    
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    
    ctx.drawImage(
        img,
        sx, sy, sw, sh,
        x + offsetX, y + offsetY,
        zoomedWidth, zoomedHeight
    );
    
    ctx.restore();
    
    // Border tipis untuk efek framing
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.1)';
    ctx.shadowBlur = 5;
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 0.5;
    ctx.roundRect(x, y, width, height, radius);
    ctx.stroke();
    ctx.restore();
}

// ============================================
// INITIALIZE CAMERA
// ============================================
async function initCamera() {
    try {
        let constraints = {
            video: {
                facingMode: 'user',
                width: { ideal: 1920, min: 640, max: 1920 },
                height: { ideal: 1080, min: 480, max: 1080 },
                frameRate: { ideal: 30 }
            },
            audio: false
        };
        
        try {
            stream = await navigator.mediaDevices.getUserMedia(constraints);
        } catch (e) {
            constraints.video.width = { ideal: 1280 };
            constraints.video.height = { ideal: 720 };
            stream = await navigator.mediaDevices.getUserMedia(constraints);
        }
        
        video.srcObject = stream;
        await video.play();
        console.log('📷 Camera:', video.videoWidth, 'x', video.videoHeight);
        return true;
    } catch (err) {
        console.error('Camera error:', err);
        alert('Maaf, kamera tidak dapat diakses.');
        return false;
    }
}

// ============================================
// SHOT INDICATORS
// ============================================
function createShotIndicators() {
    if (!shotIndicators) return;
    shotIndicators.innerHTML = '';
    for (let i = 0; i < TOTAL_SHOTS; i++) {
        const dot = document.createElement('div');
        dot.className = 'shot-dot';
        if (i === 0) dot.classList.add('active');
        dot.dataset.index = i;
        shotIndicators.appendChild(dot);
    }
}

function updateShotIndicators() {
    if (!shotIndicators) return;
    const dots = shotIndicators.querySelectorAll('.shot-dot');
    dots.forEach((dot, index) => {
        dot.classList.remove('active', 'done');
        if (index < currentShot) dot.classList.add('done');
        else if (index === currentShot) dot.classList.add('active');
    });
}

// ============================================
// TEMPLATE & FILTER SELECTORS
// ============================================
document.querySelectorAll('.template-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.template-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentTemplate = parseInt(btn.dataset.template);
        if (photoResult && photoResult.style.display === 'block') resetAll();
    });
});

document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        applyFilter();
        if (photoResult && photoResult.style.display === 'block') resetAll();
    });
});

function applyFilter() {
    if (!video) return;
    video.className = '';
    if (currentFilter !== 'none') video.classList.add(`filter-${currentFilter}`);
}

// ============================================
// START PHOTO SESSION
// ============================================
if (captureBtn) captureBtn.addEventListener('click', startPhotoSession);

function startPhotoSession() {
    if (isCapturing) return;
    capturedImages = [];
    currentShot = 0;
    createShotIndicators();
    updateShotIndicators();
    if (shotCounter) {
        shotCounter.style.display = 'block';
        shotNumber.textContent = '1';
    }
    startCountdown();
}

// ============================================
// COUNTDOWN
// ============================================
function startCountdown() {
    isCapturing = true;
    if (captureBtn) captureBtn.disabled = true;
    
    let count = 3;
    if (countdownDisplay) {
        countdownDisplay.style.display = 'flex';
        countdownNumber.textContent = count;
        countdownNumber.style.animation = 'none';
        void countdownNumber.offsetWidth;
        countdownNumber.style.animation = 'countdownPulse 0.6s ease-in-out';
    }
    
    const interval = setInterval(() => {
        count--;
        if (count <= 0) {
            clearInterval(interval);
            if (countdownDisplay) countdownDisplay.style.display = 'none';
            captureShot();
        } else {
            if (countdownNumber) {
                countdownNumber.textContent = count;
                countdownNumber.style.animation = 'none';
                void countdownNumber.offsetWidth;
                countdownNumber.style.animation = 'countdownPulse 0.6s ease-in-out';
            }
        }
    }, 1000);
}

// ============================================
// CAPTURE SINGLE SHOT
// ============================================
function captureShot() {
    if (!video) return;
    
    const tempCanvas = document.createElement('canvas');
    const ctx = tempCanvas.getContext('2d');
    const size = 600;
    tempCanvas.width = size;
    tempCanvas.height = size;
    
    const vw = video.videoWidth || 640;
    const vh = video.videoHeight || 480;
    const cropSize = Math.min(vw, vh);
    const sx = (vw - cropSize) / 2;
    const sy = (vh - cropSize) / 2;
    
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(video, sx, sy, cropSize, cropSize, 0, 0, size, size);
    
    if (currentFilter !== 'none') {
        const imageData = ctx.getImageData(0, 0, size, size);
        const data = imageData.data;
        applyFilterToData(data, currentFilter);
        ctx.putImageData(imageData, 0, 0);
    }
    
    capturedImages.push(tempCanvas.toDataURL('image/png'));
    
    currentShot++;
    if (shotNumber) shotNumber.textContent = currentShot + 1;
    updateShotIndicators();
    flashScreen();
    
    if (currentShot >= TOTAL_SHOTS) {
        setTimeout(() => generateFinalPhoto(), 600);
    } else {
        setTimeout(() => {
            isCapturing = false;
            if (captureBtn) captureBtn.disabled = false;
            setTimeout(startCountdown, 1200);
        }, 500);
    }
}

function applyFilterToData(data, filter) {
    for (let i = 0; i < data.length; i += 4) {
        switch (filter) {
            case 'vintage':
                data[i] = data[i] * 0.8 + 40;
                data[i+1] = data[i+1] * 0.6 + 30;
                data[i+2] = data[i+2] * 0.4 + 20;
                break;
            case 'bw':
                const gray = data[i] * 0.3 + data[i+1] * 0.59 + data[i+2] * 0.11;
                data[i] = data[i+1] = data[i+2] = gray;
                break;
            case 'pastel':
                data[i] = Math.min(255, data[i] * 1.1 + 30);
                data[i+1] = Math.min(255, data[i+1] * 1.05 + 20);
                data[i+2] = Math.min(255, data[i+2] * 1.15 + 40);
                break;
            case 'warm':
                data[i] = Math.min(255, data[i] * 1.2 + 20);
                data[i+2] = data[i+2] * 0.8;
                break;
            case 'dreamy':
                data[i] = Math.min(255, data[i] * 0.9 + 30);
                data[i+1] = Math.min(255, data[i+1] * 0.9 + 30);
                data[i+2] = Math.min(255, data[i+2] * 0.9 + 40);
                break;
        }
    }
}

function flashScreen() {
    const flash = document.createElement('div');
    flash.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: white; z-index: 9999; opacity: 0.8;
        pointer-events: none; animation: flashFade 0.3s ease-out forwards;
    `;
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 400);
}

// ============================================
// GENERATE FINAL PHOTO
// ============================================
function generateFinalPhoto() {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const w = OUTPUT_WIDTH;
    const h = OUTPUT_HEIGHT;
    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0, 0, w, h);
    
    const images = [];
    let loadedCount = 0;
    const totalImages = capturedImages.length + 1;
    
    if (capturedImages.length === 0) {
        console.error('No captured images!');
        return;
    }
    
    capturedImages.forEach((dataUrl, index) => {
        const img = new Image();
        img.onload = function() {
            images[index] = this;
            loadedCount++;
            if (loadedCount === totalImages) processFinal(ctx, w, h, images);
        };
        img.onerror = function() {
            console.warn(`Image ${index} failed to load`);
            const fallback = createFallbackImage(index);
            images[index] = fallback;
            loadedCount++;
            if (loadedCount === totalImages) processFinal(ctx, w, h, images);
        };
        img.src = dataUrl;
        img.crossOrigin = 'anonymous';
    });
    
    const frameImg = new Image();
    frameImg.onload = function() {
        images[images.length] = this;
        loadedCount++;
        if (loadedCount === totalImages) processFinal(ctx, w, h, images);
    };
    frameImg.onerror = function() {
        console.warn('Frame not loaded');
        const fallback = createFallbackFrame();
        images[images.length] = fallback;
        loadedCount++;
        if (loadedCount === totalImages) processFinal(ctx, w, h, images);
    };
    frameImg.src = FRAME_IMAGES[currentTemplate] || FRAME_IMAGES[0];
    frameImg.crossOrigin = 'anonymous';
}

function createFallbackImage(index) {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    
    const colors = ['#FF6B9D', '#FFB74D', '#4FC3F7'];
    ctx.fillStyle = colors[index % colors.length];
    ctx.fillRect(0, 0, 600, 600);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 80px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`📸 ${index + 1}`, 300, 300);
    
    const img = new Image();
    img.src = canvas.toDataURL();
    return img;
}

function createFallbackFrame() {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 1800;
    const ctx = canvas.getContext('2d');
    
    const grad = ctx.createLinearGradient(0, 0, 0, 1800);
    grad.addColorStop(0, '#2a1a3e');
    grad.addColorStop(0.5, '#1a1a2e');
    grad.addColorStop(1, '#2a1a3e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 600, 1800);
    
    const colors = ['#FF6B9D', '#FFB74D', '#4FC3F7'];
    for (let i = 0; i < 3; i++) {
        const y = 180 + (i * 480);
        ctx.shadowColor = 'rgba(255,255,255,0.2)';
        ctx.shadowBlur = 20;
        ctx.fillStyle = colors[i];
        ctx.roundRect(80, y, 440, 440, 30);
        ctx.fill();
        ctx.shadowBlur = 0;
        
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.lineWidth = 3;
        ctx.roundRect(80, y, 440, 440, 30);
        ctx.stroke();
        
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.font = '40px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Frame ${i + 1}`, 300, y + 220);
    }
    
    const img = new Image();
    img.src = canvas.toDataURL();
    return img;
}

// ============================================
// PROCESS FINAL - NO GAP VERSION
// ============================================
function processFinal(ctx, w, h, images) {
    console.log('🎨 Processing final image - NO GAP MODE...');
    
    const frameImage = images[images.length - 1];
    const photoImages = images.slice(0, -1);
    
    // Background
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0a0a1a');
    grad.addColorStop(0.3, '#1a1a2e');
    grad.addColorStop(0.7, '#1a1a2e');
    grad.addColorStop(1, '#0a0a1a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    
    // DETEKSI LUBANG - NO PADDING
    let holes = [];
    if (frameImage) {
        holes = detectTransparentHoles(frameImage, w, h);
        console.log(`🎯 Detected ${holes.length} holes (RAW, NO PADDING)`);
    }
    
    // Default positions jika deteksi gagal
    if (holes.length < 3) {
        console.warn('⚠️ Using default positions (NO PADDING)');
        // Gunakan ukuran yang lebih besar untuk cover penuh
        const photoSize = 450;
        const startX = 70;
        const startY = 170;
        const gap = 30;
        
        holes = [];
        for (let i = 0; i < 3; i++) {
            const yPos = startY + (i * (photoSize + gap));
            holes.push({
                x: startX,
                y: yPos,
                width: photoSize,
                height: photoSize,
                area: photoSize * photoSize
            });
        }
        console.log('Using default holes (NO PADDING):', holes);
    }
    
    // GAMBAR FOTO - FULL COVER
    photoImages.forEach((img, index) => {
        if (index < holes.length) {
            const hole = holes[index];
            
            // Validasi dan ekspansi untuk cover penuh
            let validHole = { ...hole };
            
            // Ekspansi tambahan untuk memastikan tidak ada celah
            const extraExpand = 3;
            validHole.x = Math.max(0, validHole.x - extraExpand);
            validHole.y = Math.max(0, validHole.y - extraExpand);
            validHole.width = Math.min(w - validHole.x, validHole.width + (extraExpand * 2));
            validHole.height = Math.min(h - validHole.y, validHole.height + (extraExpand * 2));
            
            // Pastikan ukuran cukup besar
            if (validHole.width < 100 || validHole.height < 100) {
                console.warn(`Hole ${index} terlalu kecil, menggunakan default`);
                validHole = {
                    x: 70 + (index > 0 ? 0 : 0),
                    y: 170 + (index * 480),
                    width: 460,
                    height: 460
                };
            }
            
            // Gambar foto dengan full cover
            drawPhotoWithHole(ctx, img, validHole, index);
            
            console.log(`📸 Photo ${index+1} placed: x=${validHole.x}, y=${validHole.y}, w=${validHole.width}, h=${validHole.height}`);
        }
    });
    
    // GAMBAR FRAME di ATAS foto
    if (frameImage) {
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(frameImage, 0, 0, w, h);
        ctx.restore();
        console.log('🖼️ Frame overlay applied');
    }
    
    // Efek vignette
    addVignetteEffect(ctx, w, h);
    
    // Tampilkan hasil
    const result = canvas.toDataURL('image/png', 1.0);
    if (capturedPhoto) capturedPhoto.src = result;
    
    if (video) video.style.display = 'none';
    if (photoResult) photoResult.style.display = 'block';
    if (shotCounter) shotCounter.style.display = 'none';
    if (countdownDisplay) countdownDisplay.style.display = 'none';
    
    if (captureBtn) captureBtn.style.display = 'none';
    if (retakeBtn) retakeBtn.style.display = 'inline-flex';
    if (downloadBtn) downloadBtn.style.display = 'inline-flex';
    
    isCapturing = false;
    if (captureBtn) captureBtn.disabled = false;
    
    console.log('✅ Final photo generated - FULL COVER NO GAP!');
}

// ============================================
// ADD VIGNETTE EFFECT
// ============================================
function addVignetteEffect(ctx, w, h) {
    const gradient = ctx.createRadialGradient(
        w/2, h/2, Math.min(w, h) * 0.2,
        w/2, h/2, Math.max(w, h) * 0.8
    );
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(0.5, 'rgba(0,0,0,0)');
    gradient.addColorStop(1, 'rgba(0,0,0,0.25)');
    
    ctx.save();
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
}

// ============================================
// ROUND RECT POLYFILL
// ============================================
if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
        if (typeof r === 'number') {
            r = {tl: r, tr: r, br: r, bl: r};
        }
        const radii = {
            tl: Math.min(r.tl || 0, w/2, h/2),
            tr: Math.min(r.tr || 0, w/2, h/2),
            br: Math.min(r.br || 0, w/2, h/2),
            bl: Math.min(r.bl || 0, w/2, h/2)
        };
        
        this.moveTo(x + radii.tl, y);
        this.lineTo(x + w - radii.tr, y);
        this.quadraticCurveTo(x + w, y, x + w, y + radii.tr);
        this.lineTo(x + w, y + h - radii.br);
        this.quadraticCurveTo(x + w, y + h, x + w - radii.br, y + h);
        this.lineTo(x + radii.bl, y + h);
        this.quadraticCurveTo(x, y + h, x, y + h - radii.bl);
        this.lineTo(x, y + radii.tl);
        this.quadraticCurveTo(x, y, x + radii.tl, y);
        return this;
    };
}

// ============================================
// RESET
// ============================================
function resetAll() {
    capturedImages = [];
    currentShot = 0;
    isCapturing = false;
    if (captureBtn) {
        captureBtn.disabled = false;
        captureBtn.style.display = 'inline-flex';
    }
    if (countdownDisplay) countdownDisplay.style.display = 'none';
    
    if (video) video.style.display = 'block';
    if (photoResult) photoResult.style.display = 'none';
    if (shotCounter) shotCounter.style.display = 'none';
    if (capturedPhoto) capturedPhoto.src = '';
    
    if (retakeBtn) retakeBtn.style.display = 'none';
    if (downloadBtn) downloadBtn.style.display = 'none';
    
    createShotIndicators();
    updateShotIndicators();
}

if (retakeBtn) retakeBtn.addEventListener('click', resetAll);

// ============================================
// DOWNLOAD
// ============================================
if (downloadBtn) downloadBtn.addEventListener('click', downloadPhoto);

function downloadPhoto() {
    if (!capturedPhoto || !capturedPhoto.src) return;
    const link = document.createElement('a');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    link.download = `photobooth-${timestamp}.png`;
    link.href = capturedPhoto.src;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// ============================================
// INIT
// ============================================
document.addEventListener('DOMContentLoaded', async () => {
    if (!video || !canvas) {
        console.error('Video or Canvas element not found!');
        return;
    }
    
    canvas.style.display = 'none';
    
    const success = await initCamera();
    if (!success) {
        if (captureBtn) {
            captureBtn.disabled = true;
            captureBtn.innerHTML = '❌ Kamera tidak tersedia';
        }
    } else {
        createShotIndicators();
        updateShotIndicators();
        applyFilter();
        console.log('📸 Photobooth ready - FULL COVER NO GAP MODE!');
        console.log('📏 Output: 2x6 inch (600x1800 px)');
        console.log('🎨 Alpha threshold: 1 (EXTRA SENSITIVE)');
        console.log('🖼️ Using frames:', FRAME_IMAGES);
        console.log('🎯 Photos will COVER 100% of transparent holes');
    }
});

// CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes flashFade {
        0% { opacity: 0.8; }
        100% { opacity: 0; }
    }
    
    @keyframes countdownPulse {
        0% { transform: scale(2); opacity: 0; }
        50% { transform: scale(1); opacity: 1; }
        100% { transform: scale(0.8); opacity: 0.5; }
    }
    
    .shot-dot {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: rgba(255,255,255,0.3);
        display: inline-block;
        margin: 0 4px;
        transition: all 0.3s ease;
    }
    
    .shot-dot.active {
        background: #FF6B9D;
        transform: scale(1.2);
        box-shadow: 0 0 20px rgba(255,107,157,0.5);
    }
    
    .shot-dot.done {
        background: #4CAF50;
    }
`;
document.head.appendChild(style);