const mode = (import.meta.env.VITE_API_MODE as string | undefined) ?? "mock";
export const env = {
  apiBaseUrl: ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "/api").replace(/\/$/, ""),
  // Mock data can never be enabled in a production build.
  useMock: !import.meta.env.PROD && mode === "mock",
};
