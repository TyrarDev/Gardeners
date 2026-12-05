export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: string;
  roleDisplayName?: string;
  canAccessAdmin?: boolean;
  permissions?: string[];
  avatarUrl?: string | null;
  address?: string | null;
  isEmailVerified: boolean;
  twoStep?: boolean;
}

export interface AuthResult {
  success: boolean;
  message: string;
  token?: string | null;
  requiresActivation?: boolean;
  isAccountDisabled?: boolean;
  email?: string | null;
  user?: UserProfile | null;
}

export interface LoginPayload {
  usernameOrEmail: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
}

export interface VerifyEmailPayload {
  email: string;
  code: string;
}

export interface ResendCodePayload {
  email: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  code: string;
  newPassword: string;
  confirmPassword: string;
  revokeOtherDevices?: boolean;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  revokeOtherDevices?: boolean;
}

export interface SocialLoginPayload {
  provider: string;
  token: string;
  email?: string;
  fullName?: string;
  avatarUrl?: string;
}

export interface AuthStore {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isLoggingOut?: boolean;
  authBanner: string;

  isUserNavOpen: boolean;
  setUserNavOpen: (open: boolean) => void;

  isLogoutModalOpen: boolean;
  setLogoutModalOpen: (open: boolean) => void;

  setAuthBanner: (url: string) => void;
  initAuth: () => Promise<void>;
  fetchAuthBanner: () => Promise<string>;
  login: (payload: LoginPayload) => Promise<{ status: number; data: AuthResult }>;
  register: (payload: RegisterPayload) => Promise<{ status: number; data: AuthResult }>;
  verifyEmail: (payload: VerifyEmailPayload) => Promise<{ status: number; data: AuthResult }>;
  resendCode: (payload: ResendCodePayload) => Promise<{ status: number; data: AuthResult }>;
  forgotPassword: (payload: ForgotPasswordPayload) => Promise<{ status: number; data: AuthResult }>;
  resetPassword: (payload: ResetPasswordPayload) => Promise<{ status: number; data: AuthResult }>;
  changePassword: (payload: ChangePasswordPayload) => Promise<{ status: number; data: AuthResult }>;
  socialLogin: (payload: SocialLoginPayload) => Promise<{ status: number; data: AuthResult }>;
  getMe: () => Promise<UserProfile | null>;
  logout: () => Promise<void>;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  disableAccount: () => Promise<{ status: number; data: AuthResult }>;
  sendUnlockOtp: (email: string) => Promise<{ status: number; data: AuthResult }>;
  unlockAccount: (payload: VerifyEmailPayload) => Promise<{ status: number; data: AuthResult }>;
  refreshToken: () => Promise<boolean>;
}

export interface SecuritySessionStatus {
  isActive: boolean;
  expiresAt: string | null;
  remainingMinutes: number;
  email: string;
  maskedEmail: string;
  demoCode?: string;
}

export interface VerifySecuritySessionPayload {
  code: string;
}

export interface ToggleTwoStepPayload {
  enabled: boolean;
}
