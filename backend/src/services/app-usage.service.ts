/**
 * @file app-usage.service.ts
 * @module backend/services
 *
 * Records which signed-in users used Atlas on which day (America/New_York),
 * in app_usage_daily. The auth middleware calls recordActiveUser on every
 * authenticated request; performance.service.ts turns the rows into HEART
 * ratios per active user. Written with the service role (no client policies).
 */
import { easternIsoDate } from "@css-atlas/shared/eastern-time";
import { getSupabaseServiceRoleClient } from "../supabase/client.js";

/** "user|day" pairs already written by this process, so each user costs one upsert per day. */
const recordedToday = new Set<string>();

/**
 * Note that `userId` used Atlas on the day containing `now`. Never throws and
 * never delays the request. A failed write is logged once and loses that one
 * user-day, rather than retrying (and logging) on every request.
 */
export function recordActiveUser(userId: string, now: Date): void {
  if (!userId) return;
  const day = easternIsoDate(now);
  const key = `${userId}|${day}`;
  if (recordedToday.has(key)) return;
  if (recordedToday.size > 10_000) recordedToday.clear();
  recordedToday.add(key);
  void Promise.resolve()
    .then(() =>
      getSupabaseServiceRoleClient()
        .from("app_usage_daily")
        .upsert({ user_id: userId, day }, { onConflict: "user_id,day", ignoreDuplicates: true }),
    )
    .then(({ error }) => {
      if (error) {
        console.error("[usage] app_usage_daily upsert failed", { code: error.code, message: error.message });
      }
    })
    .catch((err: unknown) => {
      console.error("[usage] app_usage_daily upsert failed", err);
    });
}
