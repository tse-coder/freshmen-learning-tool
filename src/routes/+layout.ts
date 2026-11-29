// The app runs inside Telegram and depends on the client-side SDK (theme,
// back button, main button), so render on the client only. Server load
// functions (e.g. the admin guard) still run.
export const ssr = false;
