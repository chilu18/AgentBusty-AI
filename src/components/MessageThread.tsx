import type { ChatMessage, RunRecord, UploadedContextFile } from '../types';

type MessageThreadProps = {
  messages: ChatMessage[];
  run: RunRecord | null;
  files: UploadedContextFile[];
};

export function MessageThread({ messages, run, files }: MessageThreadProps) {
  return (
    <div className="space-y-6">
      {messages.map((message) => (
        <article
          key={message.id}
          className={`busty-message ${
            message.role === 'assistant'
              ? 'border-[var(--color-border)] bg-[var(--color-surface-2)]'
              : 'border-[var(--color-border-strong)] bg-[var(--color-surface-3)]'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] tracking-[0.24em] text-[var(--color-ink-400)] uppercase">
              {message.role === 'assistant' ? 'Agent Busty' : 'Decision Record'}
            </p>
            <time className="text-[11px] text-[var(--color-ink-500)]">
              {new Date(message.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </time>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[var(--color-ink-100)] sm:text-[15px]">
            {message.content}
          </p>
        </article>
      ))}

      {!run && (
        <section className="mx-auto max-w-2xl px-1 pt-6 text-center sm:pt-14">
          <p className="font-display text-5xl tracking-[0.08em] text-[var(--color-paper)] sm:text-7xl">
            Agent Busty
          </p>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[var(--color-ink-400)] sm:text-[15px]">
            This prompt could save your business.
          </p>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[var(--color-ink-500)] sm:text-[15px]">
            Set out the decision plainly. Agent Busty will test it, surface the pressure points, and keep the record to the right.
          </p>

          {files.length > 0 ? (
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {files.map((file) => (
                <span
                  key={file.id}
                  className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-1 text-[11px] text-[var(--color-ink-400)]"
                >
                  {file.fileName}
                </span>
              ))}
            </div>
          ) : null}
        </section>
      )}
    </div>
  );
}
