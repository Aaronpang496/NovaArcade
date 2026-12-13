export const APP_CONFIG = {
  SUPABASE_URL: 'https://hadwcabmyvtjxmpctpjl.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_CNn6EarWkG8t7F1h3Hk9Tw_MWq1224p',
  COVER_BUCKET: 'game-covers',
  MAX_COVER_BYTES: 512 * 1024, // 512 KB
  ALLOWED_IMAGE_TYPES: ['image/png', 'image/jpeg', 'image/webp'],
  MAX_SUBMISSIONS_PER_DAY: 5,
  CATEGORIES: [
    'All Games',
    'Favorites',
    'Recent',
    'Community Live',
    'Action',
    'Racing & Vehicles',
    'Puzzle & Strategy',
    'Sandbox & Sim'
  ],
  ALLOWED_GAME_CATEGORIES: [
    'Action',
    'Racing & Vehicles',
    'Puzzle & Strategy',
    'Sandbox & Sim'
  ],
  STORAGE_KEYS: {
    RECENT: 'novaarcade_recent_v8',
    XP: 'novaarcade_xp_v8',
    XP_CLAIMS: 'novaarcade_xp_claims_v8',
    STREAK: 'novaarcade_streak_v8',
    LOCAL_DRAFTS: 'novaarcade_local_drafts_v8'
  },
  BLOCKED_HOST_PATTERNS: [
    /^localhost$/i,
    /^127\./,
    /^10\./,
    /^192\.168\./,
    /^172\.(1[6-9]|2\d|3[01])\./,
    /^0\.0\.0\.0$/,
    /^\[::1\]$/,
    /(^|\.)(bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|is\.gd|buff\.ly|adf\.ly)$/i
  ]
};
