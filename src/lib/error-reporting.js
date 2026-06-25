function reportError(error, context = {}) {
  if (typeof window === "undefined") return;
  console.error("[ErrorBoundary]", error, context);
}
export { reportError };
