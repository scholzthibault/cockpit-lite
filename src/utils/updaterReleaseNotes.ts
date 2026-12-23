import type { UpdateRuntimeInfo } from '../types/updater';

const ZH_SECTION_HEADER = '## 更新日志（中文）';
const EN_SECTION_HEADER = '## Changelog (English)';
// LITE 构建：更新检查仍然读取上游发布信息（便于知道有新版本），
// 但一切跳转/下载都指向本仓库的 Lite 发布页，绝不指向上游。
export const LITE_RELEASES_URL =
  'https://github.com/scholzthibault/cockpit-lite/releases/latest';

type LiteReleaseAsset = {
  name?: string;
  browser_download_url?: string;
};

type LiteReleasePayload = {
  assets?: LiteReleaseAsset[];
};

function pickLiteAsset(
  assets: LiteReleaseAsset[],
  runtime: UpdateRuntimeInfo | null | undefined,
): LiteReleaseAsset | null {
  const byName = (predicate: (name: string) => boolean) =>
    assets.find((asset) => asset.browser_download_url && predicate((asset.name || '').toLowerCase())) || null;
  const platform = (runtime?.platform || '').toLowerCase();

  if (platform === 'windows') {
    if (runtime?.windows_portable) {
      return byName((name) => name.endsWith('x64-portable.zip'));
    }
    return byName((name) => name.endsWith('x64-setup.exe'))
      || byName((name) => name.endsWith('_x64_en-us.msi'))
      || byName((name) => name.endsWith('x64-portable.zip'));
  }
  if (platform === 'macos' || platform === 'darwin') {
    return byName((name) => name.endsWith('universal.dmg'))
      || byName((name) => name.endsWith('universal-macos.zip'));
  }
  if (platform === 'linux') {
    return byName((name) => name.endsWith('.deb'))
      || byName((name) => name.endsWith('.appimage'))
      || byName((name) => name.endsWith('.rpm'));
  }
  // Unknown platform: fall back to a portable Windows package if present.
  return byName((name) => name.endsWith('x64-portable.zip')) || null;
}

/**
 * LITE 构建：检查本仓库是否已经发布了对应版本 vX-lite 的构建，
 * 并挑选当前平台对应的安装包/便携包直链。
 */
export async function resolveLiteUpdateDownload(
  version: string,
  runtime?: UpdateRuntimeInfo | null,
): Promise<{ ready: boolean; downloadUrl: string | null }> {
  const normalized = version.trim().replace(/^v/i, '');
  if (!normalized) {
    return { ready: false, downloadUrl: null };
  }
  const tag = `v${normalized}-lite`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const response = await fetch(
      `https://api.github.com/repos/scholzthibault/cockpit-lite/releases/tags/${encodeURIComponent(tag)}`,
      {
        headers: { Accept: 'application/vnd.github+json' },
        cache: 'no-store',
        signal: controller.signal,
      },
    );
    if (!response.ok) {
      return { ready: false, downloadUrl: null };
    }
    const payload = await response.json() as LiteReleasePayload;
    const asset = pickLiteAsset(payload.assets ?? [], runtime);
    if (!asset?.browser_download_url) {
      return { ready: false, downloadUrl: null };
    }
    return { ready: true, downloadUrl: asset.browser_download_url };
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
  // LITE 构建：更新日志来自上游，只保留文字，去掉指向源仓库的链接。
  return notes
    .replace(/\[([^\]]+)\]\(https?:\/\/github\.com\/jlcodes99\/[^)]*\)/gi, '$1')
    .replace(/\(?https?:\/\/github\.com\/jlcodes99[^\s)]*\)?/gi, '')
    .replace(/[ \t]+$/gm, '');
}

function normalizeNotes(notes?: string): string {
  if (!notes) {
    return '';
  }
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

export function getUpdaterReleaseHighlightLines(
  version: string,
  language: string,
): string[] {
  const highlights = getUpdaterReleaseHighlights(version, language);
  return highlights
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('- '))
    .map((line) => line.slice(2));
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
  // LITE 构建：忽略上游 latest.json 里的任何链接，统一落到本仓库 Lite 发布页。
  void version;
  void rawJson;
  void windowsPortable;
  return LITE_RELEASES_URL;
}
