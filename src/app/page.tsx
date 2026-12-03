"use client";

import { useState } from "react";

export default function Home() {
  const [showV2, setShowV2] = useState(false);

  return (
    <main style={{ position: "fixed", inset: 0, overflow: "hidden", background: "#0b1120" }}>
      <iframe
        title="CyberPath - Original learning platform"
        src="/legacy/index.html"
        style={{ display: "block", width: "100%", height: "100%", border: 0 }}
        allow="clipboard-write"
      />
      <a
        href="/dashboard"
        onMouseEnter={() => setShowV2(true)}
        onMouseLeave={() => setShowV2(false)}
        style={{
          position: "fixed",
          zIndex: 50,
          left: 16,
          bottom: 16,
          display: "inline-flex",
          alignItems: "center",
          gap: 9,
          padding: "11px 16px",
          borderRadius: 14,
          color: "#eaf7ff",
          background: "linear-gradient(135deg,#087ca8,#155eef)",
          border: "1px solid rgba(125,211,252,.35)",
          boxShadow: "0 10px 35px rgba(0,0,0,.3)",
          textDecoration: "none",
          fontSize: 13,
          fontWeight: 700,
          fontFamily: "Arial,sans-serif"
        }}
        aria-label="Open CyberPath 2.0 dashboard"
      >
        <span aria-hidden="true">✦</span>
        CyberPath 2.0
        <span aria-hidden="true">↗</span>
      </a>
    </main>
  );
}
