import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import type { App, LogicalDevice, RemoteKey } from "../types";

interface Props {
  device: LogicalDevice;
  onDisconnect: () => void;
}

// Short glyph/label for each key, used when the backend reports it as supported.
const KEY_LABEL: Record<RemoteKey, string> = {
  POWER: "⏻",
  HOME: "Home",
  BACK: "Back",
  MENU: "Menu",
  UP: "▲",
  DOWN: "▼",
  LEFT: "◀",
  RIGHT: "▶",
  OK: "OK",
  VOLUME_UP: "Vol +",
  VOLUME_DOWN: "Vol −",
  MUTE: "Mute",
  CHANNEL_UP: "Ch +",
  CHANNEL_DOWN: "Ch −",
  PLAY: "▶︎",
  PAUSE: "⏸",
  STOP: "⏹",
  REWIND: "⏪",
  FAST_FORWARD: "⏩",
  INPUT_SOURCE: "Source",
};

export function RemoteScreen({ device, onDisconnect }: Props) {
  const [keys, setKeys] = useState<Set<RemoteKey>>(new Set());
  const [apps, setApps] = useState<App[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [supported, appList] = await Promise.all([
          api.supportedKeys(device.host),
          api.listApps(device.host).catch(() => [] as App[]),
        ]);
        if (cancelled) return;
        setKeys(new Set(supported));
        setApps(appList);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [device.host]);

  const press = useCallback(
    async (key: RemoteKey) => {
      setError(null);
      if ("vibrate" in navigator) navigator.vibrate?.(10);
      try {
        await api.pressKey(device.host, key);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    },
    [device.host],
  );

  const openApp = useCallback(
    async (app: App) => {
      setError(null);
      try {
        await api.openApp(device.host, app.name);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    },
    [device.host],
  );

  const has = (k: RemoteKey) => keys.has(k);

  // A button that only renders if the active TV supports that key.
  const Key = ({ k, className }: { k: RemoteKey; className?: string }) =>
    has(k) ? (
      <button className={`key ${className ?? ""}`} onClick={() => void press(k)}>
        {KEY_LABEL[k]}
      </button>
    ) : (
      <span className={`key key-placeholder ${className ?? ""}`} aria-hidden />
    );

  return (
    <div className="screen remote">
      <header className="screen-header">
        <button className="text-btn" onClick={onDisconnect}>
          ‹ TVs
        </button>
        <span className="device-title">{device.deviceName || device.host}</span>
        <span className="spacer" />
        {has("POWER") && (
          <button className="power-btn" onClick={() => void press("POWER")}>
            {KEY_LABEL.POWER}
          </button>
        )}
      </header>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading remote…</p>}

      {/* Top row: nav */}
      <div className="row">
        <Key k="BACK" />
        <Key k="HOME" />
        <Key k="MENU" />
      </div>

      {/* D-pad */}
      {(has("UP") || has("DOWN") || has("LEFT") || has("RIGHT") || has("OK")) && (
        <div className="dpad">
          <div />
          <Key k="UP" />
          <div />
          <Key k="LEFT" />
          <Key k="OK" className="ok" />
          <Key k="RIGHT" />
          <div />
          <Key k="DOWN" />
          <div />
        </div>
      )}

      {/* Volume + channel */}
      <div className="row">
        <Key k="VOLUME_DOWN" />
        <Key k="MUTE" />
        <Key k="VOLUME_UP" />
      </div>
      {(has("CHANNEL_DOWN") || has("CHANNEL_UP") || has("INPUT_SOURCE")) && (
        <div className="row">
          <Key k="CHANNEL_DOWN" />
          <Key k="INPUT_SOURCE" />
          <Key k="CHANNEL_UP" />
        </div>
      )}

      {/* Playback */}
      {(has("REWIND") ||
        has("PLAY") ||
        has("PAUSE") ||
        has("STOP") ||
        has("FAST_FORWARD")) && (
        <div className="row playback">
          <Key k="REWIND" />
          <Key k="PLAY" />
          <Key k="PAUSE" />
          <Key k="STOP" />
          <Key k="FAST_FORWARD" />
        </div>
      )}

      {/* Apps */}
      {apps.length > 0 && (
        <section className="apps">
          <h2>Apps</h2>
          <div className="app-grid">
            {apps.map((app) => (
              <button
                key={app.appId || app.name}
                className="app-tile"
                onClick={() => void openApp(app)}
              >
                {app.name}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
