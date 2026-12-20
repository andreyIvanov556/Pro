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
const daysEl = document.getElementById('daysCount');
const days = Math.max(
  1,
  Math.floor((Date.now() - startDate) / (1000 * 60 * 60 * 24)) + 1
);
daysEl.textContent = days;

// Определяем тип медиа по расширению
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

// Собираем HTML для комментариев (1 или 2 реплики)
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

// Рендер галереи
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

// Появление при скролле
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

// Рендер финальной гифки/видео
const finaleBox = document.getElementById('finaleGif');
if (finaleBox) {
  finaleBox.innerHTML = buildMedia(finaleMedia, 'Для тебя 💕');
}

// Плавающие сердечки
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

// Музыка — запуск при первом действии пользователя, с fade-in
const audio = new Audio(musicFile);
audio.loop = true;
audio.volume = 0;

function fadeIn() {
  const step = TARGET_VOLUME / (FADE_DURATION / 50);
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
function startMusicOnFirstInteraction() {
  if (musicStarted) return;
  musicStarted = true;
  audio.play()
    .then(() => fadeIn())
    .catch(() => {});
  document.removeEventListener('click', startMusicOnFirstInteraction);
  document.removeEventListener('touchstart', startMusicOnFirstInteraction);
  document.removeEventListener('keydown', startMusicOnFirstInteraction);
}

document.addEventListener('click', startMusicOnFirstInteraction, { once: true });
document.addEventListener('touchstart', startMusicOnFirstInteraction, { once: true });
document.addEventListener('keydown', startMusicOnFirstInteraction, { once: true });