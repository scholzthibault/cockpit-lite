import { useTranslation } from 'react-i18next';
import { SingleSelectDropdown } from '../../components/SingleSelectDropdown';
import { MENU_VISIBLE_PLATFORM_IDS, PLATFORM_PAGE_MAP } from '../../types/platform';
import { getPlatformLabel } from '../../utils/platformMeta';
import { LITE_ALLOWED_PLATFORMS, LITE_MODE } from '../../utils/lite';

export function StartupPageSetting({ value, onChange }: {
  value: string;
  onChange: (value: string) => void;
}) {
  const { t } = useTranslation();
  const platformIds = MENU_VISIBLE_PLATFORM_IDS.filter(
    (platform) => !LITE_MODE || LITE_ALLOWED_PLATFORMS.has(platform),
  );
  const options = [
    { value: 'last', label: t('settings.general.startupPageLast') },
    { value: 'dashboard', label: t('workspaceUi.home') },
    ...platformIds.map((platform) => ({
      value: PLATFORM_PAGE_MAP[platform],
      label: platform === 'codex_api_service'
        ? t('settings.general.startupPageCodexApi') : getPlatformLabel(platform, t),
    })),
    { value: 'instances', label: t('nav.instances') },
    { value: 'wakeup', label: t('nav.wakeup') },
    ...(!LITE_MODE ? [
      { value: '2fa', label: t('nav.2faManager') },
      { value: 'api-relay', label: t('nav.apiRelay') },
    ] : []),
    { value: 'manual', label: t('nav.manual') },
    { value: 'settings', label: t('nav.settings') },
  ];
  const normalizedValue = value === 'antigravity' || value === 'antigravity-ide' ? 'overview' : value;
  const effectiveValue = options.some((option) => option.value === normalizedValue) ? normalizedValue : 'last';
  return (
    <div className="settings-row">
      <div className="row-label">
        <div className="row-title" data-workspace-field="settings.general.startupPage">{t('settings.general.startupPage')}</div>
        <div className="row-desc">{t('settings.general.startupPageDesc')}</div>
      </div>
      <div className="row-control">
        <SingleSelectDropdown
          value={effectiveValue}
          onChange={onChange}
          ariaLabel={t('settings.general.startupPage')}
          options={options}
        />
      </div>
    </div>
  );
}
