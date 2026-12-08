'use client';

import * as React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { isApiError } from '@/lib/api';
import { ArrowLeftIcon, CheckCircleIcon, DangerIcon, RefreshIcon } from '@/core/icons';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { readAndClearStoredOAuthState, useOAuth } from '../hooks/use-oauth';
import type { OAuthProvider } from '../types/auth.types';
import { AuthBrandHeader } from '../components/AuthBrandHeader';

export function OAuthCallbackView() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { completeOAuthMutation } = useOAuth();

  const [storedOAuth] = React.useState(() => readAndClearStoredOAuthState());

  const providerError = searchParams.get('error');
  const providerErrorDescription = searchParams.get('error_description');
  const code = searchParams.get('code');
  const returnedState = searchParams.get('state');
  const providerParam = searchParams.get('provider') as OAuthProvider | null;

  const validationError = React.useMemo(() => {
    if (providerError) {
      return providerErrorDescription || providerError;
    }
    if (storedOAuth?.state && returnedState && storedOAuth.state !== returnedState) {
      return t('auth.oauthStateMismatch');
    }
    if (!code) {
      return t('auth.oauthMissingCode');
    }
    return null;
  }, [providerError, providerErrorDescription, storedOAuth, returnedState, code, t]);

  const [asyncStatus, setAsyncStatus] = React.useState<{
    state: 'processing' | 'success' | 'error';
    message: string;
  }>({
    state: 'processing',
    message: '',
  });
  const processedRef = React.useRef(false);

  React.useEffect(() => {
    if (validationError || !code || processedRef.current) return;
    processedRef.current = true;

    const targetUrl = storedOAuth?.callbackUrl || '/dashboard';

    completeOAuthMutation
      .mutateAsync({
        provider: providerParam ?? storedOAuth?.provider ?? null,
        code,
        state: returnedState,
      })
      .then(() => {
        setAsyncStatus({ state: 'success', message: '' });
        toast.success(t('auth.signIn'), { description: t('common.welcome') });
        navigate(targetUrl, { replace: true });
      })
      .catch((error) => {
        const msg = isApiError(error)
          ? error.status === 404 || error.status === 501
            ? t('auth.oauthProviderUnavailable')
            : error.firstMessage
          : error instanceof Error
            ? error.message
            : t('auth.oauthFailed');
        setAsyncStatus({ state: 'error', message: msg });
      });
  }, [
    validationError,
    code,
    providerParam,
    returnedState,
    storedOAuth,
    completeOAuthMutation,
    navigate,
    t,
  ]);

  const status = validationError ? 'error' : asyncStatus.state;
  const errorMessage = validationError ?? asyncStatus.message;

  return (
    <div className="w-full">
      <AuthBrandHeader
        title={t('auth.oauthCallbackTitle')}
        description={t('auth.oauthCallbackDescription')}
      />

      <Card>
        <CardHeader className="text-center">
          {status === 'processing' ? (
            <>
              <RefreshIcon className="mx-auto mb-4 h-12 w-12 animate-spin text-primary" />
              <CardTitle>{t('auth.completingSignIn')}</CardTitle>
              <CardDescription>{t('auth.pleaseWait')}</CardDescription>
            </>
          ) : null}

          {status === 'success' ? (
            <>
              <CheckCircleIcon className="mx-auto mb-4 h-12 w-12 text-success" />
              <CardTitle>{t('auth.signIn')}</CardTitle>
              <CardDescription>{t('auth.redirectingToDashboard')}</CardDescription>
            </>
          ) : null}

          {status === 'error' ? (
            <>
              <DangerIcon className="mx-auto mb-4 h-12 w-12 text-destructive" />
              <CardTitle>{t('auth.oauthFailedTitle')}</CardTitle>
              <CardDescription className="text-destructive">{errorMessage}</CardDescription>
            </>
          ) : null}
        </CardHeader>

        {status === 'error' ? (
          <CardContent className="space-y-3">
            <Button asChild className="w-full">
              <Link to="/signin">
                <ArrowLeftIcon className="me-2 h-4 w-4 rtl:rotate-180" />
                <span>{t('auth.backToSignIn')}</span>
              </Link>
            </Button>
          </CardContent>
        ) : null}
      </Card>
    </div>
  );
}
