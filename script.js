/* ==========================================================================
   SLIDECRAFT — SCRIPT ENGINE (REDESIGN)
   ========================================================================= */

document.addEventListener('DOMContentLoaded', () => {

  lucide.createIcons();

  /* ------------------------------------------------------------------
     FONT CATALOGUE
  ------------------------------------------------------------------ */
  const FONTS = [
    { name: 'Inter',            label: 'Inter' },
    { name: 'Montserrat',       label: 'Montserrat' },
    { name: 'Poppins',          label: 'Poppins' },
    { name: 'Raleway',          label: 'Raleway' },
    { name: 'Roboto',           label: 'Roboto' },
    { name: 'Open Sans',        label: 'Open Sans' },
    { name: 'Nunito',           label: 'Nunito' },
    { name: 'Lora',             label: 'Lora' },
    { name: 'Playfair Display', label: 'Playfair Display' },
    { name: 'Space Mono',       label: 'Space Mono' },
    { name: 'Georgia',          label: 'Georgia' },
    { name: 'Times New Roman',  label: 'Times New Roman' },
    { name: 'Arial',            label: 'Arial' },
    { name: 'Verdana',          label: 'Verdana' },
    { name: 'Trebuchet MS',     label: 'Trebuchet MS' },
    { name: 'Courier New',      label: 'Courier New' },
    { name: 'Garamond',         label: 'Garamond' },
    { name: 'Palatino',         label: 'Palatino' },
  ];

  const SIZE_PRESETS = {
    title:    [{ label: 'S', val: 1.8 }, { label: 'M', val: 2.4 }, { label: 'L', val: 3.0 }, { label: 'XL', val: 3.8 }],
    subtitle: [{ label: 'S', val: 1.0 }, { label: 'M', val: 1.3 }, { label: 'L', val: 1.6 }, { label: 'XL', val: 2.0 }],
    body:     [{ label: 'S', val: 0.75 }, { label: 'M', val: 0.9 }, { label: 'L', val: 1.1 }, { label: 'XL', val: 1.4 }],
  };

  /* ------------------------------------------------------------------
     DEFAULT SLIDES
  ------------------------------------------------------------------ */
  const defaultSlides = [
    {
      id: 1,
      elements: [
        { id: 101, kind: 'title',    text: 'SlideCraft',                       font: 'Montserrat',      color: '#1e1b4b', size: 2.4,  x: 10, y: 15, width: 80 },
        { id: 102, kind: 'subtitle', text: 'Modern Presentation Builder',       font: 'Inter',           color: '#4338ca', size: 1.3,  x: 10, y: 48, width: 80 },
        { id: 103, kind: 'body',     text: 'Create slides with drag-and-drop, rich themes, custom fonts and PDF export.', font: 'Inter', color: '#374151', size: 0.9,  x: 10, y: 65, width: 80 },
      ],
      images: [],
    },
    {
      id: 2,
      elements: [
        { id: 201, kind: 'title',    text: 'Features',                          font: 'Montserrat',      color: '#1e1b4b', size: 2.4,  x: 10, y: 10, width: 80 },
        { id: 202, kind: 'body',     text: '• Drag text & images anywhere\n• 10 beautiful themes\n• 14 background presets\n• 18 font choices\n• Save as PDF', font: 'Inter', color: '#374151', size: 0.95, x: 10, y: 35, width: 78 },
      ],
      images: [],
    },
  ];

  /* ------------------------------------------------------------------
     STATE
  ------------------------------------------------------------------ */
  let slides = [];
  let activeSlideIndex = 0;
  let activeTheme = 'theme-cloud-dream';
  let activeBackground = '';    // empty = use theme gradient
  let nextId = 9000;

  function uid() { return ++nextId; }

  /* ------------------------------------------------------------------
     DOM REFS
  ------------------------------------------------------------------ */
  const cardsContainer      = document.getElementById('editor-cards-container');
  const btnAddSlide         = document.getElementById('btn-add-slide');
  const btnPrevSlide        = document.getElementById('btn-prev-slide');
  const btnNextSlide        = document.getElementById('btn-next-slide');
  const slideIndexIndicator = document.getElementById('slide-index-indicator');
  const deckProgressBar     = document.getElementById('deck-progress-bar');
  const slideCard           = document.getElementById('presentation-slide-card');
  const btnPresent          = document.getElementById('btn-present');
  const btnSavePdf          = document.getElementById('btn-save-pdf');

  const themeModal          = document.getElementById('theme-modal');
  const bgModal             = document.getElementById('bg-modal');
  const btnOpenTheme        = document.getElementById('btn-open-theme');
  const btnOpenBg           = document.getElementById('btn-open-bg');
  const closeThemeModal     = document.getElementById('close-theme-modal');
  const closeBgModal        = document.getElementById('close-bg-modal');
  const bgFileInput         = document.getElementById('bg-file-input');
  const btnClearBg          = document.getElementById('btn-clear-bg');

  /* ------------------------------------------------------------------
     LOCAL STORAGE
  ------------------------------------------------------------------ */
  function saveState() {
    localStorage.setItem('sc2_slides', JSON.stringify(slides));
    localStorage.setItem('sc2_theme', activeTheme);
    localStorage.setItem('sc2_bg', activeBackground);
  }

  function loadState() {
    const s = localStorage.getItem('sc2_slides');
    const t = localStorage.getItem('sc2_theme');
    const b = localStorage.getItem('sc2_bg');
    slides = s ? JSON.parse(s) : JSON.parse(JSON.stringify(defaultSlides));
    if (t) activeTheme = t;
    if (b !== null) activeBackground = b;
  }

  /* ------------------------------------------------------------------
     SLIDE RENDERER (live preview)
  ------------------------------------------------------------------ */
  function applyBackground() {
    slideCard.style.background = '';
    slideCard.className = 'slide-card';

    if (activeBackground) {
      if (activeBackground.startsWith('bg-')) {
        // Built-in SVG base64 CSS classes
        slideCard.classList.add(activeBackground);
      } else if (activeBackground.startsWith('data:') || activeBackground.startsWith('http') || activeBackground.includes('gradient')) {
        slideCard.style.background = `url('${activeBackground}') center/cover no-repeat`;
      } else {
        slideCard.style.background = activeBackground;
      }
    } else {
      slideCard.classList.add(activeTheme);
    }
  }

  function renderSlide() {
    if (!slides[activeSlideIndex]) return;
    const slide = slides[activeSlideIndex];

    applyBackground();

    // Clear old elements
    slideCard.innerHTML = '';

    // Render text elements
    slide.elements.forEach(el => {
      const dom = buildDraggableText(el, activeSlideIndex);
      slideCard.appendChild(dom);
    });

    // Render images
    slide.images.forEach(img => {
      const dom = buildDraggableImage(img, activeSlideIndex);
      slideCard.appendChild(dom);
    });
  }

  /* ------------------------------------------------------------------
     BUILD DRAGGABLE TEXT ELEMENT
  ------------------------------------------------------------------ */
  function buildDraggableText(el, slideIdx) {
    const wrap = document.createElement('div');
    wrap.className = 'slide-draggable';
    wrap.dataset.elId = el.id;
    wrap.style.left   = el.x + '%';
    wrap.style.top    = el.y + '%';
    wrap.style.width  = (el.width || 80) + '%';

    const tag = el.kind === 'title' ? 'h1' : el.kind === 'subtitle' ? 'h2' : 'p';
    const textEl = document.createElement(tag);
    textEl.innerText = el.text || '';
    textEl.style.fontFamily = `"${el.font}", sans-serif`;
    textEl.style.color      = el.color || '#111';
    textEl.style.fontSize   = `${el.size || 1}rem`;
    textEl.style.lineHeight = el.kind === 'title' ? '1.2' : '1.5';
    textEl.style.fontWeight = el.kind === 'title' ? '800' : el.kind === 'subtitle' ? '600' : '400';
    textEl.style.whiteSpace = 'pre-wrap';
    textEl.style.margin     = '0';
    textEl.style.padding    = '0';
    textEl.style.pointerEvents = 'none';

    wrap.appendChild(textEl);
    makeDraggable(wrap, slideIdx, el.id, false);
    return wrap;
  }

  /* ------------------------------------------------------------------
     BUILD DRAGGABLE IMAGE ELEMENT
  ------------------------------------------------------------------ */
  function buildDraggableImage(img, slideIdx) {
    const wrap = document.createElement('div');
    wrap.className = 'slide-draggable';
    wrap.dataset.imgId = img.id;
    wrap.style.left   = img.x + '%';
    wrap.style.top    = img.y + '%';
    wrap.style.width  = (img.width || 40) + '%';

    const imgEl = document.createElement('img');
    imgEl.src   = img.src || '';
    imgEl.style.width         = '100%';
    imgEl.style.height        = 'auto';
    imgEl.style.maxHeight     = (img.height || 200) + 'px';
    imgEl.style.objectFit     = 'contain';
    imgEl.style.display       = 'block';
    imgEl.style.borderRadius  = '6px';
    imgEl.style.pointerEvents = 'none';

    wrap.appendChild(imgEl);
    makeDraggable(wrap, slideIdx, img.id, true);
    return wrap;
  }

  /* ------------------------------------------------------------------
     DRAG-TO-REPOSITION ON SLIDE
  ------------------------------------------------------------------ */
  function makeDraggable(wrap, slideIdx, elId, isImage) {
    let startX, startY, startLeft, startTop;

    wrap.addEventListener('mousedown', onStart);

    function onStart(e) {
      if (e.button !== 0) return;
      e.preventDefault();

      // Deselect all
      slideCard.querySelectorAll('.selected-el').forEach(el => el.classList.remove('selected-el'));
      wrap.classList.add('selected-el');

      const rect = slideCard.getBoundingClientRect();
      startX    = e.clientX;
      startY    = e.clientY;
      startLeft = (parseFloat(wrap.style.left) / 100) * rect.width;
      startTop  = (parseFloat(wrap.style.top)  / 100) * rect.height;

      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup',   onEnd);
    }

    function onMove(e) {
      const rect  = slideCard.getBoundingClientRect();
      const dx    = e.clientX - startX;
      const dy    = e.clientY - startY;
      const newL  = Math.max(0, Math.min(startLeft + dx, rect.width  - 10));
      const newT  = Math.max(0, Math.min(startTop  + dy, rect.height - 10));
      const pctX  = (newL / rect.width)  * 100;
      const pctY  = (newT / rect.height) * 100;
      wrap.style.left = pctX + '%';
      wrap.style.top  = pctY + '%';
    }

    function onEnd() {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup',   onEnd);

      // Persist position to state
      const pctX = parseFloat(wrap.style.left);
      const pctY = parseFloat(wrap.style.top);
      const slide = slides[slideIdx];

      if (isImage) {
        const img = slide.images.find(i => i.id === elId);
        if (img) { img.x = pctX; img.y = pctY; }
      } else {
        const el = slide.elements.find(e => e.id === elId);
        if (el) { el.x = pctX; el.y = pctY; }
      }
      saveState();
    }
  }

  function autoResizeTextarea(ta) {
    ta.style.height = 'auto';
    ta.style.height = ta.scrollHeight + 'px';
  }

  /* ------------------------------------------------------------------
     EDITOR CARDS RENDERER
  ------------------------------------------------------------------ */
  function renderEditorCards() {
    cardsContainer.innerHTML = '';

    slides.forEach((slide, idx) => {
      const card = document.createElement('div');
      card.className = `editor-card ${idx === activeSlideIndex ? 'active-focus' : ''}`;
      card.dataset.index = idx;

      card.innerHTML = `
        <div class="card-header">
          <span class="card-badge">Slide ${idx + 1}</span>
          <button class="btn-card-delete" data-index="${idx}" title="Delete slide">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
        <div class="slide-text-boxes">
          ${buildFieldHTML(slide, idx, 'title',    'Title')}
          ${buildFieldHTML(slide, idx, 'subtitle', 'Subtitle')}
          ${buildFieldHTML(slide, idx, 'body',     'Body')}
        </div>
        <div class="image-upload-section">
          <span class="section-label">Add Image</span>
          <div class="image-controls-row">
            <input type="text" class="image-url-input" placeholder="Paste image URL…" data-slide="${idx}">
            <label class="btn-upload-img">
              <i data-lucide="upload"></i> Upload
              <input type="file" class="img-file-input" accept="image/*" style="display:none;" data-slide="${idx}">
            </label>
          </div>
          <div class="img-size-row" style="display:none;" data-img-size-row="${idx}">
            <label>Size</label>
            <input type="range" class="img-size-range" min="60" max="400" step="10" value="200" data-slide="${idx}">
            <span class="img-size-val">200px</span>
          </div>
        </div>
        <div class="slide-editor-actions">
          <button class="btn btn-secondary btn-xs btn-delete-slide-action" data-index="${idx}">
            <i data-lucide="trash"></i> Delete Slide
          </button>
        </div>
      `;

      cardsContainer.appendChild(card);
    });

    lucide.createIcons();
    bindCardEvents();

    // Auto-resize all textareas to show their full content
    cardsContainer.querySelectorAll('.field-textarea').forEach(ta => {
      autoResizeTextarea(ta);
    });
  }

  function buildFieldHTML(slide, slideIdx, kind, label) {
    const el = slide.elements.find(e => e.kind === kind);
    const text  = el ? el.text  : '';
    const color = el ? el.color : '#111827';
    const font  = el ? el.font  : 'Inter';
    const size  = el ? el.size  : (kind === 'title' ? 2.4 : kind === 'subtitle' ? 1.3 : 0.9);

    return `
      <div class="text-field-wrapper" data-kind="${kind}" data-slide="${slideIdx}">
        <div class="text-field-main">
          <span class="text-field-label">${label}</span>
          <textarea class="slide-input field-textarea"
                    data-slide="${slideIdx}"
                    data-kind="${kind}"
                    rows="2"
                    placeholder="${label}…">${text}</textarea>
        </div>
        <div class="field-style-controls">
          <div class="color-circle-wrapper">
            <input type="color" class="color-circle field-color"
                   data-slide="${slideIdx}" data-kind="${kind}"
                   value="${color}" title="Text color">
          </div>
          <div style="position:relative;">
            <button class="btn-font field-font-btn"
                    data-slide="${slideIdx}" data-kind="${kind}"
                    title="Font">Aa</button>
            ${buildFontPopupHTML(slideIdx, kind, font, size)}
          </div>
        </div>
      </div>
    `;
  }

  function buildFontPopupHTML(slideIdx, kind, currentFont, currentSize) {
    const sizes = SIZE_PRESETS[kind] || SIZE_PRESETS.body;

    const fontOptions = FONTS.map(f => `
      <button class="font-option ${f.name === currentFont ? 'selected' : ''}"
              data-slide="${slideIdx}" data-kind="${kind}" data-font="${f.name}"
              style="font-family:'${f.name}',serif;">
        <span class="font-option-preview" style="font-family:'${f.name}',serif;">Aa</span>
        <span class="font-option-name">${f.label}</span>
      </button>
    `).join('');

    const sizeChips = sizes.map(s => `
      <button class="size-chip ${Math.abs(currentSize - s.val) < 0.05 ? 'active' : ''}"
              data-slide="${slideIdx}" data-kind="${kind}" data-size="${s.val}">${s.label}</button>
    `).join('');

    return `
      <div class="font-popup" data-popup="${slideIdx}-${kind}">
        <div class="font-popup-header"><p>Font Family</p></div>
        <div class="font-popup-list">${fontOptions}</div>
        <div class="font-size-row">${sizeChips}</div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------
     BIND CARD EVENTS
  ------------------------------------------------------------------ */
  function bindCardEvents() {

    // Click card → switch active slide
    cardsContainer.querySelectorAll('.editor-card').forEach(card => {
      card.addEventListener('click', e => {
        // Don't switch if clicking an interactive control
        if (e.target.closest('textarea, input, button, select, label')) return;
        const idx = parseInt(card.dataset.index);
        if (idx !== activeSlideIndex) setActiveSlide(idx, false);
      });
    });

    // Delete slide (card header trash)
    cardsContainer.querySelectorAll('.btn-card-delete, .btn-delete-slide-action').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        deleteSlide(parseInt(btn.dataset.index));
      });
    });

    // Textarea changes
    cardsContainer.querySelectorAll('.field-textarea').forEach(ta => {
      ta.addEventListener('input', e => {
        autoResizeTextarea(e.target);
        const slideIdx = parseInt(e.target.dataset.slide);
        const kind     = e.target.dataset.kind;
        ensureElement(slideIdx, kind);
        getElement(slideIdx, kind).text = e.target.value;
        if (slideIdx === activeSlideIndex) renderSlide();
        saveState();
      });

      ta.addEventListener('focus', () => {
        const idx = parseInt(ta.dataset.slide);
        if (idx !== activeSlideIndex) setActiveSlide(idx, false);
      });
    });

    // Color pickers
    cardsContainer.querySelectorAll('.field-color').forEach(inp => {
      inp.addEventListener('input', e => {
        const slideIdx = parseInt(e.target.dataset.slide);
        const kind     = e.target.dataset.kind;
        ensureElement(slideIdx, kind);
        getElement(slideIdx, kind).color = e.target.value;
        if (slideIdx === activeSlideIndex) renderSlide();
        saveState();
      });
    });

    // Font popup toggle
    cardsContainer.querySelectorAll('.field-font-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const slideIdx = parseInt(btn.dataset.slide);
        const kind     = btn.dataset.kind;
        const popup    = btn.parentElement.querySelector('.font-popup');

        // Close all other popups
        cardsContainer.querySelectorAll('.font-popup.open').forEach(p => {
          if (p !== popup) p.classList.remove('open');
        });
        popup.classList.toggle('open');
      });
    });

    // Font selection from popup
    cardsContainer.querySelectorAll('.font-option').forEach(opt => {
      opt.addEventListener('click', e => {
        const slideIdx = parseInt(opt.dataset.slide);
        const kind     = opt.dataset.kind;
        const font     = opt.dataset.font;
        ensureElement(slideIdx, kind);
        getElement(slideIdx, kind).font = font;

        // Update visual selected state
        const popup = opt.closest('.font-popup');
        popup.querySelectorAll('.font-option').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');

        if (slideIdx === activeSlideIndex) renderSlide();
        saveState();
      });
    });

    // Size chips
    cardsContainer.querySelectorAll('.size-chip').forEach(chip => {
      chip.addEventListener('click', e => {
        const slideIdx = parseInt(chip.dataset.slide);
        const kind     = chip.dataset.kind;
        const size     = parseFloat(chip.dataset.size);
        ensureElement(slideIdx, kind);
        getElement(slideIdx, kind).size = size;

        // Update chip active state
        const row = chip.closest('.font-size-row');
        row.querySelectorAll('.size-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');

        if (slideIdx === activeSlideIndex) renderSlide();
        saveState();
      });
    });

    // Image URL input
    cardsContainer.querySelectorAll('.image-url-input').forEach(inp => {
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') addImageToSlide(parseInt(inp.dataset.slide), inp.value.trim());
      });
      inp.addEventListener('blur', e => {
        const url = inp.value.trim();
        if (url) addImageToSlide(parseInt(inp.dataset.slide), url);
      });
    });

    // Image file upload
    cardsContainer.querySelectorAll('.img-file-input').forEach(fi => {
      fi.addEventListener('change', e => {
        const slideIdx = parseInt(fi.dataset.slide);
        const file = fi.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
          addImageToSlide(slideIdx, ev.target.result);
        };
        reader.readAsDataURL(file);
      });
    });
  }

  /* ------------------------------------------------------------------
     ELEMENT HELPERS
  ------------------------------------------------------------------ */
  function getElement(slideIdx, kind) {
    return slides[slideIdx].elements.find(e => e.kind === kind);
  }

  function ensureElement(slideIdx, kind) {
    if (!getElement(slideIdx, kind)) {
      const defaults = {
        title:    { font: 'Montserrat', color: '#1e1b4b', size: 2.4, x: 10, y: 15, width: 80 },
        subtitle: { font: 'Inter',      color: '#4338ca', size: 1.3, x: 10, y: 48, width: 80 },
        body:     { font: 'Inter',      color: '#374151', size: 0.9, x: 10, y: 65, width: 80 },
      };
      slides[slideIdx].elements.push({
        id: uid(),
        kind,
        text: '',
        ...defaults[kind],
      });
    }
  }

  /* ------------------------------------------------------------------
     ADD IMAGE TO SLIDE
  ------------------------------------------------------------------ */
  function addImageToSlide(slideIdx, src) {
    if (!src) return;
    slides[slideIdx].images.push({
      id: uid(),
      src,
      x: 25, y: 20,
      width: 50,
      height: 200,
    });
    if (slideIdx === activeSlideIndex) renderSlide();
    saveState();
  }

  /* ------------------------------------------------------------------
     SLIDE MANAGEMENT
  ------------------------------------------------------------------ */
  function addSlide() {
    const id = uid();
    slides.push({
      id,
      elements: [
        { id: uid(), kind: 'title',    text: `Slide ${slides.length + 1}`, font: 'Montserrat', color: '#1e1b4b', size: 2.4, x: 10, y: 15, width: 80 },
        { id: uid(), kind: 'subtitle', text: 'Subtitle here',               font: 'Inter',      color: '#4338ca', size: 1.3, x: 10, y: 48, width: 80 },
        { id: uid(), kind: 'body',     text: 'Body text here…',             font: 'Inter',      color: '#374151', size: 0.9, x: 10, y: 65, width: 80 },
      ],
      images: [],
    });
    setActiveSlide(slides.length - 1);
    saveState();
  }

  function deleteSlide(index) {
    if (slides.length <= 1) {
      alert('Need at least 1 slide!');
      return;
    }
    slides.splice(index, 1);
    if (activeSlideIndex >= slides.length) activeSlideIndex = slides.length - 1;
    setActiveSlide(activeSlideIndex);
    saveState();
  }

  /* ------------------------------------------------------------------
     NAVIGATION
  ------------------------------------------------------------------ */
  function setActiveSlide(index, scroll = true) {
    activeSlideIndex = Math.max(0, Math.min(index, slides.length - 1));
    renderSlide();
    renderEditorCards();
    updateIndicators();

    if (scroll) {
      const activeCard = cardsContainer.querySelector('.active-focus');
      if (activeCard) activeCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function updateIndicators() {
    const total   = slides.length;
    const current = activeSlideIndex + 1;
    slideIndexIndicator.innerText = `${current} / ${total}`;
    deckProgressBar.style.width  = `${(current / total) * 100}%`;
  }

  btnPrevSlide.addEventListener('click', () => {
    if (activeSlideIndex > 0) setActiveSlide(activeSlideIndex - 1);
  });

  btnNextSlide.addEventListener('click', () => {
    if (activeSlideIndex < slides.length - 1) setActiveSlide(activeSlideIndex + 1);
  });

  btnAddSlide.addEventListener('click', addSlide);

  document.addEventListener('keydown', e => {
    const active = document.activeElement;
    const typing = active && (active.tagName === 'TEXTAREA' || active.tagName === 'INPUT');
    if (typing && !document.fullscreenElement) return;

    if (e.key === 'ArrowRight' || e.key === ' ') {
      e.preventDefault();
      if (activeSlideIndex < slides.length - 1) setActiveSlide(activeSlideIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (activeSlideIndex > 0) setActiveSlide(activeSlideIndex - 1);
    }
  });

  /* ------------------------------------------------------------------
     THEME MODAL
  ------------------------------------------------------------------ */
  btnOpenTheme.addEventListener('click', () => {
    themeModal.classList.add('open');
    // Mark active theme card
    themeModal.querySelectorAll('.theme-card').forEach(tc => {
      tc.classList.toggle('active', tc.dataset.theme === activeTheme);
    });
  });

  closeThemeModal.addEventListener('click', () => themeModal.classList.remove('open'));
  themeModal.addEventListener('click', e => { if (e.target === themeModal) themeModal.classList.remove('open'); });

  themeModal.querySelectorAll('.theme-card').forEach(tc => {
    tc.addEventListener('click', () => {
      activeTheme = tc.dataset.theme;
      themeModal.querySelectorAll('.theme-card').forEach(c => c.classList.remove('active'));
      tc.classList.add('active');
      renderSlide();
      saveState();
    });
  });

  /* ------------------------------------------------------------------
     BACKGROUND MODAL
  ------------------------------------------------------------------ */
  btnOpenBg.addEventListener('click', () => {
    bgModal.classList.add('open');
    // Sync active bg card
    bgModal.querySelectorAll('.bg-card').forEach(bc => {
      bc.classList.toggle('active', bc.dataset.bgClass === activeBackground);
    });
  });

  closeBgModal.addEventListener('click', () => bgModal.classList.remove('open'));
  bgModal.addEventListener('click', e => { if (e.target === bgModal) bgModal.classList.remove('open'); });

  bgModal.querySelectorAll('.bg-card').forEach(bc => {
    bc.addEventListener('click', () => {
      activeBackground = bc.dataset.bgClass;
      bgModal.querySelectorAll('.bg-card').forEach(c => c.classList.remove('active'));
      bc.classList.add('active');
      renderSlide();
      saveState();
      bgModal.classList.remove('open');
    });
  });

  // Background file import from device
  bgFileInput.addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      activeBackground = ev.target.result;
      renderSlide();
      saveState();
      bgModal.classList.remove('open');
    };
    reader.readAsDataURL(file);
  });

  // Reset background
  btnClearBg.addEventListener('click', () => {
    activeBackground = '';
    bgModal.querySelectorAll('.bg-card').forEach(c => c.classList.remove('active'));
    renderSlide();
    saveState();
    bgModal.classList.remove('open');
  });

  /* ------------------------------------------------------------------
     CLOSE FONT POPUPS ON OUTSIDE CLICK
  ------------------------------------------------------------------ */
  document.addEventListener('click', e => {
    if (!e.target.closest('.btn-font') && !e.target.closest('.font-popup')) {
      document.querySelectorAll('.font-popup.open').forEach(p => p.classList.remove('open'));
    }
  });

  /* ------------------------------------------------------------------
     PRESENT (FULLSCREEN)
  ------------------------------------------------------------------ */
  btnPresent.addEventListener('click', () => {
    if (slideCard.requestFullscreen) slideCard.requestFullscreen();
    else if (slideCard.webkitRequestFullscreen) slideCard.webkitRequestFullscreen();
  });

  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) setActiveSlide(activeSlideIndex, false);
  });

  /* ------------------------------------------------------------------
     SAVE AS PDF
  ------------------------------------------------------------------ */
  btnSavePdf.addEventListener('click', () => {
    const orig = btnSavePdf.innerHTML;
    btnSavePdf.disabled = true;
    btnSavePdf.innerHTML = '<i data-lucide="loader" class="animate-spin"></i> Generating…';
    lucide.createIcons();

    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'position:absolute;left:-9999px;top:-9999px;width:1024px;';
    document.body.appendChild(wrapper);

    slides.forEach(slide => {
      const page = document.createElement('div');
      page.style.cssText = `
        width:1024px; height:576px; position:relative; overflow:hidden;
        page-break-after:always; display:block;
      `;

      // Apply background
      if (activeBackground) {
        if (activeBackground.startsWith('bg-')) {
          page.className = activeBackground;
        } else if (activeBackground.startsWith('data:') || activeBackground.startsWith('http')) {
          page.style.background = `url('${activeBackground}') center/cover no-repeat`;
        } else {
          page.style.background = activeBackground;
        }
      } else {
        // Resolve theme background from computed style
        const tempDiv = document.createElement('div');
        tempDiv.className = `slide-card ${activeTheme}`;
        tempDiv.style.cssText = 'position:absolute;left:-9999px;width:1024px;height:576px;';
        document.body.appendChild(tempDiv);
        const computed = window.getComputedStyle(tempDiv).background;
        page.style.background = computed;
        tempDiv.remove();
      }

      // Render text elements
      slide.elements.forEach(el => {
        const div = document.createElement('div');
        div.style.cssText = `
          position:absolute;
          left:${el.x}%; top:${el.y}%;
          width:${el.width || 80}%;
        `;
        const tag = el.kind === 'title' ? 'h1' : el.kind === 'subtitle' ? 'h2' : 'p';
        const textEl = document.createElement(tag);
        textEl.innerText = el.text || '';
        textEl.style.fontFamily = `"${el.font}", sans-serif`;
        textEl.style.color      = el.color || '#111';
        textEl.style.fontSize   = `${el.size || 1}rem`;
        textEl.style.lineHeight = el.kind === 'title' ? '1.2' : '1.5';
        textEl.style.fontWeight = el.kind === 'title' ? '800' : el.kind === 'subtitle' ? '600' : '400';
        textEl.style.whiteSpace = 'pre-wrap';
        textEl.style.margin     = '0';
        div.appendChild(textEl);
        page.appendChild(div);
      });

      // Render images
      slide.images.forEach(img => {
        const div = document.createElement('div');
        div.style.cssText = `
          position:absolute;
          left:${img.x}%; top:${img.y}%;
          width:${img.width || 40}%;
        `;
        const imgEl = document.createElement('img');
        imgEl.src = img.src;
        imgEl.style.cssText = `width:100%;max-height:${img.height || 200}px;object-fit:contain;border-radius:6px;`;
        div.appendChild(imgEl);
        page.appendChild(div);
      });

      wrapper.appendChild(page);
    });

    const opt = {
      margin:      0,
      filename:    `Presentation-${Date.now()}.pdf`,
      image:       { type: 'jpeg', quality: 0.97 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF:       { unit: 'px', format: [1024, 576], orientation: 'landscape' },
    };

    html2pdf().from(wrapper).set(opt).save().then(() => {
      btnSavePdf.disabled = false;
      btnSavePdf.innerHTML = orig;
      lucide.createIcons();
      wrapper.remove();
    }).catch(err => {
      console.error('PDF error:', err);
      btnSavePdf.disabled = false;
      btnSavePdf.innerHTML = orig;
      lucide.createIcons();
      wrapper.remove();
      alert('PDF generation failed. Try again.');
    });
  });

  /* ------------------------------------------------------------------
     BOOT
  ------------------------------------------------------------------ */
  loadState();
  renderEditorCards();
  setActiveSlide(0, false);
  updateIndicators();

});
