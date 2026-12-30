import React from "react";

/** The official artwork preserves the custom KARSTATION K and lettering. */
export default function BrandWordmark({ className = "", decorative = false }) {
  return (
    <span className={`brand-wordmark ${className}`}>
      <img
        src="/assets/karstation-official-wordmark.png"
        width="2048"
        height="453"
        alt={decorative ? "" : "KARSTATION"}
        decoding="async"
      />
    </span>
  );
}
