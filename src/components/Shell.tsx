"use client";
import { MotionConfig } from "framer-motion";
import { CartDrawer } from "./Cart";
import { CapToss } from "./CapToss";
import { Footer } from "./Footer";
import { Nav } from "./Nav";
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="btn btn-ivory fixed left-3 top-3 z-[90] -translate-y-24 focus:translate-y-0">Skip to content</a>
      <Nav /><main id="main" tabIndex={-1} className="outline-none">{children}</main><Footer /><CartDrawer /><CapToss />
    </MotionConfig>
  );
}
/** Short entrance on every route. It never waits for the old page to leave, so navigation stays instant. */
