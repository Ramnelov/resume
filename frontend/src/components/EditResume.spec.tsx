import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { EditResume } from "./EditResume";
import { useEditResume } from "../hooks/useEditResume";

vi.mock("../hooks/useEditResume", () => ({
  useEditResume: vi.fn(),
}));

describe("EditResume", () => {
  beforeEach(() => {
    vi.mocked(useEditResume).mockReturnValue({
      content: "# Published resume",
      loading: false,
      saving: false,
      error: null,
      fetchResume: vi.fn(),
      updateResume: vi.fn(),
      clearError: vi.fn(),
    });
  });

  it("should display a loading state while loading", () => {
    vi.mocked(useEditResume).mockReturnValue({
      content: null,
      loading: true,
      saving: false,
      error: null,
      fetchResume: vi.fn(),
      updateResume: vi.fn(),
      clearError: vi.fn(),
    });

    render(<EditResume />);

    expect(screen.getByRole("status", { name: "Loading resume" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Resume Markdown content" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Preview draft" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Reset draft" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Update resume" })).toBeDisabled();
  });

  it("should display an error message when loading fails", () => {
    const fetchResume = vi.fn();
    vi.mocked(useEditResume).mockReturnValue({
      content: null,
      loading: false,
      saving: false,
      error: "Failed to fetch resume",
      fetchResume,
      updateResume: vi.fn(),
      clearError: vi.fn(),
    });

    render(<EditResume />);

    expect(screen.getByText("Unable to load resume")).toBeInTheDocument();
    expect(screen.getByText("Failed to fetch resume")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Resume Markdown content" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Preview draft" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Reset draft" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Update resume" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Refetch resume" }));
    expect(fetchResume).toHaveBeenCalledOnce();
  });

  it("should render the published resume content in the editor", () => {
    render(<EditResume />);

    expect(screen.getByRole("textbox", { name: "Resume Markdown content" })).toHaveValue(
      "# Published resume",
    );
    expect(screen.getByRole("button", { name: "Update resume" })).toBeDisabled();
  });

  it("should track unsaved changes", () => {
    render(<EditResume />);

    fireEvent.change(screen.getByRole("textbox", { name: "Resume Markdown content" }), {
      target: { value: "# Draft version\n\nA new summary." },
    });

    expect(screen.getByRole("button", { name: "Update resume" })).toBeEnabled();
  });

  it("should preview the current draft without publishing it", () => {
    render(<EditResume />);

    fireEvent.change(screen.getByRole("textbox", { name: "Resume Markdown content" }), {
      target: { value: "# Draft version\n\nA new summary." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Preview draft" }));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Draft version" })).toBeInTheDocument();
    expect(screen.getByText("A new summary.")).toBeInTheDocument();

    const previewContent = screen.getByRole("dialog").querySelector(".edit-resume-preview-content");
    expect(previewContent).not.toBeNull();
    if (previewContent) previewContent.scrollTop = 240;
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    fireEvent.click(screen.getByRole("button", { name: "Preview draft" }));

    expect(
      screen.getByRole("dialog").querySelector(".edit-resume-preview-content")?.scrollTop,
    ).toBe(0);
  });

  it("should reset the draft to the published resume", () => {
    render(<EditResume />);
    const editor = screen.getByRole("textbox", { name: "Resume Markdown content" });

    fireEvent.change(editor, {
      target: { value: "# Draft version" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset draft" }));

    expect(editor).toHaveValue("# Published resume");
    expect(screen.getByRole("button", { name: "Update resume" })).toBeDisabled();
  });

  it("should publish confirmed changes", async () => {
    const updateResume = vi.fn().mockResolvedValue(true);

    vi.mocked(useEditResume).mockReturnValue({
      content: "# Published resume",
      loading: false,
      saving: false,
      error: null,
      fetchResume: vi.fn(),
      updateResume,
      clearError: vi.fn(),
    });

    render(<EditResume />);

    fireEvent.change(screen.getByRole("textbox", { name: "Resume Markdown content" }), {
      target: { value: "# Updated resume" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Update resume" }));

    expect(screen.getByText("Publish changes?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Confirm update" }));

    await waitFor(() => {
      expect(updateResume).toHaveBeenCalledWith("# Updated resume");
    });
    expect(await screen.findByText("Resume updated")).toBeInTheDocument();
  });

  it("should display an update error", () => {
    vi.mocked(useEditResume).mockReturnValue({
      content: "# Published resume",
      loading: false,
      saving: false,
      error: "Failed to update resume",
      fetchResume: vi.fn(),
      updateResume: vi.fn(),
      clearError: vi.fn(),
    });

    render(<EditResume />);

    expect(screen.getByText("Update failed")).toBeInTheDocument();
    expect(screen.getByText("Failed to update resume")).toBeInTheDocument();
  });
});
