(() => {
  'use strict';

  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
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

  if (!motionPreference.matches && 'IntersectionObserver' in window) {
    const revealTargets = [];

    document.querySelectorAll('main .section h2').forEach((heading) => {
      heading.dataset.reveal = 'heading';
      revealTargets.push(heading);

      const lead = heading.nextElementSibling;

      if (lead?.classList.contains('lead')) {
        lead.dataset.reveal = 'lead';
        revealTargets.push(lead);
      }
    });

    if (revealTargets.length) {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        });
      }, {
        threshold: 0.25,
        rootMargin: '0px 0px -8% 0px',
      });

      revealTargets.forEach((target) => revealObserver.observe(target));
      document.documentElement.classList.add('reveal-ready');
    }
  }

  const mapImage = document.getElementById('visit-map-image');
  const mapZoomButtons = [...document.querySelectorAll('.visit__map-zoom')];

  if (mapImage && mapZoomButtons.length) {
    const minZoom = 16;
    const maxZoom = 19;
    let mapZoom = Number(mapImage.dataset.mapZoom) || maxZoom;
    let mapRenderId = 0;
    const mapEase = getComputedStyle(document.documentElement).getPropertyValue('--ease').trim() || 'ease-out';
    const mapSource = (zoom) => `assets/img/map-yandex-${zoom}.webp`;

    const updateMapButtons = () => {
      mapZoomButtons.forEach((button) => {
        button.disabled =
          (button.dataset.mapAction === 'in' && mapZoom >= maxZoom) ||
          (button.dataset.mapAction === 'out' && mapZoom <= minZoom);
      });
    };

    const updateMapZoom = (animate = true) => {
      updateMapButtons();

      const requestId = ++mapRenderId;
      const zoom = mapZoom;
      const loader = new Image();
      loader.src = mapSource(zoom);

      const ready = typeof loader.decode === 'function'
        ? loader.decode().catch(() => {})
        : Promise.resolve();

      ready.then(() => {
        if (requestId !== mapRenderId) {
          return;
        }

        mapImage.src = mapSource(zoom);
        mapImage.dataset.mapZoom = String(zoom);

        if (animate && !motionPreference.matches && typeof mapImage.animate === 'function') {
          mapImage.animate(
            [{ opacity: .55 }, { opacity: 1 }],
            { duration: 160, easing: mapEase }
          );
        }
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

    [minZoom, 17, 18, maxZoom].forEach((zoom) => {
      if (zoom !== mapZoom) {
        const image = new Image();
        image.src = mapSource(zoom);
      }
    });

    updateMapZoom(false);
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
