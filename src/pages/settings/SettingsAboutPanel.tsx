import { FileText, RefreshCw } from 'lucide-react';
import { SettingsDesktopCliSection } from '../../components/SettingsDesktopCliSection';
import { WorkspaceMark } from '../../components/workspace/WorkspaceMark';
import type { SettingsPageViewProps } from '../SettingsPageView';
import './SettingsAboutPanel.css';

type AboutProps = Pick<SettingsPageViewProps,
  'appVersion' | 'handleAboutAvatarTap' | 'handleCheckUpdate' | 'handleOpenReleaseHistory' |
  'openLink' | 'releaseHistoryLoading' | 'showUnlockFireworks' | 't' | 'updateChecking' | 'updateCheckMessage'
>;

function InstrumentScale() {
  return (
    <svg viewBox="0 0 136 62" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
      <path d="M4 31h82m12 0h32 M72 23h28 M61 39h47 M93 15h12 M97 47h11" opacity=".32" />
      <circle cx="92" cy="31" r="2.5" stroke="var(--accent)" strokeWidth="1.6" opacity=".42" />
      <path d="M124 4q-17 26 0 54" opacity=".18" />
      <path d="M116 13l4 2m-6 6l4 1m-4 19l4-1m-2 9l4-2" opacity=".32" />
    </svg>
  );
}

export function SettingsAboutPanel({
  appVersion, handleAboutAvatarTap, handleCheckUpdate, handleOpenReleaseHistory,
  releaseHistoryLoading, showUnlockFireworks, t, updateChecking, updateCheckMessage,
}: AboutProps) {
  return (
    <div className="settings-about">
      <header className="settings-about-intro">
        <div className="settings-about-emblem" dir="ltr">
          <InstrumentScale />
          <button type="button" className={`workspace-plain-btn settings-about-mark${showUnlockFireworks ? ' unlock-fireworks-active' : ''}`}
            aria-label={t('settings.about.appName')} onClick={handleAboutAvatarTap}
            onMouseDown={event => event.preventDefault()}>
            <WorkspaceMark size={104} />
          </button>
          <InstrumentScale />
        </div>
        <h2>{t('settings.about.appName')}</h2>
        <span className="settings-about-version" dir="ltr">{appVersion}</span>
        <div className="settings-about-actions">
          <button type="button" className="btn btn-primary" data-workspace-field="settings.about.checkUpdate"
            onClick={handleCheckUpdate} disabled={updateChecking}>
            <RefreshCw size={15} className={updateChecking ? 'spin' : undefined} />
            {t(updateChecking ? 'settings.about.checking' : 'settings.about.checkUpdate')}
          </button>
          <button type="button" className="btn btn-secondary" data-workspace-field="settings.about.viewReleaseHistory"
            onClick={handleOpenReleaseHistory} disabled={releaseHistoryLoading}>
            <FileText size={15} />{t('settings.about.viewReleaseHistory')}
          </button>
        </div>
        {updateCheckMessage && (
          <div role="status" className={`settings-about-result ${updateCheckMessage.tone ?? ''}`}>{updateCheckMessage.text}</div>
        )}
      </header>
      <SettingsDesktopCliSection />
    </div>
  );
}
