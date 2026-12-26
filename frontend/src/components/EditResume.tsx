import ReactMarkdown from "react-markdown";
import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  CircleAlert,
  Eye,
  LoaderCircle,
  RotateCcw,
  RotateCw,
  Save,
  X,
} from "lucide-react";
import { useEditResume } from "../hooks/useEditResume";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "./ui/alert";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

function EditResumeHeader({
  onPreview,
  previewDisabled,
  onReset,
  resetDisabled,
}: {
  onPreview?: () => void;
  previewDisabled?: boolean;
  onReset?: () => void;
  resetDisabled?: boolean;
}) {
  return (
    <header className="edit-resume-header">
      <div>
        <h1>Edit resume</h1>
      </div>

      {(onReset || onPreview) && (
        <div className="edit-resume-header-actions">
          {onReset && (
            <Button type="button" variant="outline" disabled={resetDisabled} onClick={onReset}>
              <RotateCcw aria-hidden="true" />
              Reset draft
            </Button>
          )}
          {onPreview && (
            <Button
              type="button"
              variant="outline"
              className="edit-resume-preview-trigger"
              disabled={previewDisabled}
              onClick={onPreview}
            >
              <Eye aria-hidden="true" />
              Preview draft
            </Button>
          )}
        </div>
      )}
    </header>
  );
}

export function EditResume() {
  const { content, loading, saving, error, fetchResume, updateResume, clearError } =
    useEditResume();

  const [draft, setDraft] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const previewTitleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (content !== null) {
      setDraft(content);
    }
  }, [content]);

  const hasChanges = draft !== content;

  async function handleUpdate() {
    const success = await updateResume(draft);

    if (success) {
      setConfirmOpen(false);
      setSaved(true);
    }
  }

  function handleReset() {
    if (content !== null) {
      setDraft(content);
    }
    setSaved(false);
  }

  if (loading) {
    return (
      <main className="resume edit-resume">
        <EditResumeHeader
          onPreview={() => setPreviewOpen(true)}
          previewDisabled
          onReset={handleReset}
          resetDisabled
        />
        <section className="edit-resume-editor" aria-label="Resume editor">
          <div className="edit-resume-toolbar">
            <label htmlFor="resume-markdown" className="edit-resume-label">
              Markdown
            </label>
          </div>
          <div className="edit-resume-loading">
            <Textarea
              id="resume-markdown"
              value=""
              disabled
              aria-label="Resume Markdown content"
              className="edit-resume-textarea"
            />
            <div
              className="edit-resume-loading-indicator"
              role="status"
              aria-label="Loading resume"
            >
              <Skeleton className="resume-spinner" />
            </div>
          </div>
        </section>
        <footer className="edit-resume-actions">
          <Button disabled>
            <Save aria-hidden="true" />
            Update resume
          </Button>
        </footer>
      </main>
    );
  }

  if (content === null) {
    return (
      <main className="resume edit-resume">
        <EditResumeHeader
          onPreview={() => setPreviewOpen(true)}
          previewDisabled
          onReset={handleReset}
          resetDisabled
        />
        <section className="edit-resume-editor" aria-label="Resume editor">
          <div className="edit-resume-toolbar">
            <label htmlFor="resume-markdown" className="edit-resume-label">
              Markdown
            </label>
          </div>
          <div className="edit-resume-load-error">
            <Textarea
              id="resume-markdown"
              value=""
              disabled
              aria-label="Resume Markdown content"
              className="edit-resume-textarea"
            />
            <div className="edit-resume-load-error-content" role="alert">
              <div className="edit-resume-load-error-icon" aria-hidden="true">
                <CircleAlert />
              </div>
              <h2>Unable to load resume</h2>
              <p>{error}</p>
              <Button variant="outline" onClick={() => void fetchResume()}>
                <RotateCw aria-hidden="true" />
                Refetch resume
              </Button>
            </div>
          </div>
        </section>
        <footer className="edit-resume-actions">
          <Button disabled>
            <Save aria-hidden="true" />
            Update resume
          </Button>
        </footer>
      </main>
    );
  }

  return (
    <main className="resume edit-resume">
      <EditResumeHeader
        onPreview={() => setPreviewOpen(true)}
        onReset={handleReset}
        resetDisabled={!hasChanges}
      />

      <section className="edit-resume-editor" aria-label="Resume editor">
        <div className="edit-resume-toolbar">
          <label htmlFor="resume-markdown" className="edit-resume-label">
            Markdown
          </label>
        </div>

        <Textarea
          id="resume-markdown"
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setSaved(false);
          }}
          spellCheck={false}
          aria-label="Resume Markdown content"
          placeholder="Write your resume in Markdown..."
          className="edit-resume-textarea"
        />
      </section>

      {error && !confirmOpen && (
        <Alert variant="destructive" className="edit-resume-alert">
          <CircleAlert aria-hidden="true" />
          <AlertTitle>Update failed</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
          <AlertAction>
            <Button variant="ghost" size="icon-xs" aria-label="Dismiss error" onClick={clearError}>
              <X aria-hidden="true" />
            </Button>
          </AlertAction>
        </Alert>
      )}

      {saved && (
        <Alert className="edit-resume-alert edit-resume-saved" role="status">
          <CheckCircle2 className="edit-resume-saved-icon" aria-hidden="true" />
          <div>
            <AlertTitle>Resume updated</AlertTitle>
            <AlertDescription>Your changes are now published.</AlertDescription>
          </div>
          <AlertAction>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Dismiss success message"
              onClick={() => setSaved(false)}
            >
              <X aria-hidden="true" />
            </Button>
          </AlertAction>
        </Alert>
      )}

      <footer className="edit-resume-actions">
        <Button
          disabled={!hasChanges || !draft.trim() || saving}
          onClick={() => setConfirmOpen(true)}
        >
          <Save aria-hidden="true" />
          Update resume
        </Button>
      </footer>

      <Dialog
        open={confirmOpen}
        onOpenChange={(open) => {
          if (!saving) setConfirmOpen(open);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Publish changes?</DialogTitle>
            <DialogDescription>This replaces the published resume.</DialogDescription>
          </DialogHeader>

          {error && (
            <Alert variant="destructive">
              <CircleAlert aria-hidden="true" />
              <AlertDescription>{error}</AlertDescription>
              <AlertAction>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Dismiss error"
                  onClick={clearError}
                >
                  <X aria-hidden="true" />
                </Button>
              </AlertAction>
            </Alert>
          )}

          <DialogFooter>
            <Button
              disabled={saving}
              aria-label={saving ? "Saving resume" : undefined}
              aria-busy={saving}
              onClick={handleUpdate}
            >
              {saving ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : (
                <Save aria-hidden="true" />
              )}
              Confirm update
            </Button>

            <Button variant="outline" disabled={saving} onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {previewOpen && (
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent className="edit-resume-preview-dialog" initialFocus={previewTitleRef}>
            <DialogHeader>
              <DialogTitle ref={previewTitleRef} tabIndex={-1}>
                Draft preview
              </DialogTitle>
              <DialogDescription>Current draft, not published.</DialogDescription>
            </DialogHeader>

            <div className="edit-resume-preview-content">
              {draft.trim() ? (
                <div className="resume resume-preview">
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
                      {draft}
                    </ReactMarkdown>
                  </div>
                </div>
              ) : (
                <p className="edit-resume-empty-preview">Nothing to preview yet.</p>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </main>
  );
}
