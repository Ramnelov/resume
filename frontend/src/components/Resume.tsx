import ReactMarkdown from "react-markdown";
import { CircleAlert, RotateCw } from "lucide-react";
import { useResume } from "../hooks/useResume";
import { Skeleton } from "./ui/skeleton";
import { Button } from "./ui/button";

function ResumeLoading() {
  return (
    <div className="resume-status" role="status" aria-label="Loading resume">
      <Skeleton className="resume-spinner" />
    </div>
  );
}

function ResumeError() {
  return (
    <div className="resume-error" role="alert">
      <div className="resume-error-icon" aria-hidden="true">
        <CircleAlert />
      </div>
      <h1>Unable to load resume.</h1>
      <p>Something went wrong while fetching the resume.</p>
      <Button
        variant="outline"
        className="resume-error-action"
        onClick={() => window.location.reload()}
      >
        <RotateCw aria-hidden="true" />
        Reload page
      </Button>
    </div>
  );
}

export function Resume() {
  const { content, loading, error } = useResume();

  return (
    <main className="resume">
      {loading ? (
        <ResumeLoading />
      ) : error ? (
        <ResumeError />
      ) : (
        <div className="resume-content">
          <ReactMarkdown
            components={{
              a: ({ href, children }) => (
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {children}
                </a>
              ),
            }}
          >
            {content ?? ""}
          </ReactMarkdown>
        </div>
      )}
    </main>
  );
}
