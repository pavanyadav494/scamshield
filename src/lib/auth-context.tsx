import { createContext, useContext } from "react";

export interface SessionUser {
  id: string;
  email: string;
  username: string;
}

// Filled by the single auth listener in src/routes/__root.tsx.
export const AuthContext = createContext<{ user: SessionUser | null; ready: boolean }>({
  user: null,
  ready: false,
});

export function useSessionUser() {
  return useContext(AuthContext);
}
