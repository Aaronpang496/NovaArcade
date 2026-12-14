// ./app.js
// Complete NovaArcade app script with public likes/ratings display and silent guest mode

import {
  fetchPublicGameStats,
  syncUserCloudState,
  updateGameRatingOrLike,
  getCurrentSessionUser,
  sanitizeText
} from './supabase-service.js';

const STORAGE_FAVS_KEY = 'novaarcade_favorites_v1';

const FALLBACK_GAMES = [
  {
    id: 'ghost-hunt-ecto-manor',
    title: 'Ghost Hunt at Ecto Manor',
    category: 'Adventure',
    emoji: '👻',
    description: 'Explore haunted rooms, trap sneaky spirits, and clear the manor.',
    embed_url: './games/ghost-hunt.html',
    likes: 0,
    rating: 0,
    ratingCount: 0
  },
  {
    id: 'pop-jelly',
    title: 'Pop Jelly',
    category: 'Arcade',
    emoji: '🫧',
    description: 'Pop bouncy jelly clusters for high combos and chill runs.',
    embed_url: './games/pop-jelly.html',
    likes: 0,
    rating: 0,
    ratingCount: 0
  },
  {
    id: 'firewood-marsh',
    title: 'Firewood Marsh',
    category: 'Survival',
    emoji: '🔥',
    description: 'Gather dry wood across misty marshland before your campfire fades.',
    embed_url: './games/firewood-marsh.html',
    likes: 0,
    rating: 0,
    ratingCount: 0
  }
];

let gamesList = Array.isArray(window.NOVA_GAMES) && window.NOVA_GAMES.length
  ? window.NOVA_GAMES
  : FALLBACK_GAMES;

let publicGameStats = {};
let activeCategory = 'All';
let searchQuery = '';

function loadLocalFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_FAVS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map((x) => sanitizeText(x, 80)) : [];
  } catch (_) {
    return [];
  }
}

function saveLocalFavorites(favs) {
  try {
    localStorage.setItem(STORAGE_FAVS_KEY, JSON.stringify(favs));
  } catch (_) {}
}

let favorites = loadLocalFavorites();

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function isSafeUrl(url) {
  const clean = String(url ?? '').trim();
  if (!clean) return false;
  if (clean.startsWith('./') || clean.startsWith('/') || clean.startsWith('https://')) {
    return true;
  }
  return false;
}

export function getGameStatsBadgeHtml(game) {
  const idKey = game.id ? String(game.id).toLowerCase() : '';
  const titleKey = game.title ? String(game.title).toLowerCase() : '';
  const remote = publicGameStats[idKey] || publicGameStats[titleKey];

  const likes = remote ? remote.likes : Math.max(0, Number(game.likes) || 0);
  const ratingAvg = remote ? remote.ratingAvg : Math.max(0, Number(game.rating) || 0);
  const ratingCount = remote ? remote.ratingCount : Math.max(0, Number(game.ratingCount) || 0);

  const ratingLabel = ratingCount > 0
    ? `⭐ ${ratingAvg.toFixed(1)} (${ratingCount})`
    : '⭐ New';

  return `
    <div class="game-public-stats" style="display:flex; align-items:center; gap:10px; font-size:0.84rem; font-weight:800; margin-top:8px;">
      <span class="stat-likes">❤️ ${likes}</span>
      <span class="stat-rating">${ratingLabel}</span>
    </div>
  `;
}

export function renderGames() {
  const gridEl = document.getElementById('gamesGrid') || document.getElementById('game-grid');
  if (!gridEl) return;

  const q = searchQuery.trim().toLowerCase();
  const filtered = gamesList.filter((g) => {
    const matchesCat = activeCategory === 'All' || (g.category || 'Arcade') === activeCategory;
    const matchesSearch = !q
      || String(g.title || '').toLowerCase().includes(q)
      || String(g.description || '').toLowerCase().includes(q)
      || String(g.category || '').toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    gridEl.innerHTML = '<div class="empty-games" style="padding:24px; text-align:center; font-weight:700;">No games match your filter.</div>';
    return;
  }

  gridEl.innerHTML = filtered.map((game, idx) => {
    const safeId = escapeHtml(game.id || `game-${idx}`);
    const safeTitle = escapeHtml(game.title || 'Untitled Game');
    const safeEmoji = escapeHtml(game.emoji || '🎮');
    const safeCategory = escapeHtml(game.category || 'Arcade');
    const safeDesc = escapeHtml(game.description || '');
    const safeUrl = isSafeUrl(game.embed_url) ? escapeHtml(game.embed_url) : './index.html';
    const isFav = favorites.includes(String(game.id || game.title));

    return `
      <article class="game-card" data-game-id="${safeId}" style="background:#fff; border-radius:16px; padding:16px; border:2px solid #e2e8f0;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <span style="font-size:1.5rem;">${safeEmoji}</span>
          <span style="font-size:0.75rem; font-weight:800; padding:3px 9px; border-radius:999px; background:#eef2ff; color:#3730a3;">${safeCategory}</span>
        </div>
        <h3 style="margin:10px 0 4px; font-size:1.1rem;">${safeTitle}</h3>
        <p style="font-size:0.88rem; color:#64748b; line-height:1.35;">${safeDesc}</p>
        ${getGameStatsBadgeHtml(game)}
        <div class="game-card-footer" style="display:flex; justify-content:space-between; align-items:center; margin-top:12px; gap:8px;">
          <a href="${safeUrl}" class="play-btn" style="text-decoration:none; font-weight:800; padding:8px 14px; border-radius:999px; background:#4361ee; color:#fff; font-size:0.85rem;">Play</a>
          <button type="button" class="fav-btn" data-fav-key="${escapeHtml(String(game.id || game.title))}" style="cursor:pointer; font-weight:800; padding:7px 12px; border-radius:999px; border:1px solid #cbd5e1; background:#f8fafc;">
            ${isFav ? '★ Saved' : '☆ Save'}
          </button>
        </div>
      </article>
    `;
  }).join('');

  gridEl.querySelectorAll('.fav-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const key = btn.getAttribute('data-fav-key');
      if (!key) return;
      if (favorites.includes(key)) {
        favorites = favorites.filter((item) => item !== key);
      } else {
        favorites.push(key);
      }
      saveLocalFavorites(favorites);
      renderGames();
      await syncUserCloudState({ favorites });
    });
  });
}

export async function refreshPublicStats() {
  publicGameStats = await fetchPublicGameStats();
  renderGames();
}

export async function handleProtectedLike(game) {
  const user = await getCurrentSessionUser();
  if (!user) {
    return { ok: false, message: 'Sign in to submit likes or ratings.' };
  }
  return updateGameRatingOrLike({
    gameId: game.id,
    gameTitle: game.title,
    likesDelta: 1
  });
}

function bindControls() {
  const searchInput = document.getElementById('searchInput') || document.getElementById('gameSearch');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value || '';
      renderGames();
    });
  }

  document.querySelectorAll('[data-category]').forEach((el) => {
    el.addEventListener('click', () => {
      activeCategory = el.getAttribute('data-category') || 'All';
      renderGames();
    });
  });
}

async function initApp() {
  bindControls();
  renderGames();
  await refreshPublicStats();
  await syncUserCloudState({ favorites });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
