(function () {
  const VIDEO_ID = 'WIbwDPTL8hM';
  const playerContainer = document.getElementById('yt-player');
  const soundToggle = document.getElementById('sound-toggle');
  const startButton = document.getElementById('start-btn');
  let isPlaying = false;

  function buildEmbedUrl(shouldAutoplay) {
    const params = new URLSearchParams({
      autoplay: shouldAutoplay ? '1' : '0',
      playsinline: '1',
      controls: '0',
      loop: '1',
      playlist: VIDEO_ID,
      modestbranding: '1',
      rel: '0',
      enablejsapi: '1'
    });
    return `https://www.youtube.com/embed/${VIDEO_ID}?${params.toString()}`;
  }

  function updateSoundButton() {
    if (!soundToggle) return;
    soundToggle.textContent = isPlaying ? '🔊' : '🎵';
    soundToggle.setAttribute('aria-label', isPlaying ? 'Couper la musique' : 'Lancer la musique');
  }

  function startMusic() {
    if (!playerContainer) return;

    if (window.location.protocol === 'file:') {
      window.alert('Pour la musique, ouvre le site via un serveur local.\n\npython3 -m http.server 8765\n\nPuis : http://localhost:8765');
      return;
    }

    let iframe = playerContainer.querySelector('iframe');

    if (!iframe) {
      iframe = document.createElement('iframe');
      iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      iframe.setAttribute('title', 'Souf - Histoire D\'un Premier Amour');
      playerContainer.appendChild(iframe);
    }

    iframe.src = buildEmbedUrl(true);
    isPlaying = true;
    updateSoundButton();
  }

  function stopMusic() {
    const iframe = playerContainer?.querySelector('iframe');
    if (iframe) iframe.src = buildEmbedUrl(false);
    isPlaying = false;
    updateSoundButton();
  }

  function toggleMusic() {
    if (isPlaying) stopMusic();
    else startMusic();
  }

  if (startButton) {
    startButton.addEventListener('click', () => {
      startMusic();
      document.querySelector('.chapter')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  if (soundToggle) {
    soundToggle.addEventListener('click', toggleMusic);
  }
})();

document.addEventListener('DOMContentLoaded', () => {
  const opening = document.getElementById('opening');
  const openingIris = document.getElementById('opening-iris');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let openingDone = false;

  function finishOpening() {
    if (openingDone) return;
    openingDone = true;
    document.body.classList.remove('opening-active');
    document.body.classList.add('is-ready');
    if (opening) {
      opening.classList.add('opening--done');
      window.setTimeout(() => opening.remove(), 600);
    }
  }

  if (!opening || !openingIris || prefersReducedMotion) {
    finishOpening();
  } else {
    openingIris.addEventListener('animationend', finishOpening, { once: true });
    window.setTimeout(finishOpening, 4500);
  }

  const revealTargets = document.querySelectorAll('[data-reveal], .letter-p, .gallery');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  revealTargets.forEach((element) => observer.observe(element));

  const heartsContainer = document.getElementById('hearts-bg');
  const heartEmojis = ['💕', '💖', '💗', '❤️', '🩷', '💝'];

  function spawnHeart() {
    if (!heartsContainer) return;
    const heart = document.createElement('span');
    heart.className = 'floating-heart';
    heart.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.fontSize = `${0.8 + Math.random() * 1.2}rem`;
    const duration = 6 + Math.random() * 8;
    heart.style.animationDuration = `${duration}s`;
    heartsContainer.appendChild(heart);
    heart.addEventListener('animationend', () => heart.remove());
  }

  setInterval(spawnHeart, 1200);

  const petalsContainer = document.getElementById('petals-bg');
  const petalColors = ['petal--rose', 'petal--blush', 'petal--wine'];

  function spawnPetal() {
    if (!petalsContainer) return;
    const petal = document.createElement('span');
    petal.className = `petal ${petalColors[Math.floor(Math.random() * petalColors.length)]}`;
    petal.style.left = `${Math.random() * 100}%`;
    const duration = 8 + Math.random() * 10;
    petal.style.animationDuration = `${duration}s`;
    petalsContainer.appendChild(petal);
    petal.addEventListener('animationend', () => petal.remove());
  }

  setInterval(spawnPetal, 800);

  if (typeof lottie !== 'undefined') {
    const introHearts = document.getElementById('intro-hearts');
    if (introHearts) {
      lottie.loadAnimation({
        container: introHearts,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: 'assets/Stream of Hearts.json'
      });
    }

    const lottieHearts = document.getElementById('lottie-hearts');
    if (lottieHearts) {
      lottie.loadAnimation({
        container: lottieHearts,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: 'assets/Stream of Hearts.json'
      });
    }

    const lottieRing = document.getElementById('lottie-ring');
    if (lottieRing) {
      const ringAnimation = lottie.loadAnimation({
        container: lottieRing,
        renderer: 'svg',
        loop: false,
        autoplay: false,
        path: 'assets/Engagement box in hand.json'
      });

      const revealSection = document.getElementById('reveal');
      if (revealSection) {
        const ringObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            ringAnimation.play();
            ringObserver.unobserve(entry.target);
          });
        }, { threshold: 0.4 });
        ringObserver.observe(revealSection);
      }
    }
  }
});
