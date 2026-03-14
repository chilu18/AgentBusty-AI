import type { ChangeEvent } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArtifactsPanel } from './components/ArtifactsPanel';
import { Composer } from './components/Composer';
import { MessageThread } from './components/MessageThread';
import { buildFollowUpResponse, createInitialRun, runMockStressTest } from './lib/mockEngine';
import { startRealtimeSession } from './lib/openai';
import type {
  ChatMessage,
  DimensionResult,
  RunRecord,
  UploadedContextFile,
} from './types';

type SpeechRecognitionConstructor = new () => SpeechRecognition;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }

  interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    onresult: ((event: Event & { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
    onend: (() => void) | null;
    start(): void;
    stop(): void;
  }
}

function createMessage(
  role: ChatMessage['role'],
  content: string,
  variant: ChatMessage['variant'],
): ChatMessage {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    timestamp: new Date().toISOString(),
    variant,
  };
}

function formatFileSize(size: number): string {
  if (size < 1024 * 1024) {
    return `${Math.max(1, Math.round(size / 1024))} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

async function normalizeFiles(fileList: FileList): Promise<UploadedContextFile[]> {
  const files = Array.from(fileList);

  return Promise.all(
    files.map(async (file) => {
      const isText =
        file.type.startsWith('text/') ||
        file.name.endsWith('.md') ||
        file.name.endsWith('.txt');
      const excerpt = isText
        ? (await file.text()).slice(0, 320)
        : `Reference file included: ${file.name}`;

      return {
        id: crypto.randomUUID(),
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        sizeLabel: formatFileSize(file.size),
        excerpt,
      };
    }),
  );
}

export default function App() {
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [run, setRun] = useState<RunRecord | null>(null);
  const [files, setFiles] = useState<UploadedContextFile[]>([]);
  const [artifactsVisible, setArtifactsVisible] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const cancelRunRef = useRef<(() => void) | undefined>(undefined);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const hasCompletedRun = Boolean(run?.synthesis);

  const helperText = useMemo(() => {
    if (!run) {
      return 'Fifteen dimensions will resolve in parallel. The synthesis closes the record.';
    }

    return hasCompletedRun
      ? 'Follow-up chat remains aware of the original decision, uploaded files, dimension outputs, and synthesis.'
      : 'The record is live. Dimension cards update as each response resolves.';
  }, [hasCompletedRun, run]);

  useEffect(() => {
    return () => {
      cancelRunRef.current?.();
    };
  }, []);

  function updateDimension(result: DimensionResult) {
    setRun((current) => {
      if (!current) {
        return current;
      }

      return {
        ...current,
        dimensions: current.dimensions.map((dimension) =>
          dimension.id === result.id ? result : dimension,
        ),
      };
    });
  }

  function handleRun(prompt: string) {
    cancelRunRef.current?.();

    const initialRun = createInitialRun(prompt);
    setRun(initialRun);
    setArtifactsVisible(true);
    setIsRunning(true);
    setMessages((current) => [...current, createMessage('user', prompt, 'decision')]);

    cancelRunRef.current = runMockStressTest(
      prompt,
      files,
      updateDimension,
      (synthesis) => {
        setRun((current) => {
          if (!current) {
            return current;
          }

          return { ...current, synthesis };
        });
        setMessages((messagesCurrent) => [
          ...messagesCurrent,
          createMessage('assistant', `${synthesis.verdict}\n\n${synthesis.summary}`, 'synthesis'),
        ]);
        setIsRunning(false);
      },
    );
  }

  function handleSubmit() {
    const prompt = draft.trim();
    if (!prompt) {
      return;
    }

    setDraft('');

    if (!run || !run.synthesis) {
      handleRun(prompt);
      return;
    }

    setMessages((current) => [...current, createMessage('user', prompt, 'follow-up')]);
    const response = buildFollowUpResponse(prompt, run, files);
    setMessages((current) => [...current, createMessage('assistant', response, 'follow-up')]);
  }

  async function handleFilesSelected(event: ChangeEvent<HTMLInputElement>) {
    if (!event.target.files?.length) {
      return;
    }

    const normalized = await normalizeFiles(event.target.files);
    setFiles((current) => [...current, ...normalized]);
    event.target.value = '';
  }

  async function handleMicToggle() {
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;

    if (!Recognition) {
      await startRealtimeSession();
      return;
    }

    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-GB';
    recognition.onresult = (event) => {
      let transcript = '';
      for (let index = 0; index < event.results.length; index += 1) {
        transcript += `${event.results[index]?.[0]?.transcript ?? ''} `;
      }
      setDraft(transcript.trim());
    };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-ink-100)]">
      <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8 xl:flex-row">
        <main className="flex min-h-0 flex-1 flex-col">
          <section className="busty-panel flex min-h-[calc(100vh-2rem)] flex-col p-4 sm:p-6">
            <header className="border-b border-[var(--color-border)] pb-4">
              <div className="max-w-3xl">
                <p className="text-[11px] tracking-[0.24em] text-[var(--color-ink-500)] uppercase">
                  Decision Stress Test
                </p>
                <p className="mt-3 text-sm leading-7 text-[var(--color-ink-400)]">
                  {helperText}
                </p>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto py-6">
              <MessageThread messages={messages} run={run} files={files} />
            </div>

            <div className="mt-4">
              <Composer
                draft={draft}
                onDraftChange={setDraft}
                onSubmit={handleSubmit}
                disabled={isRunning}
                files={files}
                onFilesSelected={handleFilesSelected}
                isListening={isListening}
                onMicToggle={handleMicToggle}
              />
            </div>
          </section>
        </main>

        {artifactsVisible && run ? <ArtifactsPanel run={run} /> : null}
      </div>
    </div>
  );
}
