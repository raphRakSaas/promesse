(function () {
  const YOUTUBE_ID = 'WIbwDPTL8hM';
  const soundToggle = document.getElementById('sound-toggle');
  const startButton = document.getElementById('start-btn');
  const audioElement = document.getElementById('bg-music');
  const youtubeContainer = document.getElementById('yt-player');

  let isPlaying = false;
  let useYouTube = false;
  let mp3Available = true;

  function updateSoundButton() {
    if (!soundToggle) return;
    soundToggle.textContent = isPlaying ? '🔊' : '🎵';
    soundToggle.setAttribute('aria-label', isPlaying ? 'Couper la musique' : 'Lancer la musique');
  }

  function buildYouTubeUrl(shouldAutoplay) {
    const params = new URLSearchParams({
      autoplay: shouldAutoplay ? '1' : '0',
      playsinline: '1',
      loop: '1',
      playlist: YOUTUBE_ID,
      controls: '0',
      modestbranding: '1',
      rel: '0'
    });
    return `https://www.youtube.com/embed/${YOUTUBE_ID}?${params.toString()}`;
  }

  function startYouTube() {
    if (!youtubeContainer || window.location.protocol === 'file:') {
      return Promise.resolve(false);
    }

    if (isPlaying && useYouTube) {
      return Promise.resolve(true);
    }

    let iframe = youtubeContainer.querySelector('iframe');
    if (!iframe) {
      iframe = document.createElement('iframe');
      iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
      iframe.setAttribute('title', 'Souf - Histoire D\'un Premier Amour');
      youtubeContainer.appendChild(iframe);
      iframe.src = buildYouTubeUrl(true);
    } else if (!isPlaying) {
      iframe.src = buildYouTubeUrl(true);
    }

    useYouTube = true;
    isPlaying = true;
    updateSoundButton();
    return Promise.resolve(true);
  }

  function stopYouTube() {
    const iframe = youtubeContainer?.querySelector('iframe');
    if (iframe) iframe.src = buildYouTubeUrl(false);
    isPlaying = false;
    updateSoundButton();
  }

  function startMp3() {
    if (!audioElement || !mp3Available || window.location.protocol === 'file:') {
      return Promise.resolve(false);
    }

    if (isPlaying && !useYouTube) {
      return Promise.resolve(true);
    }

    if (!audioElement.paused) {
      isPlaying = true;
      updateSoundButton();
      return Promise.resolve(true);
    }

    audioElement.volume = 0.7;
    return audioElement.play()
      .then(() => {
        isPlaying = true;
        updateSoundButton();
        return true;
      })
      .catch(() => false);
  }

  function stopMp3() {
    if (!audioElement) return;
    audioElement.pause();
    isPlaying = false;
    updateSoundButton();
  }

  function startMusic() {
    if (isPlaying) {
      return Promise.resolve(true);
    }

    if (window.location.protocol === 'file:') {
      return Promise.resolve(false);
    }

    if (useYouTube || !mp3Available) {
      return startYouTube();
    }

    return startMp3().then((played) => {
      if (played) return true;
      return startYouTube();
    });
  }

  function stopMusic() {
    if (useYouTube || !mp3Available) stopYouTube();
    else stopMp3();
  }

  function tryAutoplay() {
    if (isPlaying || window.location.protocol === 'file:') return;
    startMusic();
  }

  function toggleMusic() {
    if (isPlaying) stopMusic();
    else startMusic();
  }

  window.startAnitaMusic = startMusic;
  window.tryAnitaAutoplay = tryAutoplay;

  if (audioElement) {
    audioElement.addEventListener('error', () => {
      mp3Available = false;
      useYouTube = true;
      if (!isPlaying) tryAutoplay();
    });

    audioElement.addEventListener('ended', () => {
      audioElement.currentTime = 0;
      audioElement.play();
    });

    audioElement.addEventListener('canplaythrough', tryAutoplay, { once: true });
  }

  if (startButton) {
    startButton.addEventListener('click', () => {
      document.querySelector('.chapter')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  if (soundToggle) {
    soundToggle.addEventListener('click', toggleMusic);
  }

  tryAutoplay();

  window.setTimeout(() => {
    if (!isPlaying && window.location.protocol !== 'file:') {
      mp3Available = false;
      startMusic();
    }
  }, 2500);
})();

document.addEventListener('DOMContentLoaded', () => {
  const curtain = document.getElementById('opening-curtain');
  const introTitle = document.querySelector('.intro__title');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let openingDone = false;

  function finishOpening() {
    if (openingDone) return;
    openingDone = true;
    document.body.classList.remove('opening-active');
    document.body.classList.add('is-ready');
    if (curtain) curtain.remove();
  }

  function positionCurtainOnTitle() {
    if (!curtain || !introTitle) return 52;
    const rect = introTitle.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    curtain.style.setProperty('--iris-x', `${centerX}px`);
    curtain.style.setProperty('--iris-y', `${centerY}px`);
    const titleRadius = Math.max(rect.width, rect.height) * 0.58;
    curtain.style.setProperty('--iris-r', `${titleRadius}px`);
    return titleRadius;
  }

  function runIrisReveal() {
    if (!curtain || !introTitle) {
      finishOpening();
      return;
    }

    const startRadius = positionCurtainOnTitle() || 52;
    const endRadius = Math.hypot(window.innerWidth, window.innerHeight) * 1.05;
    const duration = 2800;
    const delay = 500;
    const startTime = performance.now() + delay;

    function easeOutCubic(progress) {
      return 1 - Math.pow(1 - progress, 3);
    }

    function frame(now) {
      if (openingDone) return;

      if (now < startTime) {
        requestAnimationFrame(frame);
        return;
      }

      const progress = Math.min((now - startTime) / duration, 1);
      const radius = startRadius + (endRadius - startRadius) * easeOutCubic(progress);
      curtain.style.setProperty('--iris-r', `${radius}px`);

      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        finishOpening();
      }
    }

    requestAnimationFrame(frame);
  }

  if (prefersReducedMotion) {
    finishOpening();
  } else {
    window.requestAnimationFrame(() => {
      runIrisReveal();
    });
  }

  document.addEventListener('pointerdown', () => {
    window.tryAnitaAutoplay?.();
  }, { once: true });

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
