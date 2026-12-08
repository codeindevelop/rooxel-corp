export { ProfileView } from './views/ProfileView';
export { profileRoutes, profileRouteGroup } from './routes/profile.routes';
export { useProfile } from './hooks/use-profile';
export { useUpdateProfile, useResendVerificationEmail } from './hooks/use-update-profile';
export { useAvatarActions } from './hooks/use-avatar';
export { profileApi } from './api/profile.api';
export type { ProfileFormData, UpdateProfilePayload, ProfileTab } from './types/profile.types';