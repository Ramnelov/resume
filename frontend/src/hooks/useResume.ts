import { useEffect, useState, useCallback } from "react";

interface ResumeState {
  content: string | null;
  loading: boolean;
  error: string | null;
}

export function useResume() {
  const resumeUrl = import.meta.env.DEV
    ? "/api/resume"
    : `https://${import.meta.env.VITE_FILES_DOMAIN}/${import.meta.env.VITE_RESUME_FILE}`;

  const [state, setState] = useState<ResumeState>({
    content: null,
    loading: true,
    error: null,
  });

  const fetchResume = useCallback(async (signal?: AbortSignal) => {
    try {
      setState((prev) => ({
        ...prev,
        loading: true,
        error: null,
      }));

      const response = await fetch(resumeUrl, {
        signal,
        cache: "no-cache",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch resume");
      }

      const content = await response.text();

      if (!content.trim()) {
        throw new Error("Resume content is empty");
      }

      setState({
        content,
        loading: false,
        error: null,
      });
    } catch (error) {
      if (!signal?.aborted) {
        console.error(error);

        setState((prev) => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : "Failed to fetch resume",
        }));
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchResume(controller.signal);

    return () => controller.abort();
  }, [fetchResume]);

  return {
    ...state,
    fetchResume,
  };
}
