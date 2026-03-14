import type { ChangeEvent, FormEvent } from 'react';
import { hasRealtimeSupport } from '../lib/openai';
import type { UploadedContextFile } from '../types';

type ComposerProps = {
  draft: string;
  onDraftChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  files: UploadedContextFile[];
  onFilesSelected: (event: ChangeEvent<HTMLInputElement>) => void;
  isListening: boolean;
  onMicToggle: () => void;
};

function ComposerIcon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

export function Composer({
  draft,
  onDraftChange,
  onSubmit,
  disabled,
  files,
  onFilesSelected,
  isListening,
  onMicToggle,
}: ComposerProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form className="busty-panel p-3 sm:p-4" onSubmit={handleSubmit}>
      <div className="flex items-start gap-3">
        <textarea
          aria-label="Decision prompt"
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          placeholder="Set out the decision plainly."
          className="min-h-32 flex-1 resize-none bg-transparent px-1 py-2 text-sm leading-7 text-[var(--color-ink-50)] outline-none placeholder:text-[var(--color-ink-500)] sm:text-[15px]"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--color-border)] pt-3">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface-2)] px-3 py-2 text-xs tracking-[0.22em] text-[var(--color-ink-300)] uppercase">
          <ComposerIcon path="M12 5v14m7-7H5" />
          Files
          <input
            hidden
            type="file"
            accept=".pdf,.txt,.md,.doc,.docx"
            multiple
            onChange={onFilesSelected}
          />
        </label>

        <button
          type="button"
          onClick={onMicToggle}
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs tracking-[0.22em] uppercase transition ${
            isListening
              ? 'border-[var(--color-gold-400)] bg-[var(--color-gold-500)]/16 text-[var(--color-gold-200)]'
              : 'border-[var(--color-border-strong)] bg-[var(--color-surface-2)] text-[var(--color-ink-300)]'
          }`}
          aria-pressed={isListening}
        >
          <ComposerIcon path="M12 15a3 3 0 0 0 3-3V8a3 3 0 0 0-6 0v4a3 3 0 0 0 3 3Zm6-3a6 6 0 0 1-12 0M12 18v3m-4 0h8" />
          {isListening ? 'Listening' : hasRealtimeSupport() ? 'Mic' : 'Mic'}
        </button>

        <div className="min-w-0 flex-1">
          {files.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {files.map((file) => (
                <span
                  key={file.id}
                  className="inline-flex items-center rounded-full bg-[var(--color-surface-3)] px-3 py-1 text-[11px] text-[var(--color-ink-300)]"
                >
                  {file.fileName}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--color-ink-500)]">
              PDFs and working papers become context for the run and follow-ups.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={disabled || draft.trim().length === 0}
          className="inline-flex items-center rounded-full bg-[var(--color-gold-500)] px-4 py-2 text-xs font-medium tracking-[0.22em] text-[var(--color-ink-900)] uppercase transition hover:bg-[var(--color-gold-400)] disabled:cursor-not-allowed disabled:bg-[var(--color-surface-3)] disabled:text-[var(--color-ink-500)]"
        >
          {disabled ? 'Running' : 'Submit'}
        </button>
      </div>
    </form>
  );
}
