// ./supabase-service.js
// Complete public-read + silent-guest service for NovaArcade (likes & ratings visible to everyone)

const NOVA_SB_URL = 'https://hadwcabmyvtjxmpctpjl.supabase.co';
const NOVA_SB_KEY = 'sb_publishable_CNn6EarWkG8t7F1h3Hk9Tw_MWq1224p';

let cachedClient = null;

export function getSupabaseClient() {
  if (cachedClient) return cachedClient;
  if (typeof window !== 'undefined' && window.supabase && typeof window.supabase.createClient === 'function') {
    cachedClient = window.supabase.createClient(NOVA_SB_URL, NOVA_SB_KEY);
    return cachedClient;
  }
  return null;
}

export function clampRating(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(5, Number(num.toFixed(2))));
}

export function sanitizeText(val, maxLen = 200) {
  return String(val ?? '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

export async function getCurrentSessionUser() {
  const client = getSupabaseClient();
  if (!client || !client.auth) return null;
  try {
    const { data, error } = await client.auth.getSession();
    if (error || !data || !data.session) return null;
    return data.session.user || null;
  } catch (_) {
    return null;
  }
}

/**
 * Public read: lets logged-out guests view likes & ratings without any error banner.
 */
export async function fetchPublicGameStats() {
  const client = getSupabaseClient();
  if (!client) return {};

  try {
    const { data, error } = await client
      .from('games')
      .select('id, title, likes_count, rating_avg, rating_count');

    if (error || !Array.isArray(data)) return {};

    const statsMap = {};
    for (const row of data) {
      const idKey = row.id !== undefined && row.id !== null ? String(row.id).toLowerCase() : '';
      const titleKey = row.title ? String(row.title).toLowerCase() : '';

      const entry = {
        likes: Math.max(0, Number(row.likes_count) || 0),
        ratingAvg: clampRating(row.rating_avg),
        ratingCount: Math.max(0, Number(row.rating_count) || 0)
      };

      if (idKey) statsMap[idKey] = entry;
      if (titleKey) statsMap[titleKey] = entry;
    }
    return statsMap;
  } catch (_) {
    return {};
  }
}

/**
 * Silent sync: exits quietly when not logged in so guests never see a sync error.
 */
export async function syncUserCloudState(localState = {}) {
  const user = await getCurrentSessionUser();
  if (!user) {
    return { synced: false, reason: 'guest_mode' };
  }

  const client = getSupabaseClient();
  if (!client) {
    return { synced: false, reason: 'client_unavailable' };
  }

  try {
    const safeFavorites = Array.isArray(localState.favorites)
      ? localState.favorites.map((id) => sanitizeText(id, 80)).filter(Boolean)
      : [];

    const { error } = await client
      .from('profiles')
      .upsert(
        {
          id: user.id,
          favorites: safeFavorites,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'id' }
      );

    if (error) {
      return { synced: false, reason: 'upsert_skipped' };
    }

    return { synced: true, user };
  } catch (_) {
    return { synced: false, reason: 'network_skipped' };
  }
}

/**
 * Protected write: requires a signed-in user and validates bounds before updating games table.
 */
export async function updateGameRatingOrLike({ gameId, gameTitle, likesDelta = 0, newRating = null }) {
  const user = await getCurrentSessionUser();
  if (!user) {
    return { ok: false, reason: 'login_required' };
  }

  const client = getSupabaseClient();
  if (!client) {
    return { ok: false, reason: 'client_unavailable' };
  }

  const cleanId = sanitizeText(gameId, 80);
  const cleanTitle = sanitizeText(gameTitle, 120);
  if (!cleanId && !cleanTitle) {
    return { ok: false, reason: 'missing_game' };
  }

  try {
    let query = client.from('games').select('id, title, likes_count, rating_avg, rating_count');
    query = cleanId ? query.eq('id', cleanId) : query.eq('title', cleanTitle);

    const { data: existing, error: fetchError } = await query.maybeSingle();
    if (fetchError || !existing) {
      return { ok: false, reason: 'not_found' };
    }

    const nextLikes = Math.max(0, (Number(existing.likes_count) || 0) + (Number(likesDelta) || 0));
    let nextRatingAvg = clampRating(existing.rating_avg);
    let nextRatingCount = Math.max(0, Number(existing.rating_count) || 0);

    if (newRating !== null && newRating !== undefined) {
      const clampedScore = clampRating(newRating);
      if (clampedScore >= 1 && clampedScore <= 5) {
        const totalPoints = nextRatingAvg * nextRatingCount + clampedScore;
        nextRatingCount += 1;
        nextRatingAvg = clampRating(totalPoints / nextRatingCount);
      }
    }

    const { error: updateError } = await client
      .from('games')
      .update({
        likes_count: nextLikes,
        rating_avg: nextRatingAvg,
        rating_count: nextRatingCount
      })
      .eq('id', existing.id);

    if (updateError) {
      return { ok: false, reason: 'update_blocked' };
    }

    return {
      ok: true,
      stats: {
        likes: nextLikes,
        ratingAvg: nextRatingAvg,
        ratingCount: nextRatingCount
      }
    };
  } catch (_) {
    return { ok: false, reason: 'error' };
  }
}
