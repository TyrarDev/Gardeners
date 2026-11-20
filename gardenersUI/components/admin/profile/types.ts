export type AdminProfileTabId =
  | "personal"
  | "security"
  | "login_methods"
  | "devices"
  | "privacy"
  | "notifications";

export interface AdminEditableProfileData {
  fullName: string;
  gender: string;
  phoneNumber: string;
  avatarUrl: string;
}

export type AdminEditableFieldType = "fullName" | "gender" | "phoneNumber" | "avatar";

