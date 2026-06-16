// ============================================
// MUSIC PLAYER
// ============================================

// Daftar lagu - GANTI DENGAN LAGU KALIAN
const playlist = [
    {
        title: 'Lagu Pertama Kita',
        artist: 'Fadlan & Hijriani',
        src: 'assets/music/song1.mp3',
        cover: 'assets/images/hijriani/cover.jpeg'
    },
    {
        title: 'Kenangan Terindah',
        artist: 'Fadlan & Hijriani',
        src: 'assets/music/song2.mp3',
        cover: 'assets/images/hijriani/cover.jpeg'
    },
    {
        title: 'Cinta Selamanya',
        artist: 'Fadlan & Hijriani',
        src: 'assets/music/song3.mp3',
        cover: 'assets/images/hijriani/cover.jpeg'
    }
];

let currentSongIndex = 0;
let isPlaying = false;
let audio = new Audio();
let audioContext = null;
let analyser = null;
let dataArray = null;

// DOM Elements
const playBtn = document.getElementById('play-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const progressSlider = document.getElementById('progress-slider');
const currentTimeEl = document.getElementById('current-time');
const totalTimeEl = document.getElementById('total-time');
const songTitle = document.getElementById('song-title');
const songArtist = document.getElementById('song-artist');
const albumArt = document.getElementById('album-art');
const playlistItems = document.querySelectorAll('.playlist-item');
const visualizerBars = document.querySelectorAll('.visualizer span');

// ============================================
// INITIALIZE
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    loadSong(currentSongIndex);
    setupAudioContext();
    setupEventListeners();
});

function setupAudioContext() {
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 64;
        const source = audioContext.createMediaElementSource(audio);
        source.connect(analyser);
        analyser.connect(audioContext.destination);
        dataArray = new Uint8Array(analyser.frequencyBinCount);
    } catch (e) {
        console.log('AudioContext not supported');
    }
}

function setupEventListeners() {
    // Play/Pause
    playBtn.addEventListener('click', togglePlay);
    
    // Previous/Next
    prevBtn.addEventListener('click', prevSong);
    nextBtn.addEventListener('click', nextSong);
    
    // Progress slider
    progressSlider.addEventListener('input', (e) => {
        const value = parseFloat(e.target.value);
        const duration = audio.duration;
        audio.currentTime = (value / 100) * duration;
    });
    
    // Audio events
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', nextSong);
    audio.addEventListener('canplay', () => {
        totalTimeEl.textContent = formatTime(audio.duration);
    });
    
    // Playlist click
    playlistItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            playSong(index);
        });
    });
}

// ============================================
// LOAD SONG
// ============================================
function loadSong(index) {
    const song = playlist[index];
    if (!song) return;
    
    audio.src = song.src;
    audio.load();
    
    songTitle.textContent = song.title;
    songArtist.textContent = song.artist;
    albumArt.src = song.cover;
    
    // Update playlist active
    playlistItems.forEach((item, i) => {
        item.classList.toggle('active', i === index);
    });
    
    // Reset progress
    progressSlider.value = 0;
    currentTimeEl.textContent = '0:00';
    totalTimeEl.textContent = '0:00';
}

function playSong(index) {
    if (index === currentSongIndex && isPlaying) {
        togglePlay();
        return;
    }
    
    currentSongIndex = index;
    loadSong(index);
    audio.play();
    isPlaying = true;
    updatePlayButton();
}

function togglePlay() {
    if (isPlaying) {
        audio.pause();
        isPlaying = false;
    } else {
        audio.play();
        isPlaying = true;
        if (audioContext && audioContext.state === 'suspended') {
            audioContext.resume();
        }
    }
    updatePlayButton();
}

function prevSong() {
    currentSongIndex = (currentSongIndex - 1 + playlist.length) % playlist.length;
    playSong(currentSongIndex);
}

function nextSong() {
    currentSongIndex = (currentSongIndex + 1) % playlist.length;
    playSong(currentSongIndex);
}

function updatePlayButton() {
    playBtn.innerHTML = isPlaying ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
}

// ============================================
// PROGRESS & VISUALIZER
// ============================================
function updateProgress() {
    if (audio.duration) {
        const progress = (audio.currentTime / audio.duration) * 100;
        progressSlider.value = progress;
        currentTimeEl.textContent = formatTime(audio.currentTime);
    }
    
    // Update visualizer
    if (analyser && isPlaying) {
        analyser.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        const normalized = average / 255;
        
        visualizerBars.forEach((bar, index) => {
            const height = 10 + (Math.sin(index * 0.5 + Date.now() * 0.002) * 0.5 + 0.5) * 30 * normalized;
            bar.style.height = Math.max(10, height) + 'px';
        });
    }
}

function formatTime(time) {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}