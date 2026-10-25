export type ProfileTabId =
  | "personal"
  | "security"
  | "login_methods"
  | "devices"
  | "privacy"
  | "my_garden"
  | "billing"
  | "notifications";

export interface ProfileNavigationItem {
  id: ProfileTabId;
  label: string;
  iconName: "user" | "lock" | "login_methods" | "devices" | "shield" | "sprout" | "receipt" | "bell";
  badge?: string;
}

export interface ProfileNavigationGroup {
  groupTitle: string;
  items: ProfileNavigationItem[];
}

export interface EditableProfileData {
  fullName: string;
  gender: string;
  phoneNumber: string;
  avatarUrl: string;
}

export type EditableFieldType = "fullName" | "gender" | "phoneNumber" | "avatar";
