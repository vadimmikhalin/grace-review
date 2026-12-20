(() => {
  'use strict';

  const menu = document.querySelector('.mobile-menu');

  if (menu) {
    const summary = menu.querySelector('summary');

    const updateMenuLabel = () => {
      summary?.setAttribute('aria-label', menu.open ? 'Закрыть меню' : 'Открыть меню');
    };

    menu.addEventListener('toggle', updateMenuLabel);

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menu.open = false;
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        summary?.focus();
      }
    });

    document.addEventListener('pointerdown', (event) => {
      if (menu.open && !menu.contains(event.target)) {
        menu.open = false;
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1100 && menu.open) {
        menu.open = false;
      }
    });
  }

  const heroVideo = document.querySelector('.hero__video');
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (heroVideo) {
    const syncHeroVideo = () => {
      if (motionPreference.matches) {
        heroVideo.pause();
        return;
      }

      const started = heroVideo.play();
      if (started && typeof started.catch === 'function') {
        started.catch(() => {});
      }
    };

    syncHeroVideo();
    motionPreference.addEventListener?.('change', syncHeroVideo);
  }

  // One-shot scroll reveal for section headings, leads and selected card groups.
  // JS adds the attributes and the `reveal-ready` class together, so without JS
  // or with reduced motion the content simply stays visible.
  const revealStagger = [130, 205, 265];
  const revealGroups = [
    '#first .first__step',
    '.life__grid .video-card',
    '.sermons__grid .sermon-card',
    '#people .person, #people .people-story',
  ];

  if (!motionPreference.matches && 'IntersectionObserver' in window) {
    const revealTargets = [];

    document.querySelectorAll('main .section h2, .faq-section h2').forEach((heading) => {
      heading.dataset.reveal = 'heading';
      revealTargets.push(heading);

      const lead = heading.nextElementSibling;
      if (lead?.matches('p.lead')) {
        lead.dataset.reveal = 'lead';
        revealTargets.push(lead);
      }
    });

    revealGroups.forEach((selector) => {
      document.querySelectorAll(selector).forEach((item, index) => {
        item.dataset.reveal = 'card';
        item.style.setProperty(
          '--reveal-delay',
          `${revealStagger[Math.min(index, revealStagger.length - 1)]}ms`,
        );
        revealTargets.push(item);
      });
    });

    if (revealTargets.length) {
      document.documentElement.classList.add('reveal-ready');

      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        });
      }, {
        threshold: 0.15,
        rootMargin: '0px 0px -8% 0px',
      });

      revealTargets.forEach((target) => revealObserver.observe(target));
    }
  }

  const mapImage = document.getElementById('visit-map-image');
  const mapZoomButtons = [...document.querySelectorAll('.visit__map-zoom')];

  if (mapImage && mapZoomButtons.length) {
    const minZoom = 16;
    const maxZoom = 19;
    let mapZoom = Number(mapImage.dataset.mapZoom) || maxZoom;

    const updateMapZoom = () => {
      mapImage.src = `assets/img/map-yandex-${mapZoom}.webp`;
      mapImage.dataset.mapZoom = String(mapZoom);

      mapZoomButtons.forEach((button) => {
        button.disabled =
          (button.dataset.mapAction === 'in' && mapZoom >= maxZoom) ||
          (button.dataset.mapAction === 'out' && mapZoom <= minZoom);
      });
    };

    mapZoomButtons.forEach((button) => {
      button.addEventListener('click', () => {
        if (button.dataset.mapAction === 'in') {
          mapZoom = Math.min(maxZoom, mapZoom + 1);
        } else if (button.dataset.mapAction === 'out') {
          mapZoom = Math.max(minZoom, mapZoom - 1);
        }
        updateMapZoom();
      });
    });

    updateMapZoom();
  }

  const dialog = document.getElementById('video-dialog');
  const iframe = document.getElementById('video-dialog-iframe');
  const dialogTitle = document.getElementById('video-dialog-title');
  const dialogMeta = document.getElementById('video-dialog-meta');
  const closeButton = dialog?.querySelector('[data-dialog-close]');

  if (!dialog || !iframe || !dialogTitle || !dialogMeta || typeof dialog.showModal !== 'function') {
    return;
  }

  const embedUrl = (videoId) => (
    `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}` +
    '?autoplay=1&rel=0&modestbranding=1&playsinline=1'
  );

  const openVideo = (trigger) => {
    const videoId = trigger.dataset.videoId;

    if (!videoId) {
      return;
    }

    dialogTitle.textContent = trigger.dataset.videoTitle || 'Видео';
    dialogMeta.textContent = trigger.dataset.videoMeta || '';
    iframe.title = `Видео: ${dialogTitle.textContent}`;
    iframe.src = embedUrl(videoId);

    if (!dialog.open) {
      dialog.showModal();
    }
  };

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    const trigger = event.target.closest('a[data-video-id]');

    if (!trigger) {
      return;
    }

    event.preventDefault();
    openVideo(trigger);
  });

  closeButton?.addEventListener('click', () => {
    dialog.close();
  });

  dialog.addEventListener('close', () => {
    iframe.src = 'about:blank';
  });

  // Native `closedby="any"` is progressive enhancement. For browsers without it,
  // close only when both the press and the release happen outside the dialog.
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    let pressedOutside = false;

    const isOutside = (event) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    dialog.addEventListener('pointerdown', (event) => {
      pressedOutside = isOutside(event);
    });

    dialog.addEventListener('pointerup', (event) => {
      if (pressedOutside && isOutside(event)) {
        dialog.close();
      }
      pressedOutside = false;
    });
  }
})();
