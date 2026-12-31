import type { PlatformId } from '../types/platform';

/**
 * LITE 构建开关：只保留 Codex、Claude 与 Antigravity(Gemini)，外加仪表盘/日志/设置。
 * 设为 false 即恢复上游完整功能。
 */
export const LITE_MODE = true;

/** LITE 模式下允许出现的平台（其他平台在导航/设置/启动页全部隐藏） */
export const LITE_ALLOWED_PLATFORMS = new Set<PlatformId>([
  'codex',
  'codex_api_service',
  'antigravity',
  'antigravity_ide',
  'claude_manager',
]);
