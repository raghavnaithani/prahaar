import { create } from "zustand"
import type { AuthState, Officer } from "@types/index"

interface AuthStore extends AuthState {
  setAuthenticated: (state: boolean, officer?: Officer, token?: string) => void
  setBiometricEnabled: (enabled: boolean) => void
  logout: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  isAuthenticated: false,
  officer: null,
  token: null,
  deviceId: "",
  biometricEnabled: false,
  setAuthenticated: (isAuthenticated, officer, token) => set({ isAuthenticated, officer, token }),
  setBiometricEnabled: (biometricEnabled) => set({ biometricEnabled }),
  logout: () =>
    set({
      isAuthenticated: false,
      officer: null,
      token: null,
      biometricEnabled: false,
    }),
}))
