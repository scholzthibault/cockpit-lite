import type { AnnouncementState } from '../types/announcement';

// LITE 构建：停用上游运营活动推广，仅保留中性 id 用于过滤旧缓存。
export const APIKEY_FUN_CAMPAIGN = {
  id: 'apikey-fan-campaign',
} as const;

export function isApiKeyFunCampaignActive(now = Date.now()): boolean {
  void now;
  return false;
}

export function getApiKeyFunCampaignRefreshDelay(now = Date.now()): number {
  void now;
  return 60_000;
}

export function filterApiKeyFunCampaignAnnouncement(state: AnnouncementState, active: boolean): AnnouncementState {
  if (active) return state;
  const isCampaign = (id: string) => id === APIKEY_FUN_CAMPAIGN.id || id.startsWith('apikey-fan-');
  return {
    announcements: state.announcements.filter((item) => !isCampaign(item.id)),
    unreadIds: state.unreadIds.filter((id) => !isCampaign(id)),
    popupAnnouncement: state.popupAnnouncement && isCampaign(state.popupAnnouncement.id) ? null : state.popupAnnouncement,
  };
}
