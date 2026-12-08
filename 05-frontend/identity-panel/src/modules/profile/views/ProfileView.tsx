'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { Button } from '@/core/ui/button';
import { Card, CardContent } from '@/core/ui/card';
import { Skeleton } from '@/core/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/core/ui/tabs';
import { DangerTriangleIcon, RefreshIcon, SaveIcon } from '@/core/icons';
import { isApiError } from '@/lib/api';
import { useAvatarActions } from '../hooks/use-avatar';
import { useProfile } from '../hooks/use-profile';
import { useResendVerificationEmail, useUpdateProfile } from '../hooks/use-update-profile';
import { mapProfileFormToPayload, mapUserToProfileFormValues } from '../lib/profile.utils';
import { useProfileStore } from '../store/profile.store';
import { profileSchema, type ProfileFormData, type ProfileTab } from '../types/profile.types';
import { ContactInformationCard } from '../components/ContactInformationCard';
import { LanguagePreferenceCard } from '../components/LanguagePreferenceCard';
import { PersonalInformationForm } from '../components/PersonalInformationForm';
import { ProfileHeader } from '../components/ProfileHeader';
import { SocialLinksForm } from '../components/SocialLinksForm';

export function ProfileView() {
  const { t } = useTranslation();
  const { user, isLoading, isError, error, refetch } = useProfile();
  const updateProfile = useUpdateProfile();
  const resendVerification = useResendVerificationEmail();
  const avatarActions = useAvatarActions();
  const activeTab = useProfileStore((state) => state.activeTab);
  const setActiveTab = useProfileStore((state) => state.setActiveTab);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isValid },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    mode: 'onChange',
    defaultValues: mapUserToProfileFormValues(user),
  });

  React.useEffect(() => {
    if (user) {
      reset(mapUserToProfileFormValues(user));
    }
  }, [user, reset]);

  const onSubmit = (data: ProfileFormData) => {
    updateProfile.mutate(mapProfileFormToPayload(data));
  };

  if (isLoading && !user) {
    return (
      <div className="space-y-6" data-testid="profile-loading">
        <div className="space-y-2">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-80" />
        </div>
        <div className="grid gap-6 lg:grid-cols-4">
          <Skeleton className="h-96 rounded-xl lg:col-span-1" />
          <Skeleton className="h-[520px] rounded-xl lg:col-span-3" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('navigation.profile')}</h1>
          <p className="text-muted-foreground mt-1">{t('profile.profileDescription')}</p>
        </div>
      </div>

      {isError && (
        <Card className="border-destructive/50">
          <CardContent className="pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <DangerTriangleIcon className="h-5 w-5 text-destructive mt-0.5 shrink-0" aria-hidden />
              <div>
                <p className="font-medium">{t('profile.loadFailed')}</p>
                <p className="text-sm text-muted-foreground">
                  {isApiError(error) ? error.firstMessage : t('errors.unknownError')}
                </p>
              </div>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshIcon className="me-2 h-4 w-4" aria-hidden />
              {t('common.retry')}
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <ProfileHeader
            user={user}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onUploadAvatar={avatarActions.validateAndUpload}
            onRemoveAvatar={avatarActions.removeAvatar}
            isUploading={avatarActions.isUploading}
            isRemoving={avatarActions.isRemoving}
          />
        </div>

        <div className="lg:col-span-3">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
            <Tabs
              value={activeTab}
              onValueChange={(value) => setActiveTab(value as ProfileTab)}
              className="space-y-6"
            >
              <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
                <TabsTrigger value="personal">{t('profile.personalInfo')}</TabsTrigger>
                <TabsTrigger value="contact">{t('profile.contactInfo')}</TabsTrigger>
                <TabsTrigger value="social">{t('profile.socialLinks')}</TabsTrigger>
                <TabsTrigger value="preferences">{t('profile.languagePreference')}</TabsTrigger>
              </TabsList>

              <TabsContent value="personal" className="space-y-6">
                <PersonalInformationForm
                  register={register}
                  errors={errors}
                  username={user?.username}
                  disabled={updateProfile.isPending}
                />
              </TabsContent>

              <TabsContent value="contact" className="space-y-6">
                <ContactInformationCard
                  register={register}
                  errors={errors}
                  email={user?.email}
                  emailVerified={user?.emailVerified}
                  phoneVerified={user?.phoneVerified}
                  onResendVerification={() => resendVerification.mutate()}
                  isResending={resendVerification.isPending}
                  disabled={updateProfile.isPending}
                />
              </TabsContent>

              <TabsContent value="social" className="space-y-6">
                <SocialLinksForm
                  register={register}
                  errors={errors}
                  disabled={updateProfile.isPending}
                />
              </TabsContent>

              <TabsContent value="preferences" className="space-y-6">
                <LanguagePreferenceCard
                  control={control}
                  disabled={updateProfile.isPending}
                />
              </TabsContent>
            </Tabs>

            <div className="flex items-center justify-end gap-4 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => reset(mapUserToProfileFormValues(user))}
                disabled={updateProfile.isPending || !isDirty}
              >
                {t('common.cancel')}
              </Button>
              <Button
                type="submit"
                loading={updateProfile.isPending}
                disabled={!isDirty || !isValid}
              >
                <SaveIcon className="me-2 h-4 w-4" aria-hidden />
                {updateProfile.isPending ? t('common.saving') : t('profile.saveChanges')}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
