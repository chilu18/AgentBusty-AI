import { dimensionDefinitions } from '../config/dimensions';
import type {
  DimensionResult,
  RunRecord,
  Synthesis,
  UploadedContextFile,
} from '../types';

const pressureVerbs = [
  'compresses margin',
  'widens stakeholder scrutiny',
  'slows internal velocity',
  'raises governance burden',
  'increases recovery cost',
];

const moveTemplates = [
  'Set a narrow approval threshold before committing capital.',
  'Stage the rollout behind a measured pilot and explicit exit criteria.',
  'Assign a named owner for downside containment and customer communications.',
  'Document what evidence would invalidate the current thesis.',
];

function hashPrompt(input: string): number {
  return Array.from(input).reduce((total, char, index) => {
    return total + char.charCodeAt(0) * (index + 1);
  }, 0);
}

function excerptPrompt(prompt: string): string {
  return prompt.trim().replace(/\s+/g, ' ').slice(0, 120);
}

function choosePosture(seed: number): DimensionResult['posture'] {
  if (seed % 5 === 0) {
    return 'fragile';
  }

  if (seed % 2 === 0) {
    return 'supportive';
  }

  return 'contested';
}

function createDimension(
  definition: (typeof dimensionDefinitions)[number],
  prompt: string,
  files: UploadedContextFile[],
): DimensionResult {
  const [id, label, shortLabel] = definition;
  const seed = hashPrompt(`${prompt}:${id}:${files.length}`);
  const posture = choosePosture(seed);
  const confidence = 63 + (seed % 31);
  const fileReference =
    files[seed % Math.max(files.length, 1)]?.fileName ?? 'management brief';
  const verb = pressureVerbs[seed % pressureVerbs.length];
  const pressurePoints = [
    `The current plan ${verb} if adoption takes longer than expected.`,
    `The evidence base is anchored to ${fileReference}, which may understate second-order effects.`,
    'A narrower trigger for escalation would improve control without stalling action.',
  ];

  return {
    id,
    label,
    shortLabel,
    status: 'complete',
    posture,
    confidence,
    signal: `${label} reads the decision as ${posture} and requires tighter assumptions.`,
    primaryRisk: `${label} sees the main risk in how the decision behaves under delay, dilution, or scrutiny.`,
    pressurePoints,
    recommendation: moveTemplates[seed % moveTemplates.length],
    json: {
      dimension: label,
      posture,
      confidence,
      signal: `${excerptPrompt(prompt)}...`,
      pressurePoints,
      recommendation: moveTemplates[seed % moveTemplates.length],
    },
  };
}

function createSynthesis(run: RunRecord): Synthesis {
  const fragile = run.dimensions.filter((dimension) => dimension.posture === 'fragile');
  const contested = run.dimensions.filter((dimension) => dimension.posture === 'contested');
  const topRisks = [...fragile, ...contested].slice(0, 4);
  const yieldScore = Math.max(41, 88 - fragile.length * 6 - contested.length * 2);

  return {
    verdict:
      fragile.length > 3
        ? 'Proceed only if the decision is narrowed, staged, and given explicit stop conditions.'
        : 'Proceed, but treat this as a controlled campaign rather than a broad commitment.',
    summary:
      'The plan has merit, but the strongest objection is not whether it works in the base case. It is whether leadership has bounded the downside when timing slips and scrutiny rises.',
    tensionMap: topRisks.map(
      (dimension) => `${dimension.label} is carrying unresolved pressure against speed and confidence.`,
    ),
    blindSpots: [
      'What evidence would cause the decision to be paused rather than defended.',
      'Which constituency absorbs the first reputational hit if execution degrades.',
      'How much management attention this decision displaces from core revenue work.',
    ],
    yieldScore,
    recommendedMoves: moveTemplates.slice(0, 3),
  };
}

export function createInitialRun(prompt: string): RunRecord {
  return {
    id: `run-${crypto.randomUUID()}`,
    prompt,
    startedAt: new Date().toISOString(),
    dimensions: dimensionDefinitions.map(([id, label, shortLabel]) => ({
      id,
      label,
      shortLabel,
      status: 'pending',
      posture: 'contested',
      confidence: 0,
      signal: 'Pending analysis.',
      primaryRisk: 'Awaiting dimension response.',
      pressurePoints: [],
      recommendation: 'Pending analysis.',
      json: {},
    })),
    synthesis: null,
  };
}

export function runMockStressTest(
  prompt: string,
  files: UploadedContextFile[],
  onDimension: (result: DimensionResult) => void,
  onComplete: (synthesis: Synthesis) => void,
): () => void {
  const run = createInitialRun(prompt);
  const timers = dimensionDefinitions.map((definition, index) => {
    return window.setTimeout(() => {
      const dimension = createDimension(definition, prompt, files);
      onDimension(dimension);

      if (index === dimensionDefinitions.length - 1) {
        const dimensions = dimensionDefinitions.map((current) =>
          createDimension(current, prompt, files),
        );
        onComplete(
          createSynthesis({
            ...run,
            dimensions,
          }),
        );
      }
    }, 450 + index * 180);
  });

  return () => {
    timers.forEach((timer) => window.clearTimeout(timer));
  };
}

export function buildFollowUpResponse(
  question: string,
  run: RunRecord | null,
  files: UploadedContextFile[],
): string {
  if (!run?.synthesis) {
    return 'The record is still forming. Ask again once the 15 dimensions and synthesis have completed.';
  }

  const citedFile = files[0]?.fileName ?? 'the working record';
  const leadRisk = run.dimensions
    .filter((dimension) => dimension.posture !== 'supportive')
    .slice(0, 2)
    .map((dimension) => dimension.label)
    .join(' and ');

  return `${question.trim()} is best answered against the current record. The synthesis still turns on ${leadRisk || 'execution discipline'}. I would keep the decision narrow, use ${citedFile} as supporting context rather than proof, and require a written checkpoint before expanding scope.`;
}
