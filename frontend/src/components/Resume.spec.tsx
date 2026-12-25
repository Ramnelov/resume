import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";

import { Resume } from "./Resume";
import { useResume } from "../hooks/useResume";

vi.mock("../hooks/useResume", () => ({
  useResume: vi.fn(),
}));

describe("Resume", () => {
  it("should render resume content successfully", () => {
    vi.mocked(useResume).mockReturnValue({
      content: "# My Test Resume\n\nSoftware Engineer",
      loading: false,
      error: null,
      fetchResume: vi.fn(),
    });

    render(<Resume />);

    expect(screen.getByRole("heading", { name: "My Test Resume" })).toBeInTheDocument();
    expect(screen.getByText("Software Engineer")).toBeInTheDocument();
  });

  it("should display a loading status while loading", () => {
    vi.mocked(useResume).mockReturnValue({
      content: null,
      loading: true,
      error: null,
      fetchResume: vi.fn(),
    });

    render(<Resume />);

    expect(screen.getByRole("status", { name: "Loading resume" })).toBeInTheDocument();
    expect(screen.queryByText("Unable to load resume.")).not.toBeInTheDocument();
  });

  it("should display an error message when loading fails", () => {
    vi.mocked(useResume).mockReturnValue({
      content: null,
      loading: false,
      error: "Failed to fetch resume",
      fetchResume: vi.fn(),
    });

    render(<Resume />);

    expect(screen.getByText("Unable to load resume.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reload page" })).toBeInTheDocument();
    expect(screen.queryByText("Software Engineer")).not.toBeInTheDocument();
  });
});
