import { isPlatformAvailable, PLATFORM_PAGE_MAP } from './platform';
import { LITE_ALLOWED_PLATFORMS, LITE_MODE } from '../utils/lite';

export type Page =
  | 'dashboard'
  | 'manual'
  | 'api-relay'
  | 'overview'
  | 'gemini-desktop'
  | 'antigravity-usage'
  | 'antigravity-forecast'
  | 'codex'
  | 'claude'
  | 'claude-cli'
  | 'codex-api-service'
  | 'zed'
  | 'github-copilot'
  | 'windsurf'
  | 'kiro'
  | 'cursor'
  | 'grok'
  | 'codebuddy'
  | 'codebuddy-cn'
  | 'qoder'
  | 'qoder-cn'
  | 'zcode'
  | 't3code'
  | 'orca'
  | 'trae'
  | 'trae-solo'
  | 'trae-cn'
  | 'trae-solo-cn'
  | 'workbuddy'
  | 'workbuddy_ai'
  | 'minimaxcode'
  | 'codex-instances'
  | 'instances'
  | 'accounts'
  | 'wakeup'
  | 'verification'
  | 'proxy-management'
  | 'mcp-manager'
  | 'skills-manager'
  | '2fa'
  | 'settings';

/** Pages that tray / floating-card restore may navigate to after main-window recreate. */
export const MAIN_WINDOW_NAVIGABLE_PAGES: readonly Page[] = [
  'dashboard',
  'manual',
  'api-relay',
  'overview',
  'gemini-desktop',
  'antigravity-usage',
  'antigravity-forecast',
  'codex',
  'claude',
  'claude-cli',
  'codex-api-service',
  'zed',
  'github-copilot',
  'windsurf',
  'kiro',
  'cursor',
  'grok',
  'codebuddy',
  'codebuddy-cn',
  'qoder',
  'qoder-cn',
  'zcode',
  't3code',
  'orca',
  'trae',
  'trae-solo',
  'trae-cn',
  'trae-solo-cn',
  'workbuddy',
  'workbuddy_ai',
  'minimaxcode',
  'proxy-management',
  'mcp-manager',
  'skills-manager',
  'settings',
] as const;

export function isMainWindowNavigablePage(page: string): page is Page {
  return isPageAvailable(page) && (MAIN_WINDOW_NAVIGABLE_PAGES as readonly string[]).includes(page);
}

export function isPageAvailable(page: string): boolean {
  if (LITE_MODE) {
    if (page === '2fa' || page === 'api-relay') return false;
    const platformPage = (Object.keys(PLATFORM_PAGE_MAP) as Array<keyof typeof PLATFORM_PAGE_MAP>)
      .find((platformId) => PLATFORM_PAGE_MAP[platformId] === page);
    if (platformPage && !LITE_ALLOWED_PLATFORMS.has(platformPage)) return false;
    return true;
  }
  return page !== 'gemini-desktop' || isPlatformAvailable('gemini_desktop');
}
