export interface DeviceSession {
  sessionId: string;
  preToken: string;
  deviceName: string;
  deviceType: "desktop" | "mobile" | "tablet" | string;
  browser: string;
  operatingSystem: string;
  ipAddress: string;
  location: string;
  createdAt: string;
  lastActiveAt: string;
  isCurrentDevice: boolean;
  isRevoked: boolean;
}

export interface SessionStatusResult {
  isValid: boolean;
  isRevoked: boolean;
  message: string;
}
