import React, { useEffect, useState } from 'react';

interface ConfirmRequest {
  actionId:    string;
  description: string;
  risk:        'safe' | 'medium' | 'high' | 'critical';
}

const RISK_STYLES = {
  safe:     { bar: 'bg-success',  label: 'Safe',     text: 'text-success'  },
  medium:   { bar: 'bg-warning',  label: 'Medium',   text: 'text-warning'  },
  high:     { bar: 'bg-danger',   label: 'High',     text: 'text-danger'   },
  critical: { bar: 'bg-danger',   label: 'Critical', text: 'text-danger'   },
};

export function ConfirmationDialog() {
  const [request, setRequest] = useState<ConfirmRequest | null>(null);

  useEffect(() => {
    const unsub = window.bryan.onConfirmRequest((payload) => {
      setRequest(payload as ConfirmRequest);
    });
    return unsub;
  }, []);

  if (!request) return null;

  const style = RISK_STYLES[request.risk];

  function respond(approved: boolean) {
    if (!request) return;
    window.bryan.confirmResult({ actionId: request.actionId, approved });
    setRequest(null);
  }

  return (
    /* Backdrop */
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="
        w-full max-w-md mx-4
        bg-bg-panel border border-border rounded-xl
        shadow-panel overflow-hidden
        animate-in fade-in slide-in-from-bottom-4 duration-200
      ">
        {/* Risk colour bar */}
        <div className={`h-1 w-full ${style.bar}`} />

        <div className="p-6">
          {/* Header */}
          <div className="flex items-center gap-3 mb-4">
            <div className={`
              w-8 h-8 rounded-full flex items-center justify-center
              ${request.risk === 'high' || request.risk === 'critical'
                ? 'bg-danger/15' : 'bg-warning/15'}
            `}>
              <span className="text-base">
                {request.risk === 'critical' ? '⛔' :
                 request.risk === 'high'     ? '⚠️' : '❓'}
              </span>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-text-faint">
                Confirmation Required
              </p>
              <p className={`text-sm font-semibold ${style.text}`}>
                {style.label} Risk Action
              </p>
            </div>
          </div>

          {/* Description */}
          <p className="text-text-base text-sm leading-relaxed mb-6">
            {request.description}
          </p>

          {/* Constitution reminder for high/critical */}
          {(request.risk === 'high' || request.risk === 'critical') && (
            <p className="text-xs text-text-faint mb-4 border border-border rounded-md p-3">
              Bryan AI will not proceed without your explicit approval.
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <button
              onClick={() => respond(false)}
              className="
                px-4 py-2 rounded-lg text-sm font-medium
                bg-bg-hover text-text-muted
                hover:bg-border hover:text-text-base
                transition-colors duration-100
              "
            >
              Cancel
            </button>
            <button
              onClick={() => respond(true)}
              className="
                px-4 py-2 rounded-lg text-sm font-medium
                bg-accent text-bg-base
                hover:bg-accent-dim
                transition-colors duration-100
              "
            >
              {request.risk === 'critical' ? 'I understand, proceed' : 'Proceed'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
