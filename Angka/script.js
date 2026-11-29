/* =========================================================================
   NAKAMAGAKKOU N5 — TOPIK BILANGAN & SATUAN GRID SELECTOR (20 TOPIK)
   Koneksi Data Time/data/*.json & Time/index.html?topik=... Tetap Utuh
   Ikon SVG Minimalis · Navigasi Instan Tanpa Delay
   ========================================================================= */

document.addEventListener('DOMContentLoaded', () => {
  // === 1. PATH SUMBER JSON & HALAMAN BELAJAR ===
  const DATA_BASE_DIR = 'Time/data';
  const STUDY_PAGE_URL = 'Time/index.html';

  const vocabList = [
    { title: "Angka",       path: "angka",       group: "satuan", jp: "数字",   furi: "すうじ",   romaji: "suuji" },
    { title: "Batang",      path: "batang",      group: "satuan", jp: "〜本",   furi: "ほん",     romaji: "hon pon bon" },
    { title: "Benda",       path: "benda",       group: "satuan", jp: "〜つ",   furi: "ひとつ〜", romaji: "hitotsu futatsu" },
    { title: "Buku",        path: "buku",        group: "satuan", jp: "〜冊",   furi: "さつ",     romaji: "satsu" },
    { title: "Bulan",       path: "bulan",       group: "waktu",  jp: "〜月",   furi: "がつ",     romaji: "gatsu" },
    { title: "Cangkir",     path: "cangkir",     group: "satuan", jp: "〜杯",   furi: "はい",     romaji: "hai pai bai" },
    { title: "Durasi",      path: "durasi",      group: "waktu",  jp: "期間",   furi: "きかん",   romaji: "kikan" },
    { title: "Frekuensi",   path: "frekuensi",   group: "satuan", jp: "〜回",   furi: "かい",     romaji: "kai" },
    { title: "Hari",        path: "hari",        group: "waktu",  jp: "曜日",   furi: "ようび",   romaji: "youbi" },
    { title: "Hewan Besar", path: "hewan-besar", group: "satuan", jp: "〜頭",   furi: "とう",     romaji: "tou" },
    { title: "Hewan Kecil", path: "hewan-kecil", group: "satuan", jp: "〜匹",   furi: "ひき",     romaji: "hiki piki biki" },
    { title: "Jam",         path: "jam",         group: "waktu",  jp: "〜時",   furi: "じ",       romaji: "ji" },
    { title: "Lembar",      path: "lembar",      group: "satuan", jp: "〜枚",   furi: "まい",     romaji: "mai" },
    { title: "Manusia",     path: "manusia",     group: "satuan", jp: "〜人",   furi: "にん",     romaji: "nin hitori futari" },
    { title: "Menit",       path: "menit",       group: "waktu",  jp: "〜分",   furi: "ふん",     romaji: "fun pun" },
    { title: "Tanggal",     path: "tanggal",     group: "waktu",  jp: "〜日",   furi: "にち",     romaji: "nichi ka" },
    { title: "Umur",        path: "umur",        group: "satuan", jp: "〜歳",   furi: "さい",     romaji: "sai" },
    { title: "Unit",        path: "unit",        group: "satuan", jp: "〜台",   furi: "だい",     romaji: "dai" },
    { title: "Urutan",      path: "urutan",      group: "satuan", jp: "〜番",   furi: "ばん",     romaji: "ban" },
    { title: "Waktu",       path: "waktu",       group: "waktu",  jp: "時間",   furi: "じかん",   romaji: "jikan" }
  ];

  // Ikon SVG Garis Minimalis (Bukan Emoji)
  const SVG_ATTR = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"';

  const TOPIC_ICONS = {
    angka: `<svg ${SVG_ATTR}><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg>`,
    batang: `<svg ${SVG_ATTR}><path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>`,
    benda: `<svg ${SVG_ATTR}><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
    buku: `<svg ${SVG_ATTR}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    bulan: `<svg ${SVG_ATTR}><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    cangkir: `<svg ${SVG_ATTR}><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>`,
    durasi: `<svg ${SVG_ATTR}><path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.17a2 2 0 0 0-.59-1.41L12 12l-4.41 4.42A2 2 0 0 0 7 17.83V22"/><path d="M7 2v4.17a2 2 0 0 0 .59 1.41L12 12l4.41-4.42A2 2 0 0 0 17 6.17V2"/></svg>`,
    frekuensi: `<svg ${SVG_ATTR}><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
    hari: `<svg ${SVG_ATTR}><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
    'hewan-besar': `<svg ${SVG_ATTR}><circle cx="11" cy="5.5" r="2"/><circle cx="18" cy="8.5" r="2"/><circle cx="5.5" cy="9.5" r="2"/><path d="M8.5 14.5c-1.8 1.2-2.5 3.6-1 5 1.1 1 2.8.5 4.5.5s3.4.5 4.5-.5c1.5-1.4.8-3.8-1-5-1.4-.9-2.2-2.2-3.5-2.2s-2.1 1.3-3.5 2.2z"/></svg>`,
    'hewan-kecil': `<svg ${SVG_ATTR}><path d="M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5Z"/><path d="M8 14v.5"/><path d="M16 14v.5"/><path d="M11.25 16.25h1.5L12 17l-.75-.75Z"/></svg>`,
    jam: `<svg ${SVG_ATTR}><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`,
    lembar: `<svg ${SVG_ATTR}><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/></svg>`,
    manusia: `<svg ${SVG_ATTR}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    menit: `<svg ${SVG_ATTR}><line x1="10" y1="2" x2="14" y2="2"/><line x1="12" y1="14" x2="15" y2="11"/><circle cx="12" cy="14" r="8"/></svg>`,
    tanggal: `<svg ${SVG_ATTR}><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><rect x="8" y="14" width="3" height="3" rx="0.5"/></svg>`,
    umur: `<svg ${SVG_ATTR}><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M12 11V7"/><path d="M12 4.5c.8-.9.8-2 0-2.5-.8.5-.8 1.6 0 2.5z"/></svg>`,
    unit: `<svg ${SVG_ATTR}><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
    urutan: `<svg ${SVG_ATTR}><line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/></svg>`,
    waktu: `<svg ${SVG_ATTR}><circle cx="12" cy="12" r="7"/><polyline points="12 9 12 12 13.5 13.5"/><path d="M16.51 17.35l-.35 3.83a2 2 0 0 1-2 1.82H9.83a2 2 0 0 1-2-1.82l-.35-3.83m.01-10.7l.35-3.83A2 2 0 0 1 9.83 1h4.35a2 2 0 0 1 2 1.82l.35 3.83"/></svg>`
  };

  const ARROW_ICON_SVG = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 5l7 7-7 7"/>
    </svg>
  `;

  let currentFilter = 'all';
  let searchQuery = '';

  // Cache jumlah kosakata agar tidak fetch berulang saat search/filter
  const countCache = {};

  // Elemen DOM
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const topicGrid = document.getElementById('topicGrid');
  const emptyState = document.getElementById('emptyState');
  const fixedTopbar = document.getElementById('fixedTopbar');
  const filterPills = document.getElementById('filterPills');
  const countAllEl = document.getElementById('countAll');
  const countWaktuEl = document.getElementById('countWaktu');
  const countSatuanEl = document.getElementById('countSatuan');
  const searchInput = document.getElementById('topicSearchInput');
  const searchClearBtn = document.getElementById('searchClearBtn');
  const resetSearchBtn = document.getElementById('resetSearchBtn');

  // === 2. SISTEM TEMA SINKRON (nakama_theme & themeN5) ===
  const savedTheme = localStorage.getItem('nakama_theme') || localStorage.getItem('themeN5');

  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    htmlEl.setAttribute('data-theme', 'dark');
  } else {
    htmlEl.setAttribute('data-theme', 'light');
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const targetTheme = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      htmlEl.setAttribute('data-theme', targetTheme);
      localStorage.setItem('nakama_theme', targetTheme);
      localStorage.setItem('themeN5', targetTheme);
    });
  }

  // === 3. NAVBAR SHRINK ON SCROLL (NATIVE, PASSIVE + RAF) ===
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

  // === 4. FETCH JUMLAH KOSAKATA DARI Time/data/*.json ===
  function loadTopicCount(item) {
    if (countCache[item.path]) return;
    const jsonPath = `${DATA_BASE_DIR}/${item.path}.json`;

    fetch(jsonPath)
      .then(res => (res.ok ? res.json() : []))
      .then(data => {
        const list = Array.isArray(data)
          ? data
          : (Object.values(data || {}).find(Array.isArray) || []);
        const label = list.length ? `${list.length} Kata` : 'Siap';
        countCache[item.path] = label;
        const countEl = document.getElementById(`count-${item.path}`);
        if (countEl) countEl.textContent = label;
      })
      .catch(() => {
        countCache[item.path] = 'Siap';
        const countEl = document.getElementById(`count-${item.path}`);
        if (countEl) countEl.textContent = 'Siap';
      });
  }

  // === 5. FILTER TAB & PENCARIAN ===
  const waktuCount = vocabList.filter(i => i.group === 'waktu').length;
  const satuanCount = vocabList.filter(i => i.group === 'satuan').length;
  if (countAllEl) countAllEl.textContent = vocabList.length;
  if (countWaktuEl) countWaktuEl.textContent = waktuCount;
  if (countSatuanEl) countSatuanEl.textContent = satuanCount;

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

        renderTopicGrid();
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

    renderTopicGrid();
    searchInput?.focus();
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      updateSearchClearVisibility();
      renderTopicGrid();
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && searchQuery) {
        searchQuery = '';
        searchInput.value = '';
        updateSearchClearVisibility();
        renderTopicGrid();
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
      renderTopicGrid();
    });
  }

  if (resetSearchBtn) {
    resetSearchBtn.addEventListener('click', resetSearchAndFilter);
  }

  // === 6. RENDER 20 KARTU TOPIK (MODERN PUTIH + IKON SVG + TOMBOL MULAI) ===
  function matchesSearch(item, q) {
    if (!q) return true;
    const haystack = `${item.title} ${item.path} ${item.jp} ${item.furi} ${item.romaji} ${item.group}`.toLowerCase();
    return haystack.includes(q);
  }

  function renderTopicGrid() {
    if (!topicGrid) return;

    const list = vocabList.filter(item => {
      const passTab = currentFilter === 'all' ? true : item.group === currentFilter;
      return passTab && matchesSearch(item, searchQuery);
    });

    if (list.length === 0) {
      topicGrid.innerHTML = '';
      topicGrid.classList.add('hidden');
      emptyState?.classList.remove('hidden');
      return;
    }

    topicGrid.classList.remove('hidden');
    emptyState?.classList.add('hidden');

    const frag = document.createDocumentFragment();

    list.forEach((item) => {
      const jsonPath = `${DATA_BASE_DIR}/${item.path}.json`;
      const targetUrl = `${STUDY_PAGE_URL}?topik=${encodeURIComponent(item.path)}`;
      const countText = countCache[item.path] || '... Kata';
      const iconSvg = TOPIC_ICONS[item.path] || TOPIC_ICONS.angka;

      const card = document.createElement('a');
      card.href = targetUrl;
      card.className = 'topic-card';
      card.dataset.json = jsonPath;

      card.innerHTML = `
        <div class="topic-card-top">
          <span class="topic-icon" aria-hidden="true">${iconSvg}</span>
          <span class="topic-count" id="count-${item.path}">${countText}</span>
        </div>

        <div class="topic-card-body">
          <span class="topic-jp" lang="ja">${item.jp}</span>
          <span class="topic-title">${item.title}</span>
        </div>

        <div class="topic-cta">
          <span>Mulai</span>
          <span class="topic-cta-icon" aria-hidden="true">${ARROW_ICON_SVG}</span>
        </div>
      `;

      // Feedback tekan instan di layar sentuh tanpa menghambat navigasi
      const clearPressed = () => card.classList.remove('is-pressed');
      card.addEventListener('touchstart', () => card.classList.add('is-pressed'), { passive: true });
      card.addEventListener('touchend', clearPressed, { passive: true });
      card.addEventListener('touchcancel', clearPressed, { passive: true });

      frag.appendChild(card);
      loadTopicCount(item);
    });

    topicGrid.innerHTML = '';
    topicGrid.appendChild(frag);
  }

  // Render awal langsung tanpa delay
  renderTopicGrid();
});