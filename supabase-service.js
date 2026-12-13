import { APP_CONFIG } from './config.js';
import {
  sanitizeCategory,
  validateAndNormalizeGameUrl
} from './security.js';

export const sb = window.supabase
  ? window.supabase.createClient(APP_CONFIG.SUPABASE_URL, APP_CONFIG.SUPABASE_ANON_KEY)
  : null;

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

export async function fetchCommunityGames(fallbackCoverFn) {
  if (!sb) {
    return { games: [], error: 'Cloud service unavailable.' };
  }
  try {
    const { data, error } = await sb
      .from('community_games')
      .select('id, creator_name, title, category, external_url, created_at')
      .order('created_at', { ascending: false })
      .limit(60);

    if (error) throw error;

    const games = (data || []).reduce((result, row) => {
      const urlCheck = validateAndNormalizeGameUrl(row.external_url);
      if (!urlCheck.ok) return result;

      const title = String(row.title || 'Community Game').slice(0, 60);
      const category = sanitizeCategory(row.category);
      result.push({
        id: 'cloud-' + row.id,
        title,
        category,
        featured: false,
        icon: fallbackCoverFn(title, category),
        url: urlCheck.url,
        likes: 0,
        rating: 4.5,
        isCustom: true,
        isCloud: true,
        developer: String(row.creator_name || 'Community').slice(0, 40)
      });
      return result;
    }, []);

    return { games, error: null };
  } catch (err) {
    const message = err?.message || 'Failed to load community games.';
    if (err?.code === '42501' || /permission denied for table community_games/i.test(message)) {
      return {
        games: [],
        error: 'Supabase denied access to community_games. Grant public SELECT access and add the matching RLS read policy in Supabase.'
      };
    }
    return { games: [], error: message };
  }
}

export async function submitCommunityGame(
  { title, rawUrl, category },
  user
) {
  if (!sb) return { ok: false, error: 'Cloud service is unavailable.' };
  if (!user) return { ok: false, error: 'Please sign in before submitting a game.' };

  const cleanTitle = String(title || '').trim();
  if (!cleanTitle) return { ok: false, error: 'Please enter a Game Title.' };
  if (cleanTitle.length > 60) return { ok: false, error: 'Game Title must be 60 characters or fewer.' };

  const urlCheck = validateAndNormalizeGameUrl(rawUrl);
  if (!urlCheck.ok) return { ok: false, error: urlCheck.error };

  const devName =
    user.user_metadata?.user_name ||
    user.user_metadata?.full_name ||
    (user.email ? user.email.split('@')[0] : 'Creator');

  const { error } = await sb
    .from('community_games')
    .insert([{
      creator_id: user.id,
      creator_name: String(devName).slice(0, 40),
      title: cleanTitle.slice(0, 60),
      category: sanitizeCategory(category),
      html_code: '',
      external_url: urlCheck.url
    }]);

  if (error) {
    if (error.code === '23505') {
      return { ok: false, error: 'This game URL has already been submitted to the portal.' };
    }
    return { ok: false, error: error.message || 'Submission rejected by database.' };
  }

  return { ok: true };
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

    const failedResult = [summaryRes, userLikesRes, userRatingsRes].find((result) => result.error);
    if (failedResult) throw failedResult.error;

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
  } catch (err) {
    return {
      statsByGame: {},
      userLikes: {},
      userRatings: {},
      error: err?.message || 'Failed to load game stats.'
    };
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
