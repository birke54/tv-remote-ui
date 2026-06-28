import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import type { LogicalDevice } from "../types";

interface Props {
  onConnected: (device: LogicalDevice) => void;
}

export function ConnectScreen({ onConnected }: Props) {
  const [devices, setDevices] = useState<LogicalDevice[]>([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setDevices(await api.listTvs());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const connect = async (device: LogicalDevice) => {
    setConnecting(device.host);
    setError(null);
    try {
      await api.connect(device.host);
      onConnected(device);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setConnecting(null);
    }
  };

  return (
    <div className="screen connect">
      <header className="screen-header">
        <h1>Pick a TV</h1>
        <button className="text-btn" onClick={() => void refresh()} disabled={loading}>
          {loading ? "Scanning…" : "Refresh"}
        </button>
      </header>

      {error && <p className="error">{error}</p>}

      {!loading && devices.length === 0 && !error && (
        <p className="muted">
          No TVs found yet. Make sure device-gateway is running and discovery has
          had a moment to find them, then refresh.
        </p>
      )}

      <ul className="device-list">
        {devices.map((d) => (
          <li key={d.host}>
            <button
              className="device-row"
              onClick={() => void connect(d)}
              disabled={connecting !== null}
            >
              <span className="device-name">{d.deviceName || d.host}</span>
              <span className="device-meta">
                {d.manufacturer} · {d.host}
              </span>
              {connecting === d.host && <span className="device-meta">Connecting…</span>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
