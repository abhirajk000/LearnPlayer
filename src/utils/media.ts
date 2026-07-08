/** Pause all media without tearing down sources (safe for overlays like quiz). */
export function pauseActiveMedia(): void {
  document.querySelectorAll("video, audio").forEach((el) => {
    if (!(el instanceof HTMLMediaElement)) return;
    try {
      el.pause();
    } catch {
      // ignore
    }
  });
}

/** Stop every media element in the document (guards against orphaned players in Electron). */
export function pauseAllMediaElements(): void {
  document.querySelectorAll("video, audio").forEach((el) => {
    if (!(el instanceof HTMLMediaElement)) return;
    try {
      el.pause();
      el.removeAttribute("src");
      el.load();
    } catch {
      // ignore teardown errors
    }
  });
}

export async function exitPictureInPictureIfNeeded(): Promise<void> {
  if (document.pictureInPictureElement) {
    try {
      await document.exitPictureInPicture();
    } catch {
      // ignore
    }
  }
}

export async function stopAllPlayback(): Promise<void> {
  await exitPictureInPictureIfNeeded();
  pauseAllMediaElements();
}
