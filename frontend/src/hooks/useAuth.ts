import { useEffect, useState } from "react";

export interface User {
  email: string;
  name?: string;
  sub?: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

async function getCurrentUser(): Promise<User> {
  if (import.meta.env.DEV) {
    return {
      email: "you@example.com",
      name: "Local Developer",
    };
  }

  const response = await fetch("/cdn-cgi/access/get-identity");

  if (!response.ok) {
    throw new Error("Failed to fetch user identity");
  }

  return response.json();
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    getCurrentUser()
      .then((user) => {
        setState({
          user,
          loading: false,
          error: null,
        });
      })
      .catch((error: unknown) => {
        setState({
          user: null,
          loading: false,
          error: error instanceof Error ? error.message : "Authentication failed",
        });
      });
  }, []);

  return state;
}
