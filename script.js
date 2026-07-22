(function () {
  const MP3_PATH = 'assets/audio/musique.mp3';
  const YOUTUBE_ID = 'WIbwDPTL8hM';
  const soundToggle = document.getElementById('sound-toggle');
  const startButton = document.getElementById('start-btn');
  const audioElement = document.getElementById('bg-music');

  let musicMode = 'none';
  let isAudible = false;
  let youtubePlayer = null;
  let youtubeReady = false;
  let mp3Available = true;

  function updateSoundButton() {
    if (!soundToggle) return;
    soundToggle.textContent = isAudible ? '🔊' : '🎵';
    soundToggle.setAttribute(
      'aria-label',
      isAudible ? 'Couper la musique' : 'Activer la musique'
    );
  }

  function startMp3Muted() {
    if (!audioElement || !mp3Available) return;

    audioElement.volume = 0.7;
    audioElement.muted = true;
    audioElement.play()
      .then(() => {
        musicMode = 'mp3';
        if (youtubePlayer && youtubeReady) {
          youtubePlayer.pauseVideo();
        }
      })
      .catch(() => {
        mp3Available = false;
        tryYouTubeFallback();
      });
  }

  function enableMp3Sound() {
    if (!audioElement || !mp3Available) return false;

    audioElement.volume = 0.7;
    audioElement.muted = false;
    return audioElement.play()
      .then(() => {
        musicMode = 'mp3';
        isAudible = true;
        if (youtubePlayer && youtubeReady) {
          youtubePlayer.pauseVideo();
        }
        updateSoundButton();
        return true;
      })
      .catch(() => false);
  }

  function enableYouTubeSound() {
    if (!youtubePlayer || !youtubeReady) return false;

    youtubePlayer.unMute();
    youtubePlayer.setVolume(70);

    const playerState = youtubePlayer.getPlayerState();
    if (playerState !== YT.PlayerState.PLAYING) {
      youtubePlayer.playVideo();
    }

    musicMode = 'youtube';
    isAudible = true;
    updateSoundButton();
    return true;
  }

  function enableSound() {
    if (window.location.protocol === 'file:') return;
    if (isAudible) return;

    if (mp3Available && musicMode !== 'youtube') {
      enableMp3Sound().then((played) => {
        if (!played) {
          mp3Available = false;
          enableYouTubeSound();
        }
      });
      return;
    }

    enableYouTubeSound();
  }

  function disableSound() {
    if (musicMode === 'mp3' && audioElement) {
      audioElement.pause();
    } else if (musicMode === 'youtube' && youtubePlayer && youtubeReady) {
      youtubePlayer.mute();
    }

    isAudible = false;
    updateSoundButton();
  }

  function toggleSound() {
    if (isAudible) disableSound();
    else enableSound();
  }

  function initYouTubePlayer() {
    if (youtubePlayer || typeof YT === 'undefined' || !YT.Player) return;

    youtubePlayer = new YT.Player('yt-player', {
      videoId: YOUTUBE_ID,
      playerVars: {
        autoplay: 1,
        controls: 0,
        disablekb: 1,
        enablejsapi: 1,
        loop: 1,
        playlist: YOUTUBE_ID,
        modestbranding: 1,
        playsinline: 1,
        rel: 0
      },
      events: {
        onReady: (event) => {
          youtubeReady = true;
          event.target.mute();
          event.target.setVolume(70);
          event.target.playVideo();
          musicMode = 'youtube';
        },
        onStateChange: (event) => {
          if (event.data === YT.PlayerState.PLAYING && !event.target.isMuted()) {
            isAudible = true;
            updateSoundButton();
          }
        }
      }
    });
  }

  function tryYouTubeFallback() {
    if (mp3Available) return;
    initYouTubePlayer();
  }

  window.initAnitaYouTube = tryYouTubeFallback;
  window.enableAnitaSound = enableSound;

  if (audioElement) {
    audioElement.addEventListener('error', () => {
      mp3Available = false;
      tryYouTubeFallback();
    });

    audioElement.addEventListener('ended', () => {
      audioElement.currentTime = 0;
      audioElement.play();
    });
  }

  if (startButton) {
    startButton.addEventListener('click', () => {
      enableSound();
      document.querySelector('.chapter')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  if (soundToggle) {
    soundToggle.addEventListener('click', toggleSound);
  }

  document.addEventListener('pointerdown', () => {
    enableSound();
  }, { once: true });

  if (window.location.protocol !== 'file:') {
    fetch(MP3_PATH, { method: 'HEAD' })
      .then((response) => {
        if (!response.ok) {
          mp3Available = false;
          tryYouTubeFallback();
          return;
        }
        startMp3Muted();
      })
      .catch(() => {
        mp3Available = false;
        tryYouTubeFallback();
      });
  }
})();

(function () {
  const langToggle = document.getElementById('lang-toggle');
  if (!langToggle) return;

  const translatable = Array.from(document.querySelectorAll('[data-mg]'));
  translatable.forEach((el) => {
    el.dataset.fr = el.innerHTML;
  });

  let isMalagasy = false;

  function applyLanguage() {
    translatable.forEach((el) => {
      el.innerHTML = isMalagasy ? el.dataset.mg : el.dataset.fr;
    });
    document.documentElement.lang = isMalagasy ? 'mg' : 'fr';
    langToggle.textContent = isMalagasy ? '🇫🇷 Français' : '🇲🇬 Malagasy';
    langToggle.setAttribute(
      'aria-label',
      isMalagasy ? 'Hiverina amin\'ny teny frantsay' : 'Adikao amin\'ny teny malagasy'
    );
  }

  langToggle.addEventListener('click', () => {
    isMalagasy = !isMalagasy;
    applyLanguage();
  });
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