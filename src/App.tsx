import {useEffect, useState} from "react";
import type { LogicalDevice } from "./types";
import { ConnectScreen } from "./components/ConnectScreen";
import { RemoteScreen } from "./components/RemoteScreen";
import {api} from "./api.ts";

export default function App() {
  const [device, setDevice] = useState<LogicalDevice | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Persist device state
  useEffect(() => {
    if (device) {
      localStorage.setItem("connectedDevice", JSON.stringify(device));
    }
  }, [device]);

  // Rehydrate on mount
  useEffect(() => {
    const savedDevice = localStorage.getItem("connectedDevice");
    if (!savedDevice) {
      setIsLoading(false);
      return
    }
    (async () => {
      try {
        const parsed = JSON.parse(savedDevice) as LogicalDevice;
        await api.connect(parsed.host); // Reconnect to the saved device
        setDevice(parsed);
      } catch (e) {
        console.error("Failed to restore saved device", e);
        localStorage.removeItem("connectedDevice"); // Drop the bad/stale entry
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  if (isLoading) {
    return <div className="App">Loading...</div>;
  }

  return (
    <div className="app">
      {device ? (
        <RemoteScreen device={device} onDisconnect={() => {
          setDevice(null);
          localStorage.removeItem("connectedDevice");
        }} />
      ) : (
        <ConnectScreen onConnected={setDevice} />
      )}
    </div>
  );
}
