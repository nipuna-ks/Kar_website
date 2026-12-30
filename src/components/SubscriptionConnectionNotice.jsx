import React, { useEffect, useRef } from "react";

export default function SubscriptionConnectionNotice({ status }) {
  const modal = useRef(null);

  useEffect(() => {
    const dialog = modal.current;
    if (status === "vpn" && dialog && !dialog.open) dialog.showModal();
  }, [status]);

  if (status !== "vpn") return null;

  return (
    <dialog className="connection-dialog" ref={modal} aria-labelledby="connection-dialog-title">
      <h2 id="connection-dialog-title">Turn off your VPN to subscribe</h2>
      <p>This connection was identified as a VPN. Turn it off, then try again.</p>
      <div className="actions">
        <button type="button" className="button outline" onClick={() => modal.current?.close()}>
          Keep browsing
        </button>
        <button type="button" className="button" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    </dialog>
  );
}
