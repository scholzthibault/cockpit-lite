import type { ReactNode } from 'react';
import { openUrl } from '@tauri-apps/plugin-opener';
import { ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { APIKEY_FUN_REGISTER_URL } from '../../utils/apikeyFunLinks';
import apiKeyFunIcon from '../../assets/icons/apikey-fun.png';
import './ApiKeyFunPromotionHeader.css';

function openExternal(url: string) {
  void openUrl(url).catch(() => { window.location.href = url; });
}

export function ApiKeyFunRegisterButton({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation();
  return (
    <button type="button" className="btn apikey-fun-register-btn" onClick={() => openExternal(APIKEY_FUN_REGISTER_URL)}>
      <ExternalLink size={15} aria-hidden="true" />
      <span>{t(compact ? 'apiKeyFun.viewNow' : 'apiKeyFun.register')}</span>
    </button>
  );
}

export function ApiKeyFunPromotionHeader({ compact, children }: { compact: boolean; children?: ReactNode }) {
  const { t } = useTranslation();
  const description = t('apiKeyFun.description');
  return (
    <header className="apikey-fun-header-brand">
      <div className="apikey-fun-brand-main">
        <img src={apiKeyFunIcon} alt="" className="apikey-fun-brand-logo" />
        <div className="apikey-fun-brand-text">
          <h1 title={t('apiKeyFun.title')}>{t('apiKeyFun.title')}</h1>
          <div className="apikey-fun-intro">
            <strong>{t('apiKeyFun.partner')}</strong>
            <span aria-hidden="true">·</span>
            <span className="apikey-fun-intro-copy" title={description}>
              <span className="apikey-fun-intro-full">{description}</span>
              <span className="apikey-fun-intro-short">{t('apiKeyFun.descriptionShort')}</span>
            </span>
          </div>
        </div>
      </div>
      <div className="apikey-fun-brand-actions">
        <ApiKeyFunRegisterButton compact={compact} />
        {children}
      </div>
    </header>
  );
}
