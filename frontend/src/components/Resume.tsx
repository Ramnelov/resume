import ReactMarkdown from "react-markdown";
import { CircleAlert } from "lucide-react";
import { useResume } from "../hooks/useResume";
import { Skeleton } from "./ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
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
    <Alert variant="destructive" className="resume-error">
      <CircleAlert aria-hidden="true" />
      <AlertTitle>Unable to load resume.</AlertTitle>
      <AlertDescription>
        <p className="resume-error-message">Something went wrong while fetching the resume.</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Reload page
        </Button>
      </AlertDescription>
    </Alert>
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
