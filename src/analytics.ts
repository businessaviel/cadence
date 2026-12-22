export type AnalyticsEventName =
  | 'signup'
  | 'login'
  | 'habit_created'
  | 'habit_completed'
  | 'habit_deleted'
  | 'badge_unlocked'
  | 'challenge_created'
  | 'challenge_accepted'
  | 'export_done'
  | 'share_clicked';

export function trackEvent(
  name: AnalyticsEventName,
  properties: Record<string, string | number | boolean | undefined> = {},
): void {
  console.info('[Cadence Analytics]', name, {
    ...properties,
    timestamp: new Date().toISOString(),
  });
}
