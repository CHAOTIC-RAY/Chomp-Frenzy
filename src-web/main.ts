import { ChompGame } from "./game";

function boot(): void {
  const canvas = document.getElementById("game-canvas") as HTMLCanvasElement | null;
  const uiRoot = document.getElementById("ui-root");
  const fsBtn = document.getElementById("fs-btn");

  if (!canvas || !uiRoot) {
    console.error("Missing CHOMP mount elements");
    return;
  }

  if (fsBtn) {
    fsBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      try {
        await document.documentElement.requestFullscreen();
        if (screen.orientation && "lock" in screen.orientation) {
          await (screen.orientation as unknown as { lock: (o: string) => Promise<void> }).lock("landscape");
        }
      } catch {
        // ignore fullscreen rejection
      }
      fsBtn.classList.add("hidden");
    });
  }

  new ChompGame(canvas, uiRoot);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
