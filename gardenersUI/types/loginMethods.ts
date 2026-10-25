export interface SocialAccountStatus {
  isLinked: boolean;
  id?: string;
  emailOrName?: string;
}

export interface PasskeyItem {
  id: string;
  credentialId: string;
  deviceName: string;
  createdAt: string;
}

export interface LoginMethodsResult {
  hasPassword: boolean;
  google: SocialAccountStatus;
  facebook: SocialAccountStatus;
  zalo: SocialAccountStatus;
  passkeys: PasskeyItem[];
}
