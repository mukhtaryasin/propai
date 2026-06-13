/**
 * Google Places appends `.pac-container` to document.body. In React, clicking a
 * suggestion blurs the input before the click registers, so selection fails.
 * Calling preventDefault on mousedown/touchstart keeps focus until place_changed fires.
 */
let listenerCount = 0;

function handlePacPointerDown(event: Event) {
  const target = event.target;
  if (target instanceof Element && target.closest(".pac-container")) {
    event.preventDefault();
  }
}

export function enablePacContainerClickFix() {
  if (listenerCount === 0) {
    document.addEventListener("mousedown", handlePacPointerDown);
    document.addEventListener("touchstart", handlePacPointerDown, { passive: false });
  }
  listenerCount += 1;

  return () => {
    listenerCount -= 1;
    if (listenerCount <= 0) {
      listenerCount = 0;
      document.removeEventListener("mousedown", handlePacPointerDown);
      document.removeEventListener("touchstart", handlePacPointerDown);
    }
  };
}
