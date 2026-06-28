// Mirrors the backend's lan.citadel.device_gateway control/discovery records.

/** Brand-neutral remote keys — matches the backend RemoteKey enum exactly. */
export type RemoteKey =
  | "POWER"
  | "HOME"
  | "BACK"
  | "MENU"
  | "UP"
  | "DOWN"
  | "LEFT"
  | "RIGHT"
  | "OK"
  | "VOLUME_UP"
  | "VOLUME_DOWN"
  | "MUTE"
  | "CHANNEL_UP"
  | "CHANNEL_DOWN"
  | "PLAY"
  | "PAUSE"
  | "STOP"
  | "REWIND"
  | "FAST_FORWARD"
  | "INPUT_SOURCE";

/** A discovered device (LogicalDevice). The `host` is the key used in API paths. */
export interface LogicalDevice {
  host: string;
  deviceName: string;
  manufacturer: string;
  deviceType: string;
}

/** A launchable app on a device (App). */
export interface App {
  appId: string;
  name: string;
}
