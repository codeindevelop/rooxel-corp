import { useTranslation } from 'react-i18next';
import { GithubIcon, GoogleIcon } from '@/core/icons';
import { Button } from '@/core/ui/button';
import type { OAuthProvider } from '../types/auth.types';

interface OAuthButtonsProps {
  disabled?: boolean;
  onSelectProvider: (provider: OAuthProvider) => void;
}

export function OAuthButtons({ disabled, onSelectProvider }: OAuthButtonsProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() => onSelectProvider('google')}
        disabled={disabled}
      >
        <GoogleIcon className="me-2 h-4 w-4" />
        <span>{t('auth.signInWithGoogle')}</span>
      </Button>
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() => onSelectProvider('github')}
        disabled={disabled}
      >
        <GithubIcon className="me-2 h-4 w-4" />
        <span>{t('auth.signInWithGitHub')}</span>
      </Button>
    </div>
  );
}
