import type { UpdateRuntimeInfo } from '../types/updater';

const ZH_SECTION_HEADER = '## 更新日志（中文）';
const EN_SECTION_HEADER = '## Changelog (English)';
export const LITE_RELEASES_URL =
  'https://github.com/scholzthibault/cockpit-lite/releases/latest';

export async function resolveLiteUpdateDownload(
  version: string,
  runtime?: UpdateRuntimeInfo | null,
): Promise<{ ready: boolean; downloadUrl: string | null }> {
  const normalized = version.trim().replace(/^v/i, '');
  if (!normalized) return { ready: false, downloadUrl: null };
  const tag = `v${normalized}-lite`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const response = await fetch(`https://api.github.com/repos/scholzthibault/cockpit-lite/releases/tags/${encodeURIComponent(tag)}`, {
      headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store', signal: controller.signal,
    });
    if (!response.ok) return { ready: false, downloadUrl: null };
    const payload = await response.json() as { assets?: Array<{ name?: string; browser_download_url?: string }> };
    const assets = payload.assets ?? [];
    const platform = (runtime?.platform || '').toLowerCase();
    const pick = (pred: (name: string) => boolean) => assets.find(a => a.browser_download_url && pred((a.name || '').toLowerCase()))?.browser_download_url || null;
    let url: string | null = null;
    if (platform === 'windows') {
      url = runtime?.windows_portable ? pick(n => n.endsWith('x64-portable.zip')) : (pick(n => n.endsWith('x64-setup.exe')) || pick(n => n.endsWith('_x64_en-us.msi')) || pick(n => n.endsWith('x64-portable.zip')));
    } else if (platform === 'macos' || platform === 'darwin') {
      url = pick(n => n.endsWith('universal.dmg')) || pick(n => n.endsWith('universal-macos.zip'));
    } else if (platform === 'linux') {
      url = pick(n => n.endsWith('.deb')) || pick(n => n.endsWith('.appimage')) || pick(n => n.endsWith('.rpm'));
    } else {
      url = pick(n => n.endsWith('x64-portable.zip'));
    }
    return url ? { ready: true, downloadUrl: url } : { ready: false, downloadUrl: null };
  } catch {
    return { ready: false, downloadUrl: null };
  } finally {
    clearTimeout(timer);
  }
}
const RELEASE_HIGHLIGHTS: Record<string, { zh: string; en: string }> = {
  '1.3.1': {
    zh: `### 重要更新

- **Codex API 生图兼容恢复**：修复第三方 API 服务与 API Key provider 无法使用 Codex 内置生图的问题；提供 \`gpt-image-2\` 的供应商及多开实例现在会自动写入所需配置。
- **Codex SSH 账号同步**：支持主机管理、连接测试、同步 \`auth.json\` / \`config.toml\`、远端哈希校验、切号后自动同步，并在可能时重载远端 Codex app-server/daemon。
- **Codex 切号支持同步 Hermes 鉴权**：开启后，OAuth 账号切号会同步写入 \`~/.hermes/auth.json\`；API Key 账号自动跳过，同步失败不会阻断切号。`,
    en: `### Highlights

- **Codex API image generation compatibility restored**: third-party API Service and API Key providers can use built-in Codex image generation again; providers exposing \`gpt-image-2\` and managed instances now receive the required configuration.
- **Codex account sync over SSH**: manage hosts, test connections, sync \`auth.json\` / \`config.toml\`, verify remote hashes, sync after account switches, and reload the remote Codex app-server/daemon when possible.
- **Optional Hermes auth sync on Codex switch**: OAuth account switches can update \`~/.hermes/auth.json\`; API Key accounts are skipped and sync failures do not block switching.`,
  },
};

export interface ParsedUpdaterReleaseNotes {
  releaseNotes: string;
  releaseNotesZh: string;
}

function stripUpstreamLinks(notes: string): string {
  return notes
    .replace(/\[([^\]]+)\]\(https?:\/\/github\.com\/jlcodes99\/[^)]*\)/gi, '$1')
    .replace(/\(?https?:\/\/github\.com\/jlcodes99[^\s)]*\)?/gi, '')
    .replace(/[ \t]+$/gm, '');
}

function normalizeNotes(notes?: string): string {
  if (!notes) return '';
  return stripUpstreamLinks(notes.replace(/\r\n/g, '\n')).trim();
}

function normalizeVersion(version: string): string {
  return version.trim().replace(/^v/i, '');
}

function getUpdaterReleaseHighlights(version: string, language: string): string {
  const highlights = RELEASE_HIGHLIGHTS[normalizeVersion(version)];
  if (!highlights) {
    return '';
  }
  return language.toLowerCase().startsWith('zh') ? highlights.zh : highlights.en;
}

export function parseUpdaterReleaseNotes(notes?: string): ParsedUpdaterReleaseNotes {
  const normalized = normalizeNotes(notes);
  if (!normalized) {
    return {
      releaseNotes: '',
      releaseNotesZh: '',
    };
  }

  const zhIndex = normalized.indexOf(ZH_SECTION_HEADER);
  const enIndex = normalized.indexOf(EN_SECTION_HEADER);

  if (zhIndex >= 0 && enIndex >= 0) {
    if (zhIndex < enIndex) {
      return {
        releaseNotesZh: normalized
          .slice(zhIndex + ZH_SECTION_HEADER.length, enIndex)
          .trim(),
        releaseNotes: normalized.slice(enIndex + EN_SECTION_HEADER.length).trim(),
      };
    }

    return {
      releaseNotes: normalized
        .slice(enIndex + EN_SECTION_HEADER.length, zhIndex)
        .trim(),
      releaseNotesZh: normalized.slice(zhIndex + ZH_SECTION_HEADER.length).trim(),
    };
  }

  // 没有中英文分段时，直接复用同一份说明。
  return {
    releaseNotes: normalized,
    releaseNotesZh: normalized,
  };
}

export function prependUpdaterReleaseHighlights(
  version: string,
  notes: string,
  language: string,
): string {
  const normalizedNotes = normalizeNotes(notes);
  const highlights = getUpdaterReleaseHighlights(version, language);
  if (!highlights) {
    return normalizedNotes;
  }

  const isZh = language.toLowerCase().startsWith('zh');
  const heading = isZh ? '### 重要更新' : '### Highlights';
  if (normalizedNotes.includes(heading)) {
    return normalizedNotes;
  }

  return normalizedNotes ? `${highlights}\n\n${normalizedNotes}` : highlights;
}

export function resolveUpdaterDownloadUrl(
  version: string,
  rawJson?: Record<string, unknown>,
  windowsPortable = false,
): string {
  void version; void rawJson; void windowsPortable;
  return LITE_RELEASES_URL;
}
