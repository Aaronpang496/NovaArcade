// ./js/notifications.js
// Direct Supabase notification & report helper (100% free, no external apps needed)

/**
 * Push an event into the Supabase admin_notifications table
 * event_type: 'report' | 'new_game' | 'server_error'
 */
export async function logAdminNotification(supabaseClient, { event_type, title, message, metadata = {} }) {
  if (!supabaseClient) return;
  try {
    await supabaseClient.from('admin_notifications').insert([{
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
 * Submit a player report (broken game, bug, or inappropriate content)
 */
export async function submitPlayerReport(supabaseClient, { gameId, gameTitle, reason, details, reporterEmail = 'guest' }) {
  if (!supabaseClient) {
    throw new Error('Cloud sync is not connected yet.');
  }

  const { error } = await supabaseClient.from('reports').insert([{
    game_id: gameId,
    game_title: gameTitle,
    reason,
    details,
    reporter_email: reporterEmail
  }]);

  if (error) throw error;

  await logAdminNotification(supabaseClient, {
    event_type: 'report',
    title: `Report: ${gameTitle}`,
    message: `${reason}${details ? ' — ' + details : ''} (by ${reporterEmail})`,
    metadata: { gameId, reason, reporterEmail }
  });
}

/**
 * Automatically capture unhandled runtime errors and send them to your Admin Center
 */
export function attachGlobalErrorReporter(getSupabaseClient) {
  window.addEventListener('error', (event) => {
    const sb = getSupabaseClient();
    if (!sb) return;
    logAdminNotification(sb, {
      event_type: 'server_error',
      title: 'Client Runtime Error',
      message: `${event.message} (${event.filename || 'unknown'}:${event.lineno || 0})`,
      metadata: { page: location.pathname }
    });
  });
}
