/* ============================================================
   BLOG.JS — blog.html scripts
   Post editor, publish/edit/delete, search, tag filter, sidebar
   All data stored in localStorage (swap for Firebase later)
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ── Constants ─────────────────────────────────────────────
  const BLOG_KEY = 'workshop_blog_v1';

  // ── State ─────────────────────────────────────────────────
  let posts         = loadPosts();
  let filterTag     = null;
  let searchQuery   = '';
  let postImageData = [];   // base64 images staged in editor
  let adminUnlocked = Boolean(window.workshopAuth && window.workshopAuth.isAdmin());

  // ── Storage helpers ───────────────────────────────────────
  function loadPosts() {
    try { return JSON.parse(localStorage.getItem(BLOG_KEY)) || []; }
    catch (e) { return []; }
  }
  function savePosts(data) {
    localStorage.setItem(BLOG_KEY, JSON.stringify(data));
  }

  // ── Editor Open / Close ───────────────────────────────────
  const overlay = document.getElementById('editorOverlay');
  const newPostBtn = document.getElementById('newPostBtn');

  function updateAdminUI() {
    newPostBtn.classList.toggle('admin-disabled', !adminUnlocked);
    newPostBtn.innerHTML = adminUnlocked
      ? '<span>✍</span><span>New Entry</span>'
      : '<span>🔒</span><span>Admin Sign In Required</span>';

    if (!adminUnlocked) {
      closeEditor();
    }
  }

  if (window.workshopAuth) {
    window.workshopAuth.onChange(({ isAdmin }) => {
      adminUnlocked = isAdmin;
      updateAdminUI();
      renderPosts();
    });
  }

  function openEditor(post = null) {
    if (!window.workshopAuth || !window.workshopAuth.requireAdmin('Sign in as ryan.alcorn01@gmail.com to manage journal entries.')) {
      return;
    }

    postImageData = post ? [...(post.images || [])] : [];

    document.getElementById('postTitle').value      = post ? post.title   : '';
    document.getElementById('postTag').value        = post ? post.tag     : 'Build Log';
    document.getElementById('postSeries').value     = post ? (post.series || '') : '';
    document.getElementById('postBody').value       = post ? post.body    : '';
    document.getElementById('editingId').value      = post ? post.id      : '';
    document.getElementById('editorHeading').textContent = post ? 'Edit Entry' : 'New Journal Entry';

    renderEditorImages();
    overlay.classList.add('open');
    document.getElementById('postTitle').focus();
  }

  function closeEditor() {
    overlay.classList.remove('open');
    postImageData = [];
    document.getElementById('postImagePreviews').innerHTML = '';
    document.getElementById('postImages').value = '';
  }

  newPostBtn.addEventListener('click', () => openEditor());
  document.getElementById('editorClose').addEventListener('click', closeEditor);
  document.getElementById('cancelEditor').addEventListener('click', closeEditor);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeEditor(); });

  // ── Formatting Toolbar ────────────────────────────────────
  document.querySelectorAll('.toolbar-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const ta    = document.getElementById('postBody');
      const start = ta.selectionStart;
      const end   = ta.selectionEnd;
      const sel   = ta.value.substring(start, end);

      if (btn.dataset.wrap) {
        const w = btn.dataset.wrap;
        ta.setRangeText(w + sel + w, start, end, 'end');
      } else if (btn.dataset.prefix) {
        const lines = sel.split('\n').map(l => btn.dataset.prefix + l).join('\n');
        ta.setRangeText(lines, start, end, 'end');
      }
      ta.focus();
    });
  });

  // ── Image Upload in Editor ────────────────────────────────
  document.getElementById('postImages').addEventListener('change', e => {
    if (!adminUnlocked) {
      e.target.value = '';
      return;
    }

    const files   = Array.from(e.target.files);
    let pending   = files.length;
    files.forEach(f => {
      const reader = new FileReader();
      reader.onload = ev => {
        postImageData.push(ev.target.result);
        pending--;
        if (pending === 0) renderEditorImages();
      };
      reader.readAsDataURL(f);
    });
  });

  function renderEditorImages() {
    const strip = document.getElementById('postImagePreviews');
    strip.innerHTML = postImageData.map((src, i) => `
      <div class="post-img-thumb">
        <img src="${src}" alt="Image ${i + 1}">
        <button class="remove-img" data-i="${i}">✕</button>
      </div>
    `).join('');

    strip.querySelectorAll('.remove-img').forEach(btn => {
      btn.addEventListener('click', () => {
        postImageData.splice(parseInt(btn.dataset.i), 1);
        renderEditorImages();
      });
    });
  }

  // ── Publish / Update Post ─────────────────────────────────
  document.getElementById('publishPost').addEventListener('click', () => {
    if (!window.workshopAuth || !window.workshopAuth.requireAdmin('Sign in as ryan.alcorn01@gmail.com to publish journal entries.')) {
      return;
    }

    const title    = document.getElementById('postTitle').value.trim();
    const tag      = document.getElementById('postTag').value;
    const series   = document.getElementById('postSeries').value.trim();
    const body     = document.getElementById('postBody').value.trim();
    const editingId = document.getElementById('editingId').value;

    if (!title) { document.getElementById('postTitle').focus(); return; }
    if (!body)  { document.getElementById('postBody').focus();  return; }

    if (editingId) {
      // Update existing
      const idx = posts.findIndex(p => p.id == editingId);
      if (idx > -1) {
        posts[idx] = {
          ...posts[idx],
          title, tag, series, body,
          images: postImageData,
          edited: new Date().toISOString()
        };
      }
    } else {
      // New post
      posts.unshift({
        id:     Date.now(),
        title, tag, series, body,
        images: postImageData,
        date:   new Date().toISOString()
      });
    }

    savePosts(posts);
    closeEditor();
    renderAll();
  });

  // ── Filter & Search ───────────────────────────────────────
  document.getElementById('searchInput').addEventListener('input', e => {
    searchQuery = e.target.value.trim();
    renderPosts();
  });

  function getFilteredPosts() {
    let list = [...posts];
    if (filterTag) {
      list = list.filter(p => p.tag === filterTag);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.body.toLowerCase().includes(q)  ||
        (p.series || '').toLowerCase().includes(q)
      );
    }
    return list;
  }

  // ── Render All ────────────────────────────────────────────
  function renderAll() {
    renderPosts();
    renderSidebar();
  }

  // ── Render Posts ──────────────────────────────────────────
  function renderPosts() {
    const list     = document.getElementById('postsList');
    const empty    = document.getElementById('emptyJournal');
    const filtered = getFilteredPosts();

    if (!filtered.length) {
      list.innerHTML      = '';
      empty.style.display = 'block';
      return;
    }
    empty.style.display = 'none';

    list.innerHTML = filtered.map((p, i) => {
      const d       = new Date(p.date);
      const dateStr = d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      const excerpt = p.body.replace(/[#>*\-_`]/g, '').substring(0, 220);
      const hasMore = p.body.length > 220;

      return `
        <article class="post-card" data-id="${p.id}" style="animation-delay:${i * 0.06}s">
          <div class="post-card-header">
            <div class="post-meta">
              <span class="post-tag">${escapeHtml(p.tag)}</span>
              ${p.series ? `<span class="post-series">⚙ ${escapeHtml(p.series)}</span>` : ''}
              <span class="post-date">${dateStr}${p.edited ? ' · edited' : ''}</span>
            </div>
            <h2 class="post-title">${escapeHtml(p.title)}</h2>
            <p class="post-excerpt">${escapeHtml(excerpt)}${hasMore ? '…' : ''}</p>
          </div>

          ${p.images && p.images.length ? `
            <div class="post-images">
              ${p.images.map((src, ii) => `
                <img src="${src}" alt="Post image ${ii + 1}" loading="lazy">
              `).join('')}
            </div>
          ` : ''}

          ${hasMore ? `<div class="post-body-full" id="body-${p.id}"><p>${escapeHtml(p.body)}</p></div>` : ''}

          <div class="post-card-footer">
            ${hasMore
              ? `<button class="read-more-btn" data-id="${p.id}">Read More →</button>`
              : '<div></div>'
            }
            <div class="post-actions">
              ${adminUnlocked ? `<button class="post-action-btn edit-btn" data-id="${p.id}">✏ Edit</button>` : ''}
              ${adminUnlocked ? `<button class="post-action-btn danger delete-btn" data-id="${p.id}">🗑 Delete</button>` : ''}
            </div>
          </div>
        </article>
      `;
    }).join('');

    // Bind events
    list.querySelectorAll('.read-more-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const bodyEl = document.getElementById('body-' + btn.dataset.id);
        if (bodyEl) {
          bodyEl.classList.toggle('open');
          btn.textContent = bodyEl.classList.contains('open') ? 'Show Less ↑' : 'Read More →';
        }
      });
    });

    list.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!window.workshopAuth || !window.workshopAuth.requireAdmin('Sign in as ryan.alcorn01@gmail.com to edit journal entries.')) {
          return;
        }

        const p = posts.find(x => x.id == btn.dataset.id);
        if (p) openEditor(p);
      });
    });

    list.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!window.workshopAuth || !window.workshopAuth.requireAdmin('Sign in as ryan.alcorn01@gmail.com to delete journal entries.')) {
          return;
        }

        if (!confirm('Permanently delete this entry?')) return;
        posts = posts.filter(p => p.id != btn.dataset.id);
        savePosts(posts);
        renderAll();
      });
    });
  }

  // ── Render Sidebar ────────────────────────────────────────
  function renderSidebar() {
    // Stats
    const totalWords   = posts.reduce((a, p) => a + p.body.split(/\s+/).filter(Boolean).length, 0);
    const totalImages  = posts.reduce((a, p) => a + (p.images ? p.images.length : 0), 0);
    const uniqueSeries = new Set(posts.map(p => p.series).filter(Boolean)).size;

    document.getElementById('statPosts').textContent  = posts.length;
    document.getElementById('statImages').textContent = totalImages;
    document.getElementById('statSeries').textContent = uniqueSeries;
    document.getElementById('statWords').textContent  =
      totalWords > 999 ? (totalWords / 1000).toFixed(1) + 'k' : totalWords;

    // Tag cloud
    const tagCounts = {};
    posts.forEach(p => { tagCounts[p.tag] = (tagCounts[p.tag] || 0) + 1; });
    const tc = document.getElementById('tagCloud');

    tc.innerHTML = (filterTag
      ? `<button class="tag-chip active" data-tag="">✕ Clear filter</button>`
      : '') +
      Object.entries(tagCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([tag, cnt]) => `
          <button class="tag-chip ${filterTag === tag ? 'active' : ''}" data-tag="${escapeAttr(tag)}">
            ${escapeHtml(tag)} (${cnt})
          </button>
        `).join('');

    tc.querySelectorAll('.tag-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        filterTag = btn.dataset.tag || null;
        renderAll();
      });
    });

    // Recent posts
    const rp     = document.getElementById('recentPosts');
    const recent = [...posts].slice(0, 5);
    rp.innerHTML = recent.length
      ? recent.map((p, i) => `
          <div class="recent-post">
            <div class="recent-num">0${i + 1}</div>
            <div class="recent-info">
              <div class="recent-title">${escapeHtml(p.title)}</div>
              <div class="recent-date">${new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
            </div>
          </div>
        `).join('')
      : `<p style="font-family:var(--font-ui);font-size:0.7rem;letter-spacing:0.12em;color:rgba(217,196,154,0.3);text-transform:uppercase;">No entries yet</p>`;
  }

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
  renderAll();

});
