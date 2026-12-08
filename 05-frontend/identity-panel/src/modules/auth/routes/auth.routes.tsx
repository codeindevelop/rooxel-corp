'use client';

import type { RouteConfig, RouteGroup } from '@/routes/types';
import { ForgotPasswordView } from '../views/ForgotPasswordView';
import { MFASetupView } from '../views/MFASetupView';
import { OAuthCallbackView } from '../views/OAuthCallbackView';
import { ResetPasswordView } from '../views/ResetPasswordView';
import { SignInView } from '../views/SignInView';
import { SignUpView } from '../views/SignUpView';
import { VerifyEmailView } from '../views/VerifyEmailView';

export const authRoutes: RouteConfig[] = [
  {
    path: '/signin',
    element: <SignInView />,
    id: 'auth.signin',
    label: 'auth.signIn',
    layout: 'auth',
    isPublicOnly: true,
    meta: {
      title: 'auth.signIn',
      description: 'auth.signInDescription',
    },
  },
  {
    path: '/signup',
    element: <SignUpView />,
    id: 'auth.signup',
    label: 'auth.signUp',
    layout: 'auth',
    isPublicOnly: true,
    meta: {
      title: 'auth.signUp',
      description: 'auth.signUpDescription',
    },
  },
  {
    path: '/forgot-password',
    element: <ForgotPasswordView />,
    id: 'auth.forgot-password',
    label: 'auth.forgotPassword',
    layout: 'auth',
    isPublicOnly: true,
    meta: {
      title: 'auth.forgotPassword',
      description: 'auth.forgotPasswordDescription',
    },
  },
  {
    path: '/reset-password',
    element: <ResetPasswordView />,
    id: 'auth.reset-password',
    label: 'auth.resetPassword',
    layout: 'auth',
    isPublicOnly: true,
    meta: {
      title: 'auth.resetPassword',
      description: 'auth.resetPasswordDescription',
    },
  },
  {
    path: '/verify-email',
    element: <VerifyEmailView />,
    id: 'auth.verify-email',
    label: 'auth.verifyEmail',
    layout: 'auth',
    meta: {
      title: 'auth.verifyEmail',
      description: 'auth.verifyEmailDescription',
    },
  },
  {
    path: '/auth/oauth/callback',
    element: <OAuthCallbackView />,
    id: 'auth.oauth-callback',
    label: 'auth.oauthCallbackTitle',
    layout: 'auth',
    meta: {
      title: 'auth.oauthCallbackTitle',
      description: 'auth.oauthCallbackDescription',
    },
  },
  {
    path: '/mfa-setup',
    element: <MFASetupView />,
    id: 'auth.mfa-setup',
    label: 'auth.setupMfa',
    layout: 'auth',
    requiresAuth: true,
    meta: {
      title: 'auth.setupMfa',
      description: 'auth.setupMfaDescription',
    },
  },
];

export const authRouteGroup: RouteGroup = {
  id: 'auth',
  title: 'auth.title',
  routes: authRoutes,
  order: 0,
};