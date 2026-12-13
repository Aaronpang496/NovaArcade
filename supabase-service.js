import { APP_CONFIG } from './config.js';
import {
  sanitizeCategory,
  validateAndNormalizeGameUrl,
  validateCoverImageFile,
  isSafeHttpOrDataIcon
} from './security.js';

export const sb = window.supabase
  ? window.supabase.createClient(APP_CONFIG.SUPABASE_URL, APP_CONFIG.SUPABASE_ANON_KEY)
  : null;

function getMissingColumnName(error) {
  const message = [error?.message, error?.details, error?.hint]
    .filter(Boolean)
    .join(' ');
  const missingColumn = message.match(/column\s+(?:[\w"]+\.)*["']?([a-z_][\w]*)["']?\s+does not exist/i);
  if (missingColumn) return missingColumn[1].toLowerCase();
  const schemaCacheColumn = message.match(/could not find the ['"]([^'"]+)['"] column/i);
  return schemaCacheColumn ? schemaCacheColumn[1].toLowerCase() : null;
}

function isMissingFeaturedColumn(error) {
  const message = [error?.message, error?.details, error?.hint].filter(Boolean).join(' ').toLowerCase();
  return getMissingColumnName(error) === 'featured' ||
    (message.includes('featured') && ['42703', 'PGRST204'].includes(error?.code));
}

function getCommunityGameUrlColumn(row) {
  const knownColumns = ['url', 'game_url', 'gameUrl', 'game_link', 'gameLink', 'play_url', 'playUrl', 'website_url', 'link', 'href'];
  return knownColumns.find((column) => Object.prototype.hasOwnProperty.call(row, column)) ||
    Object.keys(row).find((column) => /(?:url|link|href)$/i.test(column));
}

export async function getCurrentUser() {
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data?.session?.user || null;
}

export async function signInWithGitHub() {
  if (!sb) return { error: { message: 'Cloud service unavailable.' } };
  return sb.auth.signInWithOAuth({
    provider: 'github',
    options: { redirectTo: window.location.origin + window.location.pathname }
  });
}

export async function signInWithEmail(email, password) {
  if (!sb) return { error: { message: 'Cloud service unavailable.' } };
  return sb.auth.signInWithPassword({ email, password });
}

export async function signUpWithEmail(email, password) {
  if (!sb) return { error: { message: 'Cloud service unavailable.' } };
  return sb.auth.signUp({ email, password });
}

export async function signOutUser() {
  if (!sb) return;
  await sb.auth.signOut();
}

export async function uploadCoverImageToStorage(file, userId) {
  if (!sb) throw new Error('Cloud storage is unavailable.');
  const check = validateCoverImageFile(file);
  if (!check.ok) throw new Error(check.error);

  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const rand = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);
  const filePath = `${userId}/${Date.now()}-${rand}.${ext}`;

  const { error: uploadError } = await sb.storage
    .from(APP_CONFIG.COVER_BUCKET)
    .upload(filePath, file, {
      contentType: file.type,
      cacheControl: '3600',
      upsert: false
    });

  if (uploadError) {
    throw new Error(`Cover upload failed: ${uploadError.message}`);
  }

  const { data } = sb.storage.from(APP_CONFIG.COVER_BUCKET).getPublicUrl(filePath);
  if (!data?.publicUrl) {
    throw new Error('Could not resolve public URL for uploaded cover.');
  }
  return data.publicUrl;
}

export async function fetchApprovedCommunityGames(fallbackCoverFn) {
  if (!sb) {
    return { games: [], error: 'Cloud service unavailable.' };
  }
  try {
    const approvalFilters = [
      { column: 'status', value: 'approved' },
      { column: 'approval_status', value: 'approved' },
      { column: 'moderation_status', value: 'approved' },
      { column: 'is_approved', value: true },
      { column: 'approved', value: true }
    ];
    let data;
    let approvalColumnFound = false;

    for (const filter of approvalFilters) {
      const { data: rows, error } = await sb
        .from('community_games')
        .select('*')
        .eq(filter.column, filter.value)
        .limit(60);

      if (!error) {
        data = rows;
        approvalColumnFound = true;
        break;
      }

      if (getMissingColumnName(error) !== filter.column) throw error;
    }

    if (!approvalColumnFound) {
      throw new Error('Community games table needs an approval column (status, approval_status, moderation_status, is_approved, or approved).');
    }

    const rows = data || [];
    if (rows.length && !getCommunityGameUrlColumn(rows[0])) {
      const availableColumns = Object.keys(rows[0]).join(', ');
      throw new Error(`Community games table has no supported game URL column. Available columns: ${availableColumns}`);
    }

    const games = rows.reduce((result, row) => {
      const rawUrl = row[getCommunityGameUrlColumn(row)];
      const urlCheck = validateAndNormalizeGameUrl(rawUrl);
      if (!urlCheck.ok) return result;

      const title = String(row.title || 'Community Game').slice(0, 60);
      const category = sanitizeCategory(row.category);
      const rawIcon = row.icon || row.icon_url || row.cover_url || row.cover_image_url || row.image_url;
      const icon = isSafeHttpOrDataIcon(rawIcon) ? rawIcon.trim() : fallbackCoverFn(title, category);
      result.push({
        id: 'cloud-' + row.id,
        title,
        category,
        featured: Boolean(row.featured),
        icon,
        url: urlCheck.url,
        likes: 0,
        rating: 4.5,
        isCustom: true,
        isCloud: true,
        developer: String(row.developer || row.creator_name || 'Community').slice(0, 40)
      });
      return result;
    }, []);

    return { games, error: null };
  } catch (err) {
    return { games: [], error: err?.message || 'Failed to load community games.' };
  }
}

export async function submitCommunityGame(
  { title, rawUrl, category, featured, coverFile, coverUrlInput },
  user
) {
  if (!sb) return { ok: false, error: 'Cloud service is unavailable.' };
  if (!user) return { ok: false, error: 'Please sign in before submitting a game.' };

  const cleanTitle = String(title || '').trim();
  if (!cleanTitle) return { ok: false, error: 'Please enter a Game Title.' };
  if (cleanTitle.length > 60) return { ok: false, error: 'Game Title must be 60 characters or fewer.' };

  const urlCheck = validateAndNormalizeGameUrl(rawUrl);
  if (!urlCheck.ok) return { ok: false, error: urlCheck.error };

  let finalIconUrl = null;
  try {
    if (coverFile) {
      finalIconUrl = await uploadCoverImageToStorage(coverFile, user.id);
    } else if (coverUrlInput && coverUrlInput.trim()) {
      const iconCheck = validateAndNormalizeGameUrl(coverUrlInput);
      if (!iconCheck.ok) return { ok: false, error: `Cover URL error: ${iconCheck.error}` };
      finalIconUrl = iconCheck.url;
    }
  } catch (err) {
    return { ok: false, error: err?.message || 'Image upload failed.' };
  }

  const devName =
    user.user_metadata?.user_name ||
    user.user_metadata?.full_name ||
    (user.email ? user.email.split('@')[0] : 'Creator');

  const submission = {
    title: cleanTitle.slice(0, 60),
    category: sanitizeCategory(category),
    icon: finalIconUrl,
    url: urlCheck.url,
    normalized_url: urlCheck.url,
    developer: String(devName).slice(0, 40),
    user_id: user.id,
    status: 'pending'
  };

  let { data, error } = await sb
    .from('community_games')
    .insert([
      {
        ...submission,
        featured: Boolean(featured),
      }
    ])
    .select('id, status')
    .single();

  if (error && isMissingFeaturedColumn(error)) {
    ({ data, error } = await sb
      .from('community_games')
      .insert([submission])
      .select('id, status')
      .single());
  }

  if (error) {
    if (error.code === '23505') {
      return { ok: false, error: 'This game URL has already been submitted to the portal.' };
    }
    return { ok: false, error: error.message || 'Submission rejected by database.' };
  }

  return { ok: true, status: data?.status || 'pending' };
}

export async function fetchAllGameStats(userId) {
  if (!sb) return { statsByGame: {}, userLikes: {}, userRatings: {} };

  try {
    const [summaryRes, userLikesRes, userRatingsRes] = await Promise.all([
      sb.from('game_stats_summary').select('game_id, like_count, rating_count, avg_rating'),
      userId
        ? sb.from('game_likes').select('game_id').eq('user_id', userId)
        : Promise.resolve({ data: [] }),
      userId
        ? sb.from('game_ratings').select('game_id, rating').eq('user_id', userId)
        : Promise.resolve({ data: [] })
    ]);

    const statsByGame = {};
    (summaryRes.data || []).forEach((row) => {
      statsByGame[row.game_id] = {
        likeCount: Number(row.like_count) || 0,
        ratingCount: Number(row.rating_count) || 0,
        avgRating: Number(row.avg_rating) || 0
      };
    });

    const userLikes = {};
    (userLikesRes.data || []).forEach((row) => {
      userLikes[row.game_id] = true;
    });

    const userRatings = {};
    (userRatingsRes.data || []).forEach((row) => {
      userRatings[row.game_id] = Number(row.rating);
    });

    return { statsByGame, userLikes, userRatings };
  } catch {
    return { statsByGame: {}, userLikes: {}, userRatings: {} };
  }
}

export async function toggleGameLikeInDb(gameId, userId, currentlyLiked) {
  if (!sb || !userId) return { ok: false, error: 'Sign in to like games.' };

  if (currentlyLiked) {
    const { error } = await sb
      .from('game_likes')
      .delete()
      .match({ game_id: gameId, user_id: userId });
    if (error) return { ok: false, error: error.message };
  } else {
    const { error } = await sb.from('game_likes').insert([{ game_id: gameId, user_id: userId }]);
    if (error && error.code !== '23505') return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function upsertGameRatingInDb(gameId, userId, rating) {
  if (!sb || !userId) return { ok: false, error: 'Sign in to rate games.' };

  const { error } = await sb.from('game_ratings').upsert(
    {
      game_id: gameId,
      user_id: userId,
      rating,
      updated_at: new Date().toISOString()
    },
    { onConflict: 'game_id,user_id' }
  );

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function reportGameInDb(gameId, userId, reason) {
  if (!sb || !userId) return { ok: false, error: 'Sign in to report a game.' };
  const cleanReason = String(reason || '').trim();
  if (cleanReason.length < 5) {
    return { ok: false, error: 'Please provide at least 5 characters explaining the issue.' };
  }

  const { error } = await sb.from('game_reports').insert([
    {
      game_id: gameId,
      reporter_id: userId,
      reason: cleanReason.slice(0, 300)
    }
  ]);

  if (error) {
    if (error.code === '23505') {
      return { ok: false, error: 'You have already reported this game.' };
    }
    return { ok: false, error: error.message };
  }
  return { ok: true };
}
