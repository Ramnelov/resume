import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";

import Resume from "./Resume";
import useResume from "../hooks/useResume";

vi.mock("../hooks/useResume");

describe("Resume", () => {
  it("renders resume content successfully", () => {
    vi.mocked(useResume).mockReturnValue({
      content: "# My Test Resume\n\nSoftware Engineer",
      loading: false,
      error: false,
    });

    render(<Resume />);

    expect(screen.getByRole("heading", { name: "My Test Resume" })).toBeInTheDocument();

    expect(screen.getByText("Software Engineer")).toBeInTheDocument();
  });

  it("displays a loading spinner while loading", () => {
    vi.mocked(useResume).mockReturnValue({
      content: undefined,
      loading: true,
      error: false,
    });

    render(<Resume />);

    expect(document.querySelector(".resume-spinner")).toBeInTheDocument();
    expect(screen.queryByText("Unable to load resume.")).not.toBeInTheDocument();
  });

  it("displays an error message when loading fails", () => {
    vi.mocked(useResume).mockReturnValue({
      content: undefined,
      loading: false,
      error: true,
    });

    render(<Resume />);

    expect(screen.getByText("Unable to load resume.")).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Reload page" })).toBeInTheDocument();

    expect(screen.queryByText("Software Engineer")).not.toBeInTheDocument();
  });
});
