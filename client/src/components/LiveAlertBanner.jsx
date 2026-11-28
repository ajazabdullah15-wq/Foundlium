import React from 'react';
import { useSocket } from '../context/SocketContext';

export function LiveAlertBanner() {
  const { liveAlert, dismissAlert } = useSocket();
  if (!liveAlert) return null;

  return (
    <div className="live-banner" role="status" aria-live="polite">
      <div className="container live-banner-inner">
        <span>
          <strong>Live Update:</strong> {liveAlert}
        </span>
        <button type="button" onClick={dismissAlert}>
          Dismiss
        </button>
      </div>
    </div>
  );
}
