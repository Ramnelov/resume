import { useEffect, useState } from "react";

const RESUME_URL = import.meta.env.VITE_RESUME_URL;

interface ResumeState {
  content: string | null;
  loading: boolean;
  error: string | null;
}

export function useResume() {
  const [state, setState] = useState<ResumeState>({
    content: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function fetchResume() {
      try {
        const response = await fetch(RESUME_URL, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to fetch resume");
        }

        const text = await response.text();

        if (!text.trim()) {
          throw new Error("Resume content is empty");
        }

        setState({
          content: text,
          loading: false,
          error: null,
        });
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(error);

          setState({
            content: null,
            loading: false,
            error: error instanceof Error ? error.message : "Failed to fetch resume",
          });
        }
      }
    }

    fetchResume();

    return () => controller.abort();
  }, []);

  return state;
}
