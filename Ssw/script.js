/* =========================================================================
   NAKAMAGAKKOU — SSW CATEGORY GRID SELECTOR (13 BIDANG TOKUTEI GINOU)
   Sub-Pilihan Khusus: Kaigo (Pink / Biru) & Perikanan (Budidaya / Kapal)
   Format Link: kategori/<Judul>/index.html
   ========================================================================= */

document.addEventListener('DOMContentLoaded', () => {
  // === 1. KONFIGURASI AKTIVASI BIDANG (Ubah ke 'ACTIVE' jika sudah siap) ===
  const SSW_FEATURE_CONFIG = {
    'Cleaning':           'LOCKED',
    'Driver':             'LOCKED',
    'Hotel':              'LOCKED',
    'Kaigo':              'ACTIVE',
    'Konstruksi':         'LOCKED',
    'Otomotif':           'LOCKED',
    'Penerbangan':        'LOCKED',
    'Pengolahan Makanan': 'ACTIVE',
    'Perikanan':          'ACTIVE',
    'Perkayuan':          'LOCKED',
    'Pertanian':          'LOCKED',
    'Peternakan':         'LOCKED',
    'Resto':              'LOCKED'
  };

  const isCategoryActive = folder => SSW_FEATURE_CONFIG[folder] === 'ACTIVE';

  // === 2. DAFTAR BIDANG & LINK PENGHUBUNG (EDIT LINK DI SINI) ===
  const SSW_CATEGORIES = [
    {
      folder: 'Cleaning',
      jp: '清掃', furi: 'せいそう', romaji: 'seisou',
      arti: 'Cleaning', alias: 'kebersihan',
      link: 'kategori/Cleaning/index.html'
    },
    {
      folder: 'Driver',
      jp: '運転', furi: 'うんてん', romaji: 'unten',
      arti: 'Driver', alias: 'supir',
      link: 'kategori/Driver/index.html'
    },
    {
      folder: 'Hotel',
      jp: '宿泊', furi: 'しゅくはく', romaji: 'shukuhaku',
      arti: 'Hotel', alias: 'penginapan',
      link: 'kategori/Hotel/index.html'
    },
    {
      folder: 'Kaigo',
      jp: '介護', furi: 'かいご', romaji: 'kaigo',
      arti: 'Kaigo', alias: 'perawat lansia pink biru',
      subMenu: [
        {
          title: 'Kaigo Pink',
          desc: 'Materi buku Kaigo edisi Pink',
          iconKey: 'book',
          accent: 'accent-pink',
          link: 'kategori/Kaigo Pink/index.html'
        },
        {
          title: 'Kaigo Biru',
          desc: 'Materi buku Kaigo edisi Biru',
          iconKey: 'book',
          accent: 'accent-blue',
          link: 'kategori/Kaigo Biru/index.html'
        }
      ]
    },
    {
      folder: 'Konstruksi',
      jp: '建設', furi: 'けんせつ', romaji: 'kensetsu',
      arti: 'Konstruksi', alias: 'bangunan',
      link: 'kategori/Konstruksi/index.html'
    },
    {
      folder: 'Otomotif',
      jp: '整備', furi: 'せいび', romaji: 'seibi',
      arti: 'Otomotif', alias: 'mekanik',
      link: 'kategori/Otomotif/index.html'
    },
    {
      folder: 'Penerbangan',
      jp: '航空', furi: 'こうくう', romaji: 'koukuu',
      arti: 'Penerbangan', alias: 'bandara',
      link: 'kategori/Penerbangan/index.html'
    },
    {
      folder: 'Pengolahan Makanan',
      jp: '食品製造', furi: 'しょくひんせいぞう', romaji: 'shokuhin seizou',
      arti: 'Pengolahan Makanan', alias: 'pm makanan',
      link: 'kategori/Pengolahan Makanan/index.html'
    },
    {
      folder: 'Perikanan',
      jp: '漁業', furi: 'ぎょぎょう', romaji: 'gyogyou',
      arti: 'Perikanan', alias: 'ikan laut budidaya kapal',
      subMenu: [
        {
          title: 'Perikanan Budidaya',
          desc: 'Materi budidaya perikanan',
          iconKey: 'budidaya',
          accent: '',
          link: 'kategori/Perikanan Budidaya/index.html'
        },
        {
          title: 'Perikanan Kapal',
          desc: 'Materi penangkapan ikan di kapal',
          iconKey: 'kapal',
          accent: '',
          link: 'kategori/Perikanan Kapal/index.html'
        }
      ]
    },
    {
      folder: 'Perkayuan',
      jp: '木材', furi: 'もくざい', romaji: 'mokuzai',
      arti: 'Perkayuan', alias: 'kayu',
      link: 'kategori/Perkayuan/index.html'
    },
    {
      folder: 'Pertanian',
      jp: '農業', furi: 'のうぎょう', romaji: 'nougyou',
      arti: 'Pertanian', alias: 'tani',
      link: 'kategori/Pertanian/index.html'
    },
    {
      folder: 'Peternakan',
      jp: '畜産', furi: 'ちくさん', romaji: 'chikusan',
      arti: 'Peternakan', alias: 'ternak sapi ayam',
      link: 'kategori/Peternakan/index.html'
    },
    {
      folder: 'Resto',
      jp: '外食', furi: 'がいしょく', romaji: 'gaishoku',
      arti: 'Resto', alias: 'restoran',
      link: 'kategori/Resto/index.html'
    }
  ];

  // === 3. IKON SVG GARIS MINIMALIS ===
  const SVG_ATTR = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"';

  const SSW_ICONS = {
    'Cleaning':           `<svg ${SVG_ATTR}><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z"/><path d="M5 17l.8 2.2L8 20l-2.2.8L5 23l-.8-2.2L2 20l2.2-.8L5 17z"/><path d="M19 14l.6 1.8 1.8.6-1.8.6-.6 1.8-.6-1.8-1.8-.6 1.8-.6.6-1.8z"/></svg>`,
    'Driver':             `<svg ${SVG_ATTR}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><line x1="12" y1="14.5" x2="12" y2="21"/><line x1="9.6" y1="11.2" x2="3.5" y2="9.2"/><line x1="14.4" y1="11.2" x2="20.5" y2="9.2"/></svg>`,
    'Hotel':              `<svg ${SVG_ATTR}><path d="M3 21h18"/><path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/><path d="M9 7h2"/><path d="M13 7h2"/><path d="M9 11h2"/><path d="M13 11h2"/><path d="M9 21v-5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v5"/></svg>`,
    'Kaigo':              `<svg ${SVG_ATTR}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M12 8v5"/><path d="M9.5 10.5h5"/></svg>`,
    'Konstruksi':         `<svg ${SVG_ATTR}><path d="M2 18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v2z"/><path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"/><path d="M4 15v-3a6 6 0 0 1 6-6"/><path d="M14 6a6 6 0 0 1 6 6v3"/></svg>`,
    'Otomotif':           `<svg ${SVG_ATTR}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
    'Penerbangan':        `<svg ${SVG_ATTR}><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>`,
    'Pengolahan Makanan': `<svg ${SVG_ATTR}><path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"/><line x1="6" y1="17" x2="18" y2="17"/></svg>`,
    'Perikanan':          `<svg ${SVG_ATTR}><path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C5 9.1 2.7 8.5 2 8.5c0 1.5.5 2.5 1.5 3.5-1 1-1.5 2-1.5 3.5.7 0 3-.6 5-2.17"/></svg>`,
    'Perkayuan':          `<svg ${SVG_ATTR}><path d="M12 2L5 12h4l-3 6h12l-3-6h4L12 2z"/><line x1="12" y1="18" x2="12" y2="22"/></svg>`,
    'Pertanian':          `<svg ${SVG_ATTR}><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/></svg>`,
    'Peternakan':         `<svg ${SVG_ATTR}><path d="M2 12l4-6 6-3 6 3 4 6"/><path d="M4 11v9h16v-9"/><path d="M9 20v-6h6v6"/><line x1="10" y1="9" x2="14" y2="9"/></svg>`,
    'Resto':              `<svg ${SVG_ATTR}><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`
  };

  const SUB_ICONS = {
    book:     `<svg ${SVG_ATTR}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    budidaya: `<svg ${SVG_ATTR}><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></svg>`,
    kapal:    `<svg ${SVG_ATTR}><path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7.76"/><path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/><path d="M12 10V2"/></svg>`
  };

  const ARROW_ICON_SVG = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 5l7 7-7 7"/>
    </svg>
  `;

  const LOCK_ICON_SVG = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  `;

  let currentFilter = 'all';
  let searchQuery = '';

  // Elemen DOM
  const htmlEl = document.documentElement;
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const sswGrid = document.getElementById('sswGrid');
  const emptyState = document.getElementById('emptyState');
  const fixedTopbar = document.getElementById('fixedTopbar');
  const filterPills = document.getElementById('filterPills');
  const countAllEl = document.getElementById('countAll');
  const countActiveEl = document.getElementById('countActive');
  const searchInput = document.getElementById('sswSearchInput');
  const searchClearBtn = document.getElementById('searchClearBtn');
  const resetSearchBtn = document.getElementById('resetSearchBtn');

  // Elemen Modal Sub-Pilihan
  const subChoiceModal = document.getElementById('subChoiceModal');
  const subModalJp = document.getElementById('subModalJp');
  const subModalTitle = document.getElementById('subModalTitle');
  const subModalList = document.getElementById('subModalList');
  const subModalCloseBtn = document.getElementById('subModalCloseBtn');

  // === 4. SISTEM TEMA SINKRON ===
  const savedTheme = localStorage.getItem('nakama_theme') || localStorage.getItem('themeN5');

  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    htmlEl.setAttribute('data-theme', 'dark');
  } else {
    htmlEl.setAttribute('data-theme', 'light');
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const targetTheme = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      htmlEl.setAttribute('data-theme', targetTheme);
      localStorage.setItem('nakama_theme', targetTheme);
      localStorage.setItem('themeN5', targetTheme);
    });
  }

  // === 5. NAVBAR SHRINK ON SCROLL ===
  if (fixedTopbar) {
    let scrollTicking = false;
    const updateTopbarScroll = () => {
      fixedTopbar.classList.toggle('is-scrolled', window.scrollY > 18);
      scrollTicking = false;
    };

    window.addEventListener('scroll', () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateTopbarScroll);
      }
    }, { passive: true });
    updateTopbarScroll();
  }

  // === 6. MODAL SUB-PILIHAN (KAIGO & PERIKANAN) ===
  function openSubChoiceModal(item) {
    if (!subChoiceModal || !subModalList || !item.subMenu) return;

    if (subModalJp) subModalJp.textContent = `${item.jp}（${item.furi}）`;
    if (subModalTitle) subModalTitle.textContent = `Pilih Materi ${item.arti}`;

    subModalList.innerHTML = item.subMenu.map(sub => `
      <a href="${encodeURI(sub.link)}" class="sub-choice-item">
        <span class="sub-choice-icon ${sub.accent}" aria-hidden="true">
          ${SUB_ICONS[sub.iconKey] || SUB_ICONS.book}
        </span>
        <span class="sub-choice-text">
          <span class="sub-choice-name">${sub.title}</span>
          <span class="sub-choice-sub">${sub.desc}</span>
        </span>
        <span class="sub-choice-arrow" aria-hidden="true">
          ${ARROW_ICON_SVG}
        </span>
      </a>
    `).join('');

    subChoiceModal.classList.remove('hidden');
    document.body.classList.add('modal-open');
    subModalCloseBtn?.focus();
  }

  function closeSubChoiceModal() {
    if (!subChoiceModal) return;
    subChoiceModal.classList.add('hidden');
    document.body.classList.remove('modal-open');
  }

  subModalCloseBtn?.addEventListener('click', closeSubChoiceModal);

  subChoiceModal?.addEventListener('click', (e) => {
    if (e.target === subChoiceModal) closeSubChoiceModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && subChoiceModal && !subChoiceModal.classList.contains('hidden')) {
      closeSubChoiceModal();
    }
  });

  // === 7. FEEDBACK KARTU TERKUNCI ===
  function triggerLockedFeedback(cardEl) {
    cardEl.classList.remove('shake-locked');
    void cardEl.offsetWidth;
    cardEl.classList.add('shake-locked');
  }

  // === 8. FILTER TAB & PENCARIAN ===
  const activeCount = SSW_CATEGORIES.filter(item => isCategoryActive(item.folder)).length;
  if (countAllEl) countAllEl.textContent = SSW_CATEGORIES.length;
  if (countActiveEl) countActiveEl.textContent = activeCount;

  if (filterPills) {
    filterPills.querySelectorAll('.filter-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextFilter = btn.dataset.filter;
        if (!nextFilter || nextFilter === currentFilter) return;

        currentFilter = nextFilter;
        filterPills.querySelectorAll('.filter-pill').forEach(p => {
          const isAct = p === btn;
          p.classList.toggle('active', isAct);
          p.setAttribute('aria-selected', String(isAct));
        });

        renderSswGrid();
      });
    });
  }

  function updateSearchClearVisibility() {
    if (!searchClearBtn) return;
    searchClearBtn.classList.toggle('hidden', searchQuery.length === 0);
  }

  function resetSearchAndFilter() {
    searchQuery = '';
    if (searchInput) searchInput.value = '';
    updateSearchClearVisibility();

    if (currentFilter !== 'all' && filterPills) {
      currentFilter = 'all';
      filterPills.querySelectorAll('.filter-pill').forEach(p => {
        const isAll = p.dataset.filter === 'all';
        p.classList.toggle('active', isAll);
        p.setAttribute('aria-selected', String(isAll));
      });
    }

    renderSswGrid();
    searchInput?.focus();
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      updateSearchClearVisibility();
      renderSswGrid();
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && searchQuery) {
        searchQuery = '';
        searchInput.value = '';
        updateSearchClearVisibility();
        renderSswGrid();
      }
    });
  }

  if (searchClearBtn) {
    searchClearBtn.addEventListener('click', () => {
      searchQuery = '';
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      updateSearchClearVisibility();
      renderSswGrid();
    });
  }

  if (resetSearchBtn) {
    resetSearchBtn.addEventListener('click', resetSearchAndFilter);
  }

  // === 9. RENDER 13 KARTU BIDANG SSW ===
  function matchesSearch(item, q) {
    if (!q) return true;
    const haystack = `${item.arti} ${item.folder} ${item.jp} ${item.furi} ${item.romaji} ${item.alias}`.toLowerCase();
    return haystack.includes(q);
  }

  function renderSswGrid() {
    if (!sswGrid) return;

    const list = SSW_CATEGORIES.filter(item => {
      const passTab = currentFilter === 'active' ? isCategoryActive(item.folder) : true;
      return passTab && matchesSearch(item, searchQuery);
    });

    if (list.length === 0) {
      sswGrid.innerHTML = '';
      sswGrid.classList.add('hidden');
      emptyState?.classList.remove('hidden');
      return;
    }

    sswGrid.classList.remove('hidden');
    emptyState?.classList.add('hidden');

    const frag = document.createDocumentFragment();

    list.forEach((item) => {
      const isActive = isCategoryActive(item.folder);
      const hasSubMenu = Array.isArray(item.subMenu) && item.subMenu.length > 0;
      const iconSvg = SSW_ICONS[item.folder] || SSW_ICONS['Kaigo'];

      const card = document.createElement('a');
      card.href = isActive && !hasSubMenu ? encodeURI(item.link) : '#';
      card.className = isActive ? 'ssw-card' : 'ssw-card is-locked';
      if (!isActive) card.setAttribute('aria-disabled', 'true');

      card.innerHTML = `
        <div class="ssw-card-top">
          <span class="ssw-icon" aria-hidden="true">${iconSvg}</span>
          ${isActive
            ? `<span class="ssw-status is-active">Tersedia</span>`
            : `<span class="ssw-status">${LOCK_ICON_SVG}<span>Segera</span></span>`
          }
        </div>

        <div class="ssw-card-body">
          <span class="ssw-jp" lang="ja">
            <ruby>${item.jp}<rt>${item.furi}</rt></ruby>
          </span>
          <span class="ssw-title">${item.arti}</span>
        </div>

        <div class="ssw-cta">
          <span>${isActive ? (hasSubMenu ? 'Pilih' : 'Mulai') : 'Segera'}</span>
          <span class="ssw-cta-icon" aria-hidden="true">${isActive ? ARROW_ICON_SVG : LOCK_ICON_SVG}</span>
        </div>
      `;

      if (isActive) {
        const clearPressed = () => card.classList.remove('is-pressed');
        card.addEventListener('touchstart', () => card.classList.add('is-pressed'), { passive: true });
        card.addEventListener('touchend', clearPressed, { passive: true });
        card.addEventListener('touchcancel', clearPressed, { passive: true });

        if (hasSubMenu) {
          card.addEventListener('click', (e) => {
            e.preventDefault();
            openSubChoiceModal(item);
          });
        }
      } else {
        card.addEventListener('click', (e) => {
          e.preventDefault();
          triggerLockedFeedback(card);
        });
      }

      frag.appendChild(card);
    });

    sswGrid.innerHTML = '';
    sswGrid.appendChild(frag);
  }

  renderSswGrid();
});