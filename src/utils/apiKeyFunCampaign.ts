import type { AnnouncementState } from '../types/announcement';

// Beijing time; the end is exclusive so November 11 is included in full.
export const APIKEY_FUN_CAMPAIGN = {
  id: 'apikey-fan-double11-2026',
  startsAt: '2026-11-01T00:00:00+08:00',
  expiresAt: '2026-11-12T00:00:00+08:00',
  // LITE 构建：去掉上游作者的返利参数（aff=COCKPIT）。
  url: 'https://apikey.fan/activities/double11-2026',
} as const;

const startsAt = Date.parse(APIKEY_FUN_CAMPAIGN.startsAt);
const expiresAt = Date.parse(APIKEY_FUN_CAMPAIGN.expiresAt);

export function isApiKeyFunCampaignActive(now = Date.now()): boolean {
  // LITE 构建：停用上游的运营活动推广，不再弹任何活动横幅。
  void now;
  return false;
}

export function getApiKeyFunCampaignRefreshDelay(now = Date.now()): number {
  const nextBoundary = now < startsAt ? startsAt : now < expiresAt ? expiresAt : Infinity;
  // Recheck clock changes without network requests; also wake at the exact boundary.
  return Math.min(60_000, nextBoundary - now);
}

export function filterApiKeyFunCampaignAnnouncement(state: AnnouncementState, active: boolean): AnnouncementState {
  if (active) return state;
  return {
    announcements: state.announcements.filter((item) => item.id !== APIKEY_FUN_CAMPAIGN.id),
    unreadIds: state.unreadIds.filter((id) => id !== APIKEY_FUN_CAMPAIGN.id),
    popupAnnouncement: state.popupAnnouncement?.id === APIKEY_FUN_CAMPAIGN.id ? null : state.popupAnnouncement,
  };
}
