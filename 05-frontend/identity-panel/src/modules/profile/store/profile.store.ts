import { create } from 'zustand';
import type { ProfileTab } from '../types/profile.types';

interface ProfileUiState {
  activeTab: ProfileTab;
  setActiveTab: (tab: ProfileTab) => void;
}

export const useProfileStore = create<ProfileUiState>((set) => ({
  activeTab: 'personal',
  setActiveTab: (activeTab) => set({ activeTab }),
}));
