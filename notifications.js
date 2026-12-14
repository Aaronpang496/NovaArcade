// ./js/notifications.js
// Direct Supabase notification & report helper (auto-connects with your project URL & publishable key)

export const DEFAULT_SUPABASE_URL = 'https://hadwcabmyvtjxmpctpjl.supabase.co';
export const DEFAULT_SUPABASE_KEY = 'sb_publishable_CNn6EarWkG8t7F1h3Hk9Tw_MWq1224p';

export function getOrCreateSupabaseClient(existingClient = null) {
  if (existingClient) return existingClient;
  const url = localStorage.getItem('novaarcade_sb_url') || DEFAULT_SUPABASE_URL;
  const key = localStorage.getItem('novaarcade_sb_key') || DEFAULT_SUPABASE_KEY;
  if (url && key && window.supabase) {
    return window.supabase.createClient(url, key);
  }
  return null;
}

/**
 * Push an event into the Supabase admin_notifications table
 * event_type: 'report' | 'new_game' | 'server_error'
 */
export async function logAdminNotification(supabaseClient, { event_type, title, message, metadata = {} }) {
  const sb = getOrCreateSupabaseClient(supabaseClient);
  if (!sb) return;
  try {
    await sb.from('admin_notifications').insert([{
      event_type,
      title,
      message,
      metadata
    }]);
  } catch (err) {
    console.warn('Notification insert skipped:', err);
  }
}

/**
 * Submit a player report (works immediately without requiring user login)
 */
export async function submitPlayerReport(supabaseClient, { gameId, gameTitle, reason, details, reporterEmail = 'guest' }) {
  const sb = getOrCreateSupabaseClient(supabaseClient);
  if (!sb) {
    throw new Error('Supabase SDK not loaded on page.');
  }

  const { error } = await sb.from('reports').insert([{
    game_id: gameId,
    game_title: gameTitle,
    reason,
    details,
    reporter_email: reporterEmail
  }]);

  if (error) throw error;

  await logAdminNotification(sb, {
    event_type: 'report',
    title: `Report: ${gameTitle}`,
    message: `${reason}${details ? ' — ' + details : ''} (by ${reporterEmail})`,
    metadata: { gameId, reason, reporterEmail }
  });
}

/**
 * Automatically capture unhandled runtime errors and send them to your Data Web
 */
export function attachGlobalErrorReporter(getSupabaseClient) {
  window.addEventListener('error', (event) => {
    const sb = getOrCreateSupabaseClient(getSupabaseClient?.());
    if (!sb) return;
    logAdminNotification(sb, {
      event_type: 'server_error',
      title: 'Client Runtime Error',
      message: `${event.message} (${event.filename || 'unknown'}:${event.lineno || 0})`,
      metadata: { page: location.pathname }
    });
  });
}
