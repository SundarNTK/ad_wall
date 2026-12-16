"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Every new page opens at the top. Back/forward keeps the browser's remembered position. */
export function ScrollTop() {
  const pathname = usePathname();
  const last = useRef(pathname);
  const history = useRef(false);

  useEffect(() => {
    const onPop = () => { history.current = true; };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    if (history.current) { history.current = false; return; }
    if (window.location.hash) return;
    const top = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    top();
    // once more after the new content has been laid out (the loading screen is shorter than the page)
    const frame = requestAnimationFrame(top);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
