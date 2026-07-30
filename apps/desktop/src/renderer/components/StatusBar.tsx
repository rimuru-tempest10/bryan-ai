import React, { useEffect, useState } from 'react';

interface Status {
  ollamaReady:  boolean;
  memoryReady:  boolean;
  pluginsReady: boolean;
}

function Dot({ ready, label }: { ready: boolean; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={`
        w-1.5 h-1.5 rounded-full
        ${ready ? 'bg-success' : 'bg-text-faint'}
      `} />
      <span className="text-[10px] text-text-faint">{label}</span>
    </div>
  );
}

export function StatusBar({ activeMode }: { activeMode: string }) {
  const [status, setStatus] = useState<Status>({
    ollamaReady:  false,
    memoryReady:  false,
    pluginsReady: false,
  });

  useEffect(() => {
    const unsub = window.bryan.onStatusUpdate((payload) => {
      setStatus(payload as Status);
    });
    return unsub;
  }, []);

  return (
    <footer className="
      flex items-center justify-between
      px-4 py-1.5
      bg-bg-panel border-t border-border
      select-none
    ">
      <div className="flex items-center gap-4">
        <Dot ready={status.ollamaReady}  label="Ollama" />
        <Dot ready={status.memoryReady}  label="Memory" />
        <Dot ready={status.pluginsReady} label="Plugins" />
      </div>

      <div className="flex items-center gap-2">
        <span className="text-[10px] text-text-faint capitalize">{activeMode} mode</span>
      </div>
    </footer>
  );
}
