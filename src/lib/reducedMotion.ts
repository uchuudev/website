export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

// Browser-only: call from onMount. Invokes `onChange` immediately with the current preference
// and again whenever it changes; returns a cleanup that removes the listener.
export function watchReducedMotion(onChange: (reduce: boolean) => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    onChange(false);
    return () => {};
  }

  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  const handleChange = (event: MediaQueryListEvent) => onChange(event.matches);

  onChange(query.matches);
  query.addEventListener("change", handleChange);

  return () => {
    query.removeEventListener("change", handleChange);
  };
}
