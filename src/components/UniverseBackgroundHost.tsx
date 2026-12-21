"use client";

import type React from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const Universe3DScene = dynamic(() => import("@/components/Universe3DScene"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="fixed inset-0 bg-[radial-gradient(ellipse_at_center,#0B0F29_0%,#03040A_70%)]"
    />
  ),
});

export interface UniverseBackgroundHostProps {
  children: React.ReactNode;
}

export function UniverseBackgroundHost({
  children,
}: UniverseBackgroundHostProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <>
      {/* Layer A: Interactive Three.js 3D Universe (portal mode on /, ambient on subpages) */}
      <div
        className={
          isHome
            ? "fixed inset-0 z-10"
            : "pointer-events-none fixed inset-0 z-0"
        }
      >
        <Universe3DScene mode={isHome ? "portal" : "ambient"} />
      </div>

      {/* Layer B: Ambient Readability Scrim (only visible on the 6 subpages, transparent on /) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[5] transition-opacity duration-700 ${
          isHome
            ? "opacity-0"
            : "bg-[radial-gradient(ellipse_at_top,rgba(5,7,20,0.46)_0%,rgba(3,4,10,0.64)_100%)] opacity-100"
        }`}
      />

      {/* Layer C: Page Content Wrapper (passes pointer events through to 3D canvas on /) */}
      <div
        className={
          isHome
            ? "pointer-events-none relative z-20 flex min-h-screen flex-col"
            : "relative z-20 flex min-h-screen flex-col"
        }
      >
        {children}
      </div>
    </>
  );
}

export default UniverseBackgroundHost;
