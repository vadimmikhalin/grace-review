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
