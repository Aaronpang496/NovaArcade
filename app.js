import { APP_CONFIG } from './config.js';
import { DEFAULT_GAMES } from './catalog-data.js';
import {
  sanitizeCategory,
  validateAndNormalizeGameUrl,
  validateCoverImageFile
} from './security.js';
import { modalManager } from './accessibility.js';
import {
  sb,
  getCurrentUser,
  signInWithGitHub,
  signInWithEmail,
  signUpWithEmail,
  signOutUser,
  fetchApprovedCommunityGames,
  submitCommunityGame,
  fetchAllGameStats,
  toggleGameLikeInDb,
  upsertGameRatingInDb,
  reportGameInDb
} from './supabase-service.js';

let cloudGames = [];
let localDraftGames = [];
let statsByGame = {};
let userLikes = {};
let userRatings = {};
let recentIds = [];
let playerXp = 0;
let xpClaims = { date: '', played: {}, rated: {}, liked: {} };

let activeCategory = 'All Games';
let sortMode = 'default';
let searchQuery = '';
let currentGame = null;
let isTheaterMode = false;
let currentUser = null;
let pendingPostAuthAction = null;
let selectedCoverFile = null;
let isLoadingCloud = true;
let cloudLoadError = null;

function generateAutoThumbnailDataUrl(titleText, categoryText) {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 400;
  const ctx = canvas.getContext('2d');
  const palettes = [
    ['#0ea5e9', '#6366f1'],
    ['#ec4899', '#8b5cf6'],
    ['#10b981', '#0284c7'],
    ['#f59e0b', '#ef4444'],
    ['#6366f1', '#a855f7']
  ];
  const pair = palettes[Math.floor(Math.random() * palettes.length)];
  const grad = ctx.createLinearGradient(0, 0, 400, 400);
  grad.addColorStop(0, pair[0]);
  grad.addColorStop(1, pair[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 400, 400);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(320, 90, 110, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(15,23,42,0.35)';
  ctx.beginPath();
  ctx.roundRect(28, 28, 170, 38, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 18px system-ui, sans-serif';
  ctx.fillText((categoryText || 'ARCADE').toUpperCase(), 44, 53);
  ctx.font = '900 42px system-ui, sans-serif';
  const label = (titleText || 'NOVA GAME').slice(0, 18);
  ctx.fillText(label, 30, 320);
  return canvas.toDataURL('image/png');
}

function showToast(msg) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const el = document.createElement('div');
  el.className =
    'bg-slate-950/95 border border-sky-400/50 text-white text-xs font-extrabold px-4 py-2.5 rounded-2xl shadow-xl backdrop-blur-md transition-opacity duration-300';
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 300);
  }, 2600);
}

function loadLocalProgressState() {
  try {
    const rawRecent = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.RECENT);
    if (rawRecent) recentIds = JSON.parse(rawRecent) || [];
  } catch {
    recentIds = [];
  }

  try {
    const rawDrafts = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.LOCAL_DRAFTS);
    if (rawDrafts) {
      const parsed = JSON.parse(rawDrafts);
      if (Array.isArray(parsed)) {
        localDraftGames = parsed
          .filter((g) => g && validateAndNormalizeGameUrl(g.url).ok)
          .map((g) => ({ ...g, isLocalDraft: true, isCloud: false }));
      }
    }
  } catch {
    localDraftGames = [];
  }

  try {
    playerXp = Number(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.XP)) || 0;
  } catch {
    playerXp = 0;
  }

  const today = new Date().toISOString().slice(0, 10);
  try {
    const rawClaims = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.XP_CLAIMS);
    const parsedClaims = rawClaims ? JSON.parse(rawClaims) : null;
    if (parsedClaims && parsedClaims.date === today) {
      xpClaims = parsedClaims;
    } else {
      xpClaims = { date: today, played: {}, rated: {}, liked: {} };
    }
  } catch {
    xpClaims = { date: today, played: {}, rated: {}, liked: {} };
  }
}

function updateDailyStreak() {
  const badge = document.getElementById('dailyStreakBadge');
  if (!badge) return;
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  let streak = 1;
  try {
    const raw = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.STREAK);
    const data = raw ? JSON.parse(raw) : null;
    if (data && data.lastDate === today) {
      streak = Number(data.count) || 1;
    } else if (data && data.lastDate === yesterday) {
      streak = (Number(data.count) || 1) + 1;
    }
    localStorage.setItem(
      APP_CONFIG.STORAGE_KEYS.STREAK,
      JSON.stringify({ lastDate: today, count: streak })
    );
  } catch {}
  badge.textContent = `Day ${streak} Streak`;
}

function updateXpBadge() {
  const badge = document.getElementById('playerXpBadge');
  if (!badge) return;
  const rank =
    playerXp >= 1000
      ? 'Arcade Legend'
      : playerXp >= 500
      ? 'Pro Gamer'
      : playerXp >= 150
      ? 'Explorer'
      : 'Rookie';
  badge.textContent = `${playerXp} XP • ${rank}`;
}

function addXp(amount, reason) {
  playerXp += amount;
  try {
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.XP, String(playerXp));
  } catch {}
  updateXpBadge();
  if (reason) showToast(`+${amount} XP — ${reason}`);
}

function awardOncePerAction(bucket, key, amount, reason) {
  const today = new Date().toISOString().slice(0, 10);
  if (xpClaims.date !== today) {
    xpClaims = { date: today, played: {}, rated: {}, liked: {} };
  }
  if (!xpClaims[bucket]) xpClaims[bucket] = {};
  if (xpClaims[bucket][key]) return false;
  xpClaims[bucket][key] = true;
  try {
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.XP_CLAIMS, JSON.stringify(xpClaims));
  } catch {}
  addXp(amount, reason);
  return true;
}

function recordRecentGame(gameId) {
  recentIds = [gameId, ...recentIds.filter((id) => id !== gameId)].slice(0, 12);
  try {
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.RECENT, JSON.stringify(recentIds));
  } catch {}
}

function getAllGames() {
  return [...DEFAULT_GAMES, ...cloudGames, ...localDraftGames];
}

function getGameMetrics(game) {
  const dbStats = statsByGame[game.id];
  const baseLikes = game.isCloud || game.isLocalDraft ? 0 : Number(game.likes) || 0;
  const likeCount = baseLikes + (dbStats ? dbStats.likeCount : 0);

  const ratingCount = dbStats ? dbStats.ratingCount : 0;
  const avgRating = ratingCount > 0 ? dbStats.avgRating : Number(game.rating) || 4.5;

  return {
    likeCount,
    ratingCount,
    avgRating,
    userLiked: Boolean(userLikes[game.id]),
    userStar: userRatings[game.id] || 0
  };
}

function updateCloudStatusBanner() {
  const banner = document.getElementById('cloudStatusBanner');
  if (!banner) return;
  if (isLoadingCloud) {
    banner.textContent = 'Syncing community games, ratings & likes...';
    banner.className =
      'mb-3 text-xs font-bold text-sky-200 bg-slate-950/75 border border-sky-400/30 rounded-2xl px-4 py-2';
    banner.classList.remove('hidden');
  } else if (cloudLoadError) {
    banner.textContent = `Cloud sync warning: ${cloudLoadError} (showing built-in catalog)`;
    banner.className =
      'mb-3 text-xs font-bold text-amber-300 bg-amber-950/70 border border-amber-400/40 rounded-2xl px-4 py-2';
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

function updateAuthUI() {
  const loginBtn = document.getElementById('nova-login-btn');
  const userBadge = document.getElementById('nova-user-badge');
  const logoutBtn = document.getElementById('nova-logout-btn');
  if (!loginBtn || !userBadge || !logoutBtn) return;

  if (currentUser) {
    const name =
      currentUser.user_metadata?.user_name ||
      currentUser.user_metadata?.full_name ||
      currentUser.email ||
      'Player';
    loginBtn.style.display = 'none';
    userBadge.style.display = 'inline-block';
    userBadge.textContent = name;
    logoutBtn.style.display = 'inline-block';
  } else {
    loginBtn.style.display = 'inline-block';
    userBadge.style.display = 'none';
    logoutBtn.style.display = 'none';
  }
}

function openAuthModal(noticeMsg = '') {
  const modal = document.getElementById('nova-auth-modal');
  const msgEl = document.getElementById('nova-auth-msg');
  if (msgEl) msgEl.textContent = noticeMsg;
  modalManager.open(modal, { displayStyle: 'flex' });
}

function closeAuthModal() {
  modalManager.close(document.getElementById('nova-auth-modal'));
}

function openPublishModal() {
  if (!currentUser) {
    pendingPostAuthAction = () => openPublishModal();
    openAuthModal('Sign in to submit a game URL to the community.');
    return;
  }
  const modal = document.getElementById('publishModal');
  selectedCoverFile = null;
  document.getElementById('publishForm').reset();
  showPublishError('');
  const autoThumb = generateAutoThumbnailDataUrl('Nova Game', 'Action');
  document.getElementById('pubIconPreview').src = autoThumb;
  document.getElementById('submitPublishBtn').textContent = 'Submit for Review';
  modalManager.open(modal, { displayStyle: 'flex' });
}

function closePublishModal() {
  selectedCoverFile = null;
  showPublishError('');
  modalManager.close(document.getElementById('publishModal'));
}

function openReportModal() {
  if (!currentGame) return;
  if (!currentUser) {
    pendingPostAuthAction = () => openReportModal();
    openAuthModal('Sign in to report a game to moderators.');
    return;
  }
  document.getElementById('reportGameTitleLabel').textContent = currentGame.title;
  document.getElementById('reportReasonInput').value = '';
  document.getElementById('reportErrorMsg').classList.add('hidden');
  modalManager.open(document.getElementById('reportModal'), { displayStyle: 'flex' });
}

function closeReportModal() {
  modalManager.close(document.getElementById('reportModal'));
}

function showPublishError(msg) {
  const el = document.getElementById('publishErrorMsg');
  if (!el) return;
  if (!msg) {
    el.textContent = '';
    el.classList.add('hidden');
  } else {
    el.textContent = msg;
    el.classList.remove('hidden');
  }
}

function renderCategories() {
  const bar = document.getElementById('categoryBar');
  if (!bar) return;
  bar.innerHTML = '';
  APP_CONFIG.CATEGORIES.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('role', 'tab');
    const isSelected = activeCategory === cat;
    btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
    btn.className = isSelected
      ? 'px-3.5 py-2 rounded-2xl text-xs font-black whitespace-nowrap bg-white text-slate-950 shadow-md transition'
      : 'px-3.5 py-2 rounded-2xl text-xs font-extrabold whitespace-nowrap bg-slate-950/60 hover:bg-slate-900 text-white border border-white/15 transition';
    btn.textContent = cat;
    btn.addEventListener('click', () => {
      activeCategory = cat;
      renderCategories();
      renderPortalGrid();
    });
    bar.appendChild(btn);
  });
}

function createTileArtworkElement(game) {
  const img = document.createElement('img');
  img.className = 'tile-cover';
  img.alt = `${game.title} cover`;
  img.loading = 'lazy';
  img.src = game.icon || generateAutoThumbnailDataUrl(game.title, game.category);
  img.onerror = () => {
    img.onerror = null;
    img.src = generateAutoThumbnailDataUrl(game.title, game.category);
  };
  return img;
}

function renderPortalGrid() {
  const grid = document.getElementById('pokiGrid');
  const emptyState = document.getElementById('emptySearchState');
  const countBadge = document.getElementById('gameCountBadge');
  if (!grid || !emptyState || !countBadge) return;

  const all = getAllGames();
  const filtered = all.filter((g) => {
    let matchesCat = true;
    if (activeCategory === 'Favorites') {
      matchesCat = Boolean(userLikes[g.id]);
    } else if (activeCategory === 'Recent') {
      matchesCat = recentIds.includes(g.id);
    } else if (activeCategory === 'Community Live') {
      // Strictly show cloud-approved games under Community Live (exclude local drafts)
      matchesCat = Boolean(g.isCloud);
    } else if (activeCategory !== 'All Games') {
      matchesCat = g.category === activeCategory;
    }

    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q || g.title.toLowerCase().includes(q) || g.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  if (activeCategory === 'Recent') {
    filtered.sort((a, b) => recentIds.indexOf(a.id) - recentIds.indexOf(b.id));
  } else if (sortMode === 'rating') {
    filtered.sort((a, b) => getGameMetrics(b).avgRating - getGameMetrics(a).avgRating);
  } else if (sortMode === 'likes') {
    filtered.sort((a, b) => getGameMetrics(b).likeCount - getGameMetrics(a).likeCount);
  } else if (sortMode === 'az') {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  }

  const cloudCount = filtered.filter((g) => g.isCloud).length;
  countBadge.textContent = `${filtered.length} Game${filtered.length === 1 ? '' : 's'} (${cloudCount} Community)`;

  grid.innerHTML = '';
  if (filtered.length === 0) {
    grid.classList.add('hidden');
    emptyState.classList.remove('hidden');
    emptyState.classList.add('flex');
    return;
  }
  grid.classList.remove('hidden');
  emptyState.classList.add('hidden');
  emptyState.classList.remove('flex');

  filtered.forEach((game) => {
    const metrics = getGameMetrics(game);
    const tile = document.createElement('article');
    tile.className = 'game-tile' + (game.featured ? ' tile-featured' : '');
    tile.setAttribute('role', 'button');
    tile.setAttribute('tabindex', '0');
    tile.setAttribute('aria-label', `Play ${game.title}`);
    tile.appendChild(createTileArtworkElement(game));

    const overlay = document.createElement('div');
    overlay.className = 'tile-label-bar';
    const badgeRow = document.createElement('div');
    badgeRow.className = 'flex items-center justify-between gap-1 mb-1';

    const catTag = document.createElement('span');
    catTag.className =
      'text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-sky-400/90 text-slate-950';
    catTag.textContent = game.isCloud
      ? 'COMMUNITY LIVE'
      : game.isLocalDraft
      ? 'LOCAL DRAFT'
      : game.category;
    badgeRow.appendChild(catTag);

    const ratingBadge = document.createElement('span');
    ratingBadge.className =
      'text-[10px] font-black px-1.5 py-0.5 rounded bg-amber-400/90 text-slate-950 flex items-center gap-0.5';
    ratingBadge.textContent = `★ ${metrics.avgRating.toFixed(1)}`;
    badgeRow.appendChild(ratingBadge);

    const titleEl = document.createElement('h3');
    titleEl.className = game.featured
      ? 'text-base sm:text-xl font-black text-white leading-tight drop-shadow'
      : 'text-xs sm:text-sm font-extrabold text-white leading-tight drop-shadow line-clamp-2';
    titleEl.textContent = game.title;

    overlay.appendChild(badgeRow);
    overlay.appendChild(titleEl);
    tile.appendChild(overlay);

    tile.addEventListener('click', () => launchGame(game.id));
    tile.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        launchGame(game.id);
      }
    });
    grid.appendChild(tile);
  });
}

function resetTheaterMode() {
  isTheaterMode = false;
  document.body.classList.remove('theater-mode-active');
  const btn = document.getElementById('theaterModeBtn');
  if (btn) btn.setAttribute('aria-pressed', 'false');
}

function updateResumeButtonVisibility() {
  const btn = document.getElementById('resumeGameHeaderBtn');
  const portalVisible = !document.getElementById('portalView').classList.contains('hidden');
  if (btn) {
    if (currentGame && portalVisible) {
      btn.classList.remove('hidden');
      btn.classList.add('inline-flex');
    } else {
      btn.classList.add('hidden');
      btn.classList.remove('inline-flex');
    }
  }
}

function switchMainView(view) {
  const portalView = document.getElementById('portalView');
  const playerView = document.getElementById('playerView');
  if (view === 'player') {
    portalView.classList.add('hidden');
    playerView.classList.remove('hidden');
  } else {
    resetTheaterMode();
    playerView.classList.add('hidden');
    portalView.classList.remove('hidden');
    renderPortalGrid();
  }
  updateResumeButtonVisibility();
}

function updatePlayerSocialUI() {
  if (!currentGame) return;
  const { likeCount, ratingCount, avgRating, userLiked, userStar } = getGameMetrics(currentGame);

  const avgEl = document.getElementById('avgRatingText');
  if (avgEl) {
    avgEl.textContent =
      ratingCount > 0 ? `${avgRating.toFixed(1)} (${ratingCount})` : avgRating.toFixed(1);
  }

  const starBtns = document.querySelectorAll('#starRatingContainer [data-star]');
  const activeThreshold = userStar > 0 ? userStar : Math.round(avgRating);
  starBtns.forEach((btn) => {
    const val = Number(btn.dataset.star);
    const svg = btn.querySelector('svg');
    if (svg) svg.style.color = val <= activeThreshold ? '#fbbf24' : '#475569';
    btn.setAttribute('aria-pressed', val === userStar ? 'true' : 'false');
  });

  const likeBtn = document.getElementById('likeGameBtn');
  const heart = document.getElementById('likeHeartIcon');
  const likeCountText = document.getElementById('likeCountText');
  if (likeBtn) likeBtn.setAttribute('aria-pressed', userLiked ? 'true' : 'false');
  if (heart) heart.setAttribute('fill', userLiked ? 'currentColor' : 'none');
  if (likeCountText) likeCountText.textContent = String(likeCount);
}

function renderSimilarGames(activeGame) {
  const container = document.getElementById('recommendedGrid');
  if (!container) return;
  container.innerHTML = '';
  const all = getAllGames().filter((g) => g.id !== activeGame.id);
  const sameCategory = all.filter((g) => g.category === activeGame.category);
  const otherGames = all.filter((g) => g.category !== activeGame.category);
  const combined = [...sameCategory, ...otherGames].slice(0, 6);

  combined.forEach((g) => {
    const card = document.createElement('div');
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `Play ${g.title}`);
    card.className = 'game-tile w-full h-32 sm:h-36 text-left block';
    card.appendChild(createTileArtworkElement(g));

    const overlay = document.createElement('div');
    overlay.className = 'tile-label-bar';
    const title = document.createElement('span');
    title.className = 'text-xs font-extrabold text-white leading-tight line-clamp-2';
    title.textContent = g.title;
    overlay.appendChild(title);
    card.appendChild(overlay);

    card.addEventListener('click', () => launchGame(g.id));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        launchGame(g.id);
      }
    });
    container.appendChild(card);
  });
}

function launchGame(gameId) {
  const game = getAllGames().find((g) => g.id === gameId);
  if (!game || !validateAndNormalizeGameUrl(game.url).ok) return;

  const isSameGame = currentGame && currentGame.id === game.id;
  currentGame = game;
  recordRecentGame(game.id);
  awardOncePerAction('played', game.id, 10);
  switchMainView('player');

  const iframe = document.getElementById('gameIframe');
  if (!isSameGame || iframe.src !== game.url) {
    iframe.src = game.url;
  }

  // Update mobile-safe external anchor href directly
  const extLink = document.getElementById('openExternalBtn');
  if (extLink && extLink.tagName === 'A') {
    extLink.href = game.url;
  }

  document.getElementById('playerGameTitle').textContent = game.title;
  document.getElementById('playerCategoryBadge').textContent = game.category;
  document.getElementById('playerGameSubtitle').textContent = `By ${
    game.developer || 'Unknown Developer'
  } • ${game.isCloud ? 'Community Live' : game.isLocalDraft ? 'Local Draft' : 'NovaArcade Verified'}`;

  const iconBox = document.getElementById('playerIconBox');
  iconBox.innerHTML = '';
  iconBox.appendChild(createTileArtworkElement(game));

  updatePlayerSocialUI();
  renderSimilarGames(game);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function syncStatsAndCloudCatalog() {
  isLoadingCloud = true;
  updateCloudStatusBanner();

  const [cloudRes, statsRes] = await Promise.all([
    fetchApprovedCommunityGames(generateAutoThumbnailDataUrl),
    fetchAllGameStats(currentUser?.id || null)
  ]);

  isLoadingCloud = false;
  cloudGames = cloudRes.games;
  cloudLoadError = cloudRes.error;
  statsByGame = statsRes.statsByGame;
  userLikes = statsRes.userLikes;
  userRatings = statsRes.userRatings;

  updateCloudStatusBanner();
  renderPortalGrid();
  if (currentGame) updatePlayerSocialUI();
}

async function handlePublishSubmit(e) {
  e.preventDefault();
  showPublishError('');

  if (!currentUser) {
    closePublishModal();
    pendingPostAuthAction = () => openPublishModal();
    openAuthModal('Please sign in before submitting a game.');
    return;
  }

  const title = document.getElementById('pubTitleInput').value.trim();
  const rawUrl = document.getElementById('pubUrlInput').value.trim();
  const category = sanitizeCategory(document.getElementById('pubCategorySelect').value);
  const featured = document.getElementById('pubFeaturedCheckbox').checked;
  const coverUrlInput = document.getElementById('pubIconUrlInput').value.trim();

  const submitBtn = document.getElementById('submitPublishBtn');
  submitBtn.disabled = true;
  submitBtn.textContent = selectedCoverFile ? 'Uploading Cover...' : 'Submitting...';

  const result = await submitCommunityGame(
    {
      title,
      rawUrl,
      category,
      featured,
      coverFile: selectedCoverFile,
      coverUrlInput
    },
    currentUser
  );

  submitBtn.disabled = false;
  submitBtn.textContent = 'Submit for Review';

  if (!result.ok) {
    showPublishError(result.error);
    return;
  }

  closePublishModal();
  if (result.status === 'approved') {
    showToast(`"${title}" is now live in Community Live!`);
    await syncStatsAndCloudCatalog();
  } else {
    showToast(`"${title}" submitted for review! It will appear once approved.`);
  }
  addXp(100, 'Submitted a community game!');
  switchMainView('portal');
}

async function handleLikeToggle() {
  if (!currentGame) return;
  if (!currentUser) {
    pendingPostAuthAction = () => handleLikeToggle();
    openAuthModal('Sign in to like games across devices.');
    return;
  }

  const gameId = currentGame.id;
  const wasLiked = Boolean(userLikes[gameId]);

  // Optimistic update
  if (wasLiked) delete userLikes[gameId];
  else userLikes[gameId] = true;

  if (!statsByGame[gameId]) statsByGame[gameId] = { likeCount: 0, ratingCount: 0, avgRating: 0 };
  statsByGame[gameId].likeCount = Math.max(0, statsByGame[gameId].likeCount + (wasLiked ? -1 : 1));

  updatePlayerSocialUI();
  renderPortalGrid();

  const res = await toggleGameLikeInDb(gameId, currentUser.id, wasLiked);
  if (!res.ok) {
    showToast(res.error);
    const refreshed = await fetchAllGameStats(currentUser.id);
    statsByGame = refreshed.statsByGame;
    userLikes = refreshed.userLikes;
    userRatings = refreshed.userRatings;
    updatePlayerSocialUI();
    renderPortalGrid();
    return;
  }

  if (!wasLiked) {
    awardOncePerAction('liked', gameId, 15, 'Liked game!');
  }
}

async function handleRateSubmit(starVal) {
  if (!currentGame) return;
  if (!currentUser) {
    pendingPostAuthAction = () => handleRateSubmit(starVal);
    openAuthModal('Sign in to submit your star rating.');
    return;
  }

  const gameId = currentGame.id;
  const res = await upsertGameRatingInDb(gameId, currentUser.id, starVal);
  if (!res.ok) {
    showToast(res.error);
    return;
  }

  const refreshed = await fetchAllGameStats(currentUser.id);
  statsByGame = refreshed.statsByGame;
  userLikes = refreshed.userLikes;
  userRatings = refreshed.userRatings;

  updatePlayerSocialUI();
  renderPortalGrid();

  const earned = awardOncePerAction('rated', gameId, 10, `Rated ${starVal} stars!`);
  if (!earned) showToast(`Updated your rating to ${starVal} stars`);
}

function bindEvents() {
  document.getElementById('brandHomeBtn').addEventListener('click', () => {
    activeCategory = 'All Games';
    searchQuery = '';
    document.getElementById('searchInput').value = '';
    renderCategories();
    switchMainView('portal');
  });

  document.getElementById('navPortalBtn').addEventListener('click', () => switchMainView('portal'));
  document.getElementById('resumeGameHeaderBtn').addEventListener('click', () => {
    if (currentGame) switchMainView('player');
  });

  document.getElementById('nova-login-btn').addEventListener('click', () => openAuthModal());
  document.getElementById('closeAuthModalBtn').addEventListener('click', closeAuthModal);
  document.getElementById('nova-logout-btn').addEventListener('click', async () => {
    await signOutUser();
    currentUser = null;
    userLikes = {};
    userRatings = {};
    updateAuthUI();
    renderPortalGrid();
    if (currentGame) updatePlayerSocialUI();
    showToast('Signed out');
  });

  document.getElementById('githubSignInBtn').addEventListener('click', async () => {
    const msg = document.getElementById('nova-auth-msg');
    msg.textContent = 'Redirecting to GitHub...';
    const res = await signInWithGitHub();
    if (res?.error) msg.textContent = res.error.message;
  });

  document.getElementById('emailSignInForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('nova-auth-email').value.trim();
    const password = document.getElementById('nova-auth-password').value;
    const msg = document.getElementById('nova-auth-msg');
    msg.textContent = 'Signing in...';
    const res = await signInWithEmail(email, password);
    if (res?.error) {
      msg.textContent = res.error.message;
    } else {
      closeAuthModal();
      showToast(`Signed in as ${email}`);
    }
  });

  document.getElementById('emailSignUpBtn').addEventListener('click', async () => {
    const email = document.getElementById('nova-auth-email').value.trim();
    const password = document.getElementById('nova-auth-password').value;
    const msg = document.getElementById('nova-auth-msg');
    if (!email || password.length < 6) {
      msg.textContent = 'Enter email & password (6+ chars).';
      return;
    }
    msg.textContent = 'Creating account...';
    const res = await signUpWithEmail(email, password);
    if (res?.error) {
      msg.textContent = res.error.message;
    } else {
      msg.textContent = 'Account created! Check your inbox or sign in now.';
    }
  });

  document.getElementById('sortSelect').addEventListener('change', (e) => {
    sortMode = e.target.value;
    renderPortalGrid();
  });

  document.getElementById('searchInput').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderPortalGrid();
  });

  document.getElementById('resetFiltersBtn').addEventListener('click', () => {
    activeCategory = 'All Games';
    searchQuery = '';
    document.getElementById('searchInput').value = '';
    renderCategories();
    renderPortalGrid();
  });

  document.getElementById('backToArcadeBtn').addEventListener('click', () => switchMainView('portal'));

  document.getElementById('theaterModeBtn').addEventListener('click', () => {
    isTheaterMode = !isTheaterMode;
    document.body.classList.toggle('theater-mode-active', isTheaterMode);
    document.getElementById('theaterModeBtn').setAttribute('aria-pressed', String(isTheaterMode));
  });

  document.getElementById('likeGameBtn').addEventListener('click', handleLikeToggle);

  document.querySelectorAll('#starRatingContainer [data-star]').forEach((btn) => {
    btn.addEventListener('click', () => handleRateSubmit(Number(btn.dataset.star)));
  });

  document.getElementById('shareGameBtn').addEventListener('click', () => {
    if (!currentGame) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}#game=${encodeURIComponent(
      currentGame.id
    )}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(shareUrl)
        .then(() => showToast('Game link copied to clipboard!'))
        .catch(() => showToast(shareUrl));
    } else {
      showToast(shareUrl);
    }
  });

  document.getElementById('reloadGameBtn').addEventListener('click', () => {
    const iframe = document.getElementById('gameIframe');
    if (iframe && currentGame) iframe.src = currentGame.url;
  });

  document.getElementById('fullscreenGameBtn').addEventListener('click', () => {
    const wrapper = document.getElementById('gameFrameWrapper');
    if (!wrapper) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (wrapper.requestFullscreen) {
      wrapper.requestFullscreen().catch(() => {});
    }
  });

  document.getElementById('openPublishModalBtn').addEventListener('click', openPublishModal);
  document.getElementById('closePublishModalBtn').addEventListener('click', closePublishModal);
  document.getElementById('cancelPublishBtn').addEventListener('click', closePublishModal);
  document.getElementById('publishForm').addEventListener('submit', handlePublishSubmit);

  document.getElementById('regenCoverBtn').addEventListener('click', () => {
    selectedCoverFile = null;
    document.getElementById('pubIconFileInput').value = '';
    document.getElementById('pubIconUrlInput').value = '';
    const titleVal = document.getElementById('pubTitleInput').value.trim() || 'Nova Game';
    const catVal = document.getElementById('pubCategorySelect').value;
    document.getElementById('pubIconPreview').src = generateAutoThumbnailDataUrl(titleVal, catVal);
  });

  document.getElementById('pubIconUrlInput').addEventListener('input', (e) => {
    const val = e.target.value.trim();
    if (val && validateAndNormalizeGameUrl(val).ok) {
      selectedCoverFile = null;
      document.getElementById('pubIconFileInput').value = '';
      document.getElementById('pubIconPreview').src = val;
    }
  });

  document.getElementById('pubIconFileInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateCoverImageFile(file);
    if (!check.ok) {
      showPublishError(check.error);
      e.target.value = '';
      selectedCoverFile = null;
      return;
    }
    showPublishError('');
    selectedCoverFile = file;
    document.getElementById('pubIconUrlInput').value = '';
    const objectUrl = URL.createObjectURL(file);
    document.getElementById('pubIconPreview').src = objectUrl;
  });

  document.getElementById('reportGameBtn').addEventListener('click', openReportModal);
  document.getElementById('closeReportModalBtn').addEventListener('click', closeReportModal);
  document.getElementById('cancelReportBtn').addEventListener('click', closeReportModal);
  document.getElementById('reportForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentGame || !currentUser) return;
    const reason = document.getElementById('reportReasonInput').value.trim();
    const errEl = document.getElementById('reportErrorMsg');
    errEl.classList.add('hidden');

    const res = await reportGameInDb(currentGame.id, currentUser.id, reason);
    if (!res.ok) {
      errEl.textContent = res.error;
      errEl.classList.remove('hidden');
      return;
    }
    closeReportModal();
    showToast('Report submitted to moderators. Thank you!');
  });
}

async function initApp() {
  loadLocalProgressState();
  updateDailyStreak();
  updateXpBadge();
  renderCategories();
  renderPortalGrid();
  bindEvents();

  if (sb) {
    currentUser = await getCurrentUser();
    updateAuthUI();

    sb.auth.onAuthStateChange(async (_event, session) => {
      currentUser = session?.user || null;
      updateAuthUI();
      await syncStatsAndCloudCatalog();

      if (currentUser && pendingPostAuthAction) {
        const nextAction = pendingPostAuthAction;
        pendingPostAuthAction = null;
        closeAuthModal();
        nextAction();
      }
    });
  }

  await syncStatsAndCloudCatalog();

  // Deep link support (#game=<id>)
  if (window.location.hash.startsWith('#game=')) {
    const targetId = decodeURIComponent(window.location.hash.slice(6));
    if (targetId) launchGame(targetId);
  }
}

initApp();
