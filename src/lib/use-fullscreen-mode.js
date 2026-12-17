"use client";

import { useState, useEffect, useCallback } from "react";

/**
 * Univerzalni hook za upravljanje Fullscreen načinom rada na tabelama i stranicama.
 * Usklađeno sa standardom u .agents/rules/web-ui.md (praćenje fullscreenchange događaja
 * i fallback na aplikativni event 'app-fullscreen-toggle').
 */
export function useFullscreenMode() {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement
          .requestFullscreen()
          .then(() => setIsFullscreen(true))
          .catch(() => {
            window.dispatchEvent(new CustomEvent("app-fullscreen-toggle", { detail: true }));
            setIsFullscreen(true);
          });
      } else {
        window.dispatchEvent(new CustomEvent("app-fullscreen-toggle", { detail: true }));
        setIsFullscreen(true);
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen()
          .then(() => setIsFullscreen(false))
          .catch(() => {
            window.dispatchEvent(new CustomEvent("app-fullscreen-toggle", { detail: false }));
            setIsFullscreen(false);
          });
      } else {
        window.dispatchEvent(new CustomEvent("app-fullscreen-toggle", { detail: false }));
        setIsFullscreen(false);
      }
    }
  }, []);

  return { isFullscreen, toggleFullscreen, setIsFullscreen };
}
