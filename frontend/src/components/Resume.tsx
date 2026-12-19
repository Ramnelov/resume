import ReactMarkdown from "react-markdown";
import { useResume } from "../hooks/useResume";

function ResumeLoading() {
  return (
    <div className="resume-status">
      <div className="resume-spinner" />
    </div>
  );
}

function ResumeError() {
  return (
    <div className="resume-error">
      <div className="resume-error-icon">!</div>
      <p className="resume-error-message">Unable to load resume.</p>
      <button type="button" className="resume-reload" onClick={() => window.location.reload()}>
        Reload page
      </button>
    </div>
  );
}

export function Resume() {
  const { content, loading, error } = useResume();

  if (loading) {
    return <ResumeLoading />;
  }

  if (error) {
    return <ResumeError />;
  }

  return (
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
  );
}
