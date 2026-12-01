import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { e2eRoot } from './preview';

type PatientRoute = { path: string; navigationLabel: string; heading: string };
type Environment = {
  id: string;
  dataMode: string;
  requiresCredentials: boolean;
  requiresDatabase: boolean;
  requiresExternalServices: boolean;
  apiHealth: { method: string; path: string; expectedStatus: number; expectedBody: { status: string } };
  worker: { requiresApi: boolean; expectedStartupMessage: string; expectedExitCode: number };
  patientRoutes: { booking: PatientRoute; rescheduling: PatientRoute };
  initialTheme: string;
};
type Viewport = { id: string; width: number; height: number };
type Criterion = 'FAC-001' | 'FAC-002';

const seed = JSON.parse(readFileSync(resolve(e2eRoot, 'fixtures/feat-000-foundation.seed.json'), 'utf8')) as {
  environments: Environment[];
  viewports: Viewport[];
  scenarios: Record<Criterion, { environmentIds: string[]; viewportIds?: string[] }>;
};

function recordById<RecordType extends { id: string }>(records: RecordType[], id: string): RecordType {
  const record = records.find((candidate) => candidate.id === id);
  if (!record) throw new Error(`Foundation seed record not found: ${id}`);
  return record;
}

export function foundationSeed(criterion: Criterion) {
  const { environmentIds, viewportIds = [] } = seed.scenarios[criterion];
  return {
    environment: recordById(seed.environments, environmentIds[0]),
    viewports: viewportIds.map((id) => recordById(seed.viewports, id)),
  };
}
