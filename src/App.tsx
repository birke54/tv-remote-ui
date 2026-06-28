import { useState } from "react";
import type { LogicalDevice } from "./types";
import { ConnectScreen } from "./components/ConnectScreen";
import { RemoteScreen } from "./components/RemoteScreen";

export default function App() {
  const [device, setDevice] = useState<LogicalDevice | null>(null);

  return (
    <div className="app">
      {device ? (
        <RemoteScreen device={device} onDisconnect={() => setDevice(null)} />
      ) : (
        <ConnectScreen onConnected={setDevice} />
      )}
    </div>
  );
}
