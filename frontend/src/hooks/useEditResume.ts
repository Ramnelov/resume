import { useEffect, useState, useCallback } from "react";

const EXAMPLE_MARKDOWN = `# Welcome to Markdown

This is **bold text** and this is *italic text*.

## Features

- First item
- Second item
- Third item

## Numbered List

1. Step one
2. Step two
3. Step three

## Links

[Visit OpenAI](https://openai.com)

## Code

Inline code: \`console.log("Hello World")\`

## Blockquote

> Markdown makes formatting plain text easy.

## Table

| Name | Age | Role |
|---|---:|---|
| Alice | 28 | Developer |
| Bob | 32 | Designer |

---

**That's it!** Markdown is simple and readable.
`;

interface EditResumeState {
  content: string | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
}

export function useEditResume() {
  const apiDomain = import.meta.env.VITE_API_DOMAIN;
  const resumeUrl = `https://${apiDomain}/resume`;

  const [state, setState] = useState<EditResumeState>({
    content: null,
    loading: true,
    saving: false,
    error: null,
  });

  const fetchResume = useCallback(async (signal?: AbortSignal) => {
    try {
      setState((prev) => ({
        ...prev,
        loading: true,
        error: null,
      }));

      if (import.meta.env.DEV) {
        setState((prev) => ({
          ...prev,
          content: EXAMPLE_MARKDOWN,
          loading: false,
        }));
        return;
      }

      const response = await fetch(resumeUrl, {
        signal,
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch resume");
      }

      const content = await response.text();

      if (!content.trim()) {
        throw new Error("Resume content is empty");
      }

      setState((prev) => ({
        ...prev,
        content,
        loading: false,
        error: null,
      }));
    } catch (error) {
      if (!signal?.aborted) {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : "Failed to fetch resume",
        }));
      }
    }
  }, []);

  const updateResume = useCallback(async (content: string): Promise<boolean> => {
    try {
      setState((prev) => ({
        ...prev,
        saving: true,
        error: null,
      }));

      if (import.meta.env.DEV) {
        setState((prev) => ({
          ...prev,
          content,
          saving: false,
        }));
        return true;
      }

      const response = await fetch(resumeUrl, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
        },
        body: content,
      });

      if (!response.ok) {
        if (response.status === 502) {
          throw new Error(
            "Resume was saved, but the CDN cache could not be refreshed. Please retry the update.",
          );
        }

        throw new Error("Failed to update resume");
      }

      setState((prev) => ({
        ...prev,
        content,
        saving: false,
        error: null,
      }));

      return true;
    } catch (error) {
      setState((prev) => ({
        ...prev,
        saving: false,
        error: error instanceof Error ? error.message : "Failed to update resume",
      }));

      return false;
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchResume(controller.signal);

    return () => controller.abort();
  }, [fetchResume]);

  const clearError = useCallback(() => {
    setState((prev) => ({
      ...prev,
      error: null,
    }));
  }, []);

  return {
    ...state,
    fetchResume,
    updateResume,
    clearError,
  };
}
