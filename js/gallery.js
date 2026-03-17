/* ============================================================
   GALLERY.JS — gallery.html scripts
   Image upload, category filtering, masonry grid, lightbox
   All data stored in localStorage (swap for Firebase later)
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ── Constants ─────────────────────────────────────────────
  const STORE_KEY = 'workshop_gallery_v1';

  // ── State ─────────────────────────────────────────────────
  let items         = loadItems();
  let currentFilter = 'all';
  let lightboxIndex = 0;
  let selectedFiles = [];
  let adminUnlocked = Boolean(window.workshopAuth && window.workshopAuth.isAdmin());

  // ── Storage helpers ───────────────────────────────────────
  function loadItems() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveItems(data) {
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
  }

  // ── Category label map ────────────────────────────────────
  const CAT_LABELS = {
    sketch:    'Sketch',
    diagram:   'Diagram',
    blueprint: 'Blueprint',
    build:     'Build Photo',
    concept:   'Concept Art',
    other:     'Other'
  };
  function catLabel(cat) { return CAT_LABELS[cat] || cat; }

  // ── Toggle Upload Zone ────────────────────────────────────
  const toggleBtn  = document.getElementById('toggleUpload');
  const uploadZone = document.getElementById('uploadZone');
  const submitBtn  = document.getElementById('submitUpload');

  function updateAdminUI() {
    toggleBtn.classList.toggle('admin-disabled', !adminUnlocked);
    submitBtn.classList.toggle('admin-disabled', !adminUnlocked);
    submitBtn.disabled = !adminUnlocked;

    toggleBtn.innerHTML = adminUnlocked
      ? '<span>⊕</span><span>Upload Work</span>'
      : '<span>🔒</span><span>Admin Sign In Required</span>';

    if (!adminUnlocked) {
      uploadZone.classList.remove('open');
    }
  }

  if (window.workshopAuth) {
    window.workshopAuth.onChange(({ isAdmin }) => {
      adminUnlocked = isAdmin;
      updateAdminUI();
      renderGallery();
    });
  }

  toggleBtn.addEventListener('click', () => {
    if (!window.workshopAuth || !window.workshopAuth.requireAdmin('Sign in as ryan.alcorn01@gmail.com to upload gallery work.')) {
      return;
    }

    uploadZone.classList.toggle('open');
    if (uploadZone.classList.contains('open')) {
      uploadZone.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  // ── Drag & Drop ───────────────────────────────────────────
  uploadZone.addEventListener('dragover', e => {
    if (!adminUnlocked) return;
    e.preventDefault();
    uploadZone.classList.add('drag-over');
  });
  uploadZone.addEventListener('dragleave', () => {
    uploadZone.classList.remove('drag-over');
  });
  uploadZone.addEventListener('drop', e => {
    if (!adminUnlocked) return;
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    if (files.length) handleFilePreview(files);
  });

  // ── File Input ────────────────────────────────────────────
  const fileInput = document.getElementById('fileInput');
  fileInput.addEventListener('change', e => {
    if (!adminUnlocked) {
      fileInput.value = '';
      return;
    }

    selectedFiles = Array.from(e.target.files);
    handleFilePreview(selectedFiles);
  });

  function handleFilePreview(files) {
    selectedFiles = files;
    const strip = document.getElementById('previewStrip');
    strip.innerHTML = '';
    files.forEach(f => {
      const reader = new FileReader();
      reader.onload = e => {
        const img    = document.createElement('img');
        img.src      = e.target.result;
        img.className = 'preview-thumb';
        strip.appendChild(img);
      };
      reader.readAsDataURL(f);
    });
  }

  // ── Submit Upload ─────────────────────────────────────────
  submitBtn.addEventListener('click', () => {
    if (!window.workshopAuth || !window.workshopAuth.requireAdmin('Sign in as ryan.alcorn01@gmail.com to upload gallery work.')) {
      return;
    }

    const title    = document.getElementById('uploadTitle').value.trim() || 'Untitled Work';
    const category = document.getElementById('uploadCategory').value;
    const desc     = document.getElementById('uploadDesc').value.trim();

    if (!selectedFiles.length) {
      alert('Please select at least one image to upload.');
      return;
    }

    let pending = selectedFiles.length;

    selectedFiles.forEach((file, i) => {
      const reader = new FileReader();
      reader.onload = e => {
        const item = {
          id:       Date.now() + i,
          title:    selectedFiles.length > 1 ? `${title} (${i + 1})` : title,
          category,
          desc,
          src:      e.target.result,
          date:     new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        };
        items.unshift(item);
        pending--;
        if (pending === 0) {
          saveItems(items);
          resetUploadForm();
          renderGallery();
        }
      };
      reader.readAsDataURL(file);
    });
  });

  function resetUploadForm() {
    document.getElementById('uploadTitle').value   = '';
    document.getElementById('uploadDesc').value    = '';
    document.getElementById('previewStrip').innerHTML = '';
    document.getElementById('fileInput').value     = '';
    selectedFiles = [];
    uploadZone.classList.remove('open');
  }

  // ── Filter Tabs ───────────────────────────────────────────
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentFilter = tab.dataset.filter;
      renderGallery();
    });
  });

  // ── Render Gallery ────────────────────────────────────────
  function getFiltered() {
    return currentFilter === 'all'
      ? items
      : items.filter(item => item.category === currentFilter);
  }

  function renderGallery() {
    const grid     = document.getElementById('galleryGrid');
    const empty    = document.getElementById('emptyState');
    const filtered = getFiltered();

    if (!filtered.length) {
      grid.innerHTML = '';
      empty.classList.add('show');
      return;
    }
    empty.classList.remove('show');

    grid.innerHTML = filtered.map((item, idx) => `
      <div class="gallery-item" data-id="${item.id}" data-idx="${idx}" style="animation-delay:${idx * 0.05}s">
        <img src="${item.src}" alt="${escapeAttr(item.title)}" loading="lazy">
        <span class="item-badge">${catLabel(item.category)}</span>
        <div class="gallery-item-overlay">
          <p class="item-cat">${catLabel(item.category)} · ${item.date}</p>
          <h4 class="item-title">${escapeHtml(item.title)}</h4>
          ${item.desc ? `<p class="item-desc">${escapeHtml(item.desc)}</p>` : ''}
          <div class="item-actions">
            <button class="item-action view-btn" data-idx="${idx}">🔍 View</button>
            ${adminUnlocked ? `<button class="item-action delete delete-btn" data-id="${item.id}">🗑 Remove</button>` : ''}
          </div>
        </div>
      </div>
    `).join('');

    // Bind grid events
    grid.querySelectorAll('.gallery-item').forEach(el => {
      el.addEventListener('click', () => openLightbox(parseInt(el.dataset.idx)));
    });
    grid.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        openLightbox(parseInt(btn.dataset.idx));
      });
    });
    grid.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        deleteItem(parseInt(btn.dataset.id));
      });
    });
  }

  function deleteItem(id) {
    if (!window.workshopAuth || !window.workshopAuth.requireAdmin('Sign in as ryan.alcorn01@gmail.com to remove gallery items.')) {
      return;
    }

    if (!confirm('Remove this piece from the gallery?')) return;
    items = items.filter(i => i.id !== id);
    saveItems(items);
    renderGallery();
  }

  // ── Lightbox ──────────────────────────────────────────────
  const lightbox   = document.getElementById('lightbox');
  const lbImg      = document.getElementById('lightboxImg');
  const lbCat      = document.getElementById('lightboxCat');
  const lbTitle    = document.getElementById('lightboxTitle');
  const lbDesc     = document.getElementById('lightboxDesc');

  function openLightbox(idx) {
    const filtered = getFiltered();
    lightboxIndex  = idx;
    const item     = filtered[idx];
    if (!item) return;
    lbImg.src      = item.src;
    lbCat.textContent   = `${catLabel(item.category)} · ${item.date}`;
    lbTitle.textContent = item.title;
    lbDesc.textContent  = item.desc || '';
    lightbox.classList.add('open');
  }

  function moveLightbox(dir) {
    const filtered = getFiltered();
    lightboxIndex  = (lightboxIndex + dir + filtered.length) % filtered.length;
    openLightbox(lightboxIndex);
  }

  document.getElementById('lightboxClose').addEventListener('click', () => lightbox.classList.remove('open'));
  document.getElementById('lightboxPrev').addEventListener('click', () => moveLightbox(-1));
  document.getElementById('lightboxNext').addEventListener('click', () => moveLightbox(1));
  lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.classList.remove('open'); });

  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')      lightbox.classList.remove('open');
    if (e.key === 'ArrowLeft')   moveLightbox(-1);
    if (e.key === 'ArrowRight')  moveLightbox(1);
  });

  // ── Utils ─────────────────────────────────────────────────
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  function escapeAttr(str) { return escapeHtml(str); }

  // ── Init ──────────────────────────────────────────────────
  updateAdminUI();
  renderGallery();

});
