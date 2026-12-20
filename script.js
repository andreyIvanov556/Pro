// =====================================================
// === ✏️ МЕНЯЙ ЗДЕСЬ: список медиа и комментариев ======
// =====================================================
// Все файлы в папке photos/ рядом с index.html
const photos = [
  {
    src: 'photos/1.jpg',
    comment1: 'Длинный ты что ахуел?',
    comment2: '- Ну хз, кто тут ещё длинный 💕'
  },
  {
    src: 'photos/2.jpg',
    comment1: 'Первое фото ❤️',
    comment2: '- фотка была сделана без предупреждения пхпхпх'
  },
  {
    src: 'photos/3.jpg',
    comment1: 'Тот самый вечер, который я не забуду ✨',
    comment2: '- 12 часов диалога это конечно сильно ❤️'
  },
  {
    src: 'photos/4.mp4',
    comment1: 'Домашний вайбик 💕',
    comment2: '-  🥰'
  },
  {
    src: 'photos/5.jpg',
    comment1: 'С тобой каждый день особенный ❤️',
    comment2: '- Фоточек будет побольше ну пока так🥰 '
  },
];

const finaleMedia = 'photos/finale.gif';
const startDate = new Date('2026-11-22');
const musicFile = 'music/song.mp3';
const TARGET_VOLUME = 0.5;
const FADE_DURATION = 2000;

// =====================================================
// === Дальше код трогать не нужно =====================
// =====================================================

const daysEl = document.getElementById('daysCount');
const days = Math.max(
  1,
  Math.floor((Date.now() - startDate) / (1000 * 60 * 60 * 24)) + 1
);
daysEl.textContent = days;

const VIDEO_EXT = /\.(mp4|webm|mov|m4v)$/i;

function buildMedia(src, alt = 'Наше фото') {
  if (VIDEO_EXT.test(src)) {
    return `
      <video
        src="${src}"
        autoplay
        muted
        loop
        playsinline
        preload="metadata"
        aria-label="${alt}"
      ></video>
    `;
  }
  return `<img src="${src}" alt="${alt}" loading="lazy">`;
}

function buildComments(photo) {
  if (photo.comment1 || photo.comment2) {
    return `
      <div class="comment-dialogue">
        ${photo.comment1 ? `<p class="comment-line comment-1">${photo.comment1}</p>` : ''}
        ${photo.comment2 ? `<p class="comment-line comment-2">${photo.comment2}</p>` : ''}
      </div>
    `;
  }
  return `<div class="comment">${photo.comment || ''}</div>`;
}

const gallery = document.querySelector('.gallery');
const directions = ['from-left', 'from-right', 'from-bottom'];

photos.forEach((photo, i) => {
  const item = document.createElement('div');
  item.className = `photo-item ${directions[i % 3]} ${i % 2 === 1 ? 'reverse' : ''}`;
  item.innerHTML = `
    <div class="photo-card">
      ${buildMedia(photo.src)}
    </div>
    ${buildComments(photo)}
  `;
  gallery.appendChild(item);
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

document.querySelectorAll('.photo-item').forEach((el) => observer.observe(el));

const finaleBox = document.getElementById('finaleGif');
if (finaleBox) {
  finaleBox.innerHTML = buildMedia(finaleMedia, 'Для тебя 💕');
}

const heartsBg = document.getElementById('heartsBg');
const emojis = ['💕', '💖', '💗', '❤️', '💝', '🌸', '🎀'];

function spawnHeart() {
  const h = document.createElement('div');
  h.className = 'heart';
  h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
  h.style.left = Math.random() * 100 + '%';
  h.style.fontSize = Math.random() * 20 + 12 + 'px';
  h.style.animationDuration = Math.random() * 8 + 8 + 's';
  heartsBg.appendChild(h);
  setTimeout(() => h.remove(), 17000);
}
setInterval(spawnHeart, 800);
for (let i = 0; i < 10; i++) setTimeout(spawnHeart, i * 200);

// =====================================================
// === Музыка (устойчивая к ошибкам путей) =============
// =====================================================
const audio = new Audio();
audio.loop = true;
audio.volume = 0;
audio.preload = 'auto';
audio.setAttribute('playsinline', '');
audio.style.display = 'none';

// Пробуем несколько возможных путей на случай, если файл не там
const audioCandidates = [musicFile, 'music/song.mp3', 'song.mp3', 'photos/song.mp3'];
let audioPathIndex = 0;

function tryLoadAudio() {
  audio.src = audioCandidates[audioPathIndex];
  audio.load();
}

audio.addEventListener('error', () => {
  console.warn('❌ Аудио не загрузилось по пути:', audioCandidates[audioPathIndex]);
  audioPathIndex++;
  if (audioPathIndex < audioCandidates.length) {
    tryLoadAudio();
  } else {
    console.error('❌ Музыка не найдена ни по одному пути. Проверь, где лежит song.mp3');
  }
});

tryLoadAudio();

// Добавляем в DOM только когда body точно существует
if (document.body) {
  document.body.appendChild(audio);
} else {
  document.addEventListener('DOMContentLoaded', () => {
    document.body.appendChild(audio);
  });
}

function fadeIn() {
  const steps = Math.max(1, Math.round(FADE_DURATION / 50));
  const step = TARGET_VOLUME / steps;
  const timer = setInterval(() => {
    if (audio.volume + step >= TARGET_VOLUME) {
      audio.volume = TARGET_VOLUME;
      clearInterval(timer);
    } else {
      audio.volume = Math.min(TARGET_VOLUME, audio.volume + step);
    }
  }, 50);
}

let musicStarted = false;
let trying = false;
let fallbackShown = false;

function removeListeners() {
  document.removeEventListener('click', onFirstGesture);
  document.removeEventListener('touchend', onFirstGesture);
  document.removeEventListener('pointerup', onFirstGesture);
}

function showMusicFallback() {
  if (fallbackShown || musicStarted) return;
  fallbackShown = true;
  const btn = document.createElement('button');
  btn.className = 'music-fallback';
  btn.textContent = '🎵 Включить музыку';
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    tryPlayMusic();
  });
  document.body.appendChild(btn);
}

function tryPlayMusic() {
  if (musicStarted || trying) return;
  trying = true;
  audio.play()
    .then(() => {
      trying = false;
      musicStarted = true;
      fadeIn();
      removeListeners();
      const fb = document.querySelector('.music-fallback');
      if (fb) fb.remove();
    })
    .catch((err) => {
      trying = false;
      console.warn('Музыка не запустилась:', err);
      showMusicFallback();
    });
}

function onFirstGesture(e) {
  if (e.target && e.target.classList && e.target.classList.contains('music-fallback')) return;
  tryPlayMusic();
}

document.addEventListener('click', onFirstGesture);
document.addEventListener('touchend', onFirstGesture);
document.addEventListener('pointerup', onFirstGesture);