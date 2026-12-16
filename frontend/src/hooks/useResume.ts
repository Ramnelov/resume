import { useEffect, useState } from "react";

const RESUME_URL = import.meta.env.VITE_RESUME_URL;

export default function useResume() {
  const [content, setContent] = useState<string>();
  const [error, setError] = useState(false);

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

        setContent(text);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(error);
          setError(true);
        }
      }
    }

    fetchResume();
    return () => controller.abort();
  }, []);

  return { content, loading: content === undefined && !error, error };
}
