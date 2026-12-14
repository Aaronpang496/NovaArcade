// ./notifications.js
// Lightweight local-only stub (no external database or cloud warnings)

export function getOrCreateSupabaseClient() {
  return null;
}

export async function logAdminNotification(_client, payload) {
  console.debug('[NovaArcade Local Event]', payload?.title || 'event');
}

export async function submitPlayerReport(_client, payload) {
  console.info('[NovaArcade Local Report]', payload);
}

export function attachGlobalErrorReporter() {
  // Handled locally without external reporting
}
