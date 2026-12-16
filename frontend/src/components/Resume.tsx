import ReactMarkdown from "react-markdown";
import useResume from "../hooks/useResume";

export default function Resume() {
  const { content, loading, error } = useResume();

  if (loading) {
    return (
      <div className="resume-status">
        <div className="resume-spinner" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="resume-error">
        <div className="resume-error-icon">!</div>
        <p className="resume-error-message">Unable to load resume.</p>
        <button type="button" onClick={() => window.location.reload()} className="resume-reload">
          Reload page
        </button>
      </div>
    );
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
