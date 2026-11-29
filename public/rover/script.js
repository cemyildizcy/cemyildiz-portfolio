document.addEventListener('DOMContentLoaded', () => {
  // Department tabs
  const deptTabs = document.querySelectorAll('.dept-tab');
  const deptPanels = document.querySelectorAll('.dept-panel');

  deptTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.dept;
      deptTabs.forEach((t) => t.classList.toggle('active', t === tab));
      deptPanels.forEach((p) => p.classList.toggle('active', p.id === `dept-${target}`));
    });
  });

  // Gallery filters
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      galleryItems.forEach((item) => {
        const match = cat === 'all' || item.dataset.cat === cat;
        item.classList.toggle('hidden', !match);
      });
    });
  });

  // Lightbox for all zoomable images
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCaption = document.getElementById('lightbox-caption');
  const lbClose = document.getElementById('lightbox-close');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');

  let zoomList = [];
  let currentIdx = 0;

  function refreshZoomList() {
    zoomList = Array.from(document.querySelectorAll('[data-zoom]')).filter(
      (el) => !el.closest('.hidden') && (!el.closest('.dept-panel') || el.closest('.dept-panel.active'))
    );
  }

  function openLightbox(idx) {
    if (!zoomList.length) return;
    currentIdx = (idx + zoomList.length) % zoomList.length;
    const el = zoomList[currentIdx];
    lbImg.src = el.getAttribute('src') || el.dataset.src;
    lbCaption.textContent = el.dataset.caption || el.alt || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-zoom]');
    if (!target) return;
    refreshZoomList();
    const idx = zoomList.indexOf(target);
    if (idx !== -1) openLightbox(idx);
  });

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => openLightbox(currentIdx - 1));
  lbNext.addEventListener('click', () => openLightbox(currentIdx + 1));
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightbox(currentIdx - 1);
    if (e.key === 'ArrowRight') openLightbox(currentIdx + 1);
  });

  // Stand Mode (Auto Showcase Tour for Booth Screen)
  const standBtn = document.getElementById('stand-mode-btn');
  const sections = ['hero', 'basarilar', 'birimler', 'teknoloji', 'galeri', 'arc27', 'iletisim'];
  let standInterval = null;
  let standStep = 0;

  standBtn.addEventListener('click', () => {
    if (standInterval) {
      clearInterval(standInterval);
      standInterval = null;
      standBtn.classList.remove('active');
      standBtn.textContent = '▶ Stand Modu';
      return;
    }
    standBtn.classList.add('active');
    standBtn.textContent = '⏸ Stand Modu Aktif';
    standStep = 0;
    standInterval = setInterval(() => {
      standStep = (standStep + 1) % sections.length;
      const el = document.getElementById(sections[standStep]);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 9000);
  });

  // Fullscreen toggle
  const fsBtn = document.getElementById('fullscreen-btn');
  fsBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  });
});
