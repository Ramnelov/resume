import ReactMarkdown from "react-markdown";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Eye, Save } from "lucide-react";
import { useEditResume } from "../hooks/useEditResume";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Badge } from "./ui/badge";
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

function EditResumeHeader({ onPreview }: { onPreview?: () => void }) {
  return (
    <header className="edit-resume-header">
      <div>
        <h1>Edit resume</h1>
      </div>

      {onPreview && (
        <Button
          type="button"
          variant="outline"
          className="edit-resume-preview-trigger"
          onClick={onPreview}
        >
          <Eye aria-hidden="true" />
          Preview draft
        </Button>
      )}
    </header>
  );
}

export function EditResume() {
  const { content, loading, saving, error, updateResume } = useEditResume();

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

  if (loading) {
    return (
      <main className="resume edit-resume">
        <EditResumeHeader />
        <div className="edit-resume-loading" role="status" aria-label="Loading resume">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mt-4 h-10 w-full" />
          <Skeleton className="mt-3 h-10 w-full" />
          <Skeleton className="mt-3 h-10 w-4/5" />
        </div>
      </main>
    );
  }

  if (content === null) {
    return (
      <main className="resume edit-resume">
        <EditResumeHeader />
        <Alert variant="destructive" className="edit-resume-load-error">
          <AlertTitle>Unable to load resume</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </main>
    );
  }

  return (
    <main className="resume edit-resume">
      <EditResumeHeader onPreview={() => setPreviewOpen(true)} />

      <section className="edit-resume-editor" aria-label="Resume editor">
        <div className="edit-resume-toolbar">
          <label htmlFor="resume-markdown" className="edit-resume-label">
            Markdown
          </label>
          <Badge
            variant={hasChanges ? "secondary" : "outline"}
            className="edit-resume-status"
            aria-live="polite"
          >
            <span
              className={`edit-resume-status-dot${hasChanges ? " is-dirty" : ""}`}
              aria-hidden="true"
            />
            {hasChanges ? "Unsaved changes" : saved ? "Saved just now" : "All changes saved"}
          </Badge>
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

        <div className="edit-resume-editor-footer">
          <span>{draft.length.toLocaleString()} characters</span>
        </div>
      </section>

      {error && !confirmOpen && (
        <Alert variant="destructive" className="edit-resume-alert">
          <AlertTitle>Update failed</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {saved && (
        <Alert className="edit-resume-alert edit-resume-saved" role="status">
          <CheckCircle2 aria-hidden="true" />
          <div>
            <AlertTitle>Resume updated</AlertTitle>
            <AlertDescription>Your changes are now published.</AlertDescription>
          </div>
        </Alert>
      )}

      <footer className="edit-resume-actions">
        <p>Changes remain unpublished until confirmed.</p>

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
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <DialogFooter>
            <Button variant="outline" disabled={saving} onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>

            <Button disabled={saving} onClick={handleUpdate}>
              <Save aria-hidden="true" />
              {saving ? "Updating..." : "Confirm update"}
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
              <DialogDescription>Current draft. Not published.</DialogDescription>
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
