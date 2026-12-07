import fs from 'node:fs';
import path from 'node:path';
import type { DigestRow, JobStatus, NightDigest } from './types.js';

type RawEvent = {
  at: string;
  job: string;
  status: JobStatus;
  owner: string | null;
  error?: string;
};

export function readNight(runsDir: string, night: string): NightDigest | null {
  const filePath = path.join(runsDir, `${night}.jsonl`);
  if (!fs.existsSync(filePath)) return null;

  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const byJob = new Map<string, DigestRow>();
  let badLines = 0;

  for (const line of lines) {
    let ev: RawEvent;
    try {
      ev = JSON.parse(line) as RawEvent;
      if (!ev || typeof ev.job !== 'string' || typeof ev.at !== 'string' || typeof ev.status !== 'string') {
        badLines++;
        continue;
      }
    } catch {
      badLines++;
      continue;
    }

    const existing = byJob.get(ev.job);
    if (!existing) {
      byJob.set(ev.job, {
        job: ev.job,
        owner: ev.owner ?? '—',
        runs: 1,
        retries: ev.status === 'retry' ? 1 : 0,
        lastStatus: ev.status,
        lastError: ev.error ?? null,
        firstAt: ev.at,
        lastAt: ev.at,
      });
    } else {
      existing.runs += 1;
      if (ev.status === 'retry') existing.retries += 1;
      if (ev.owner !== null && ev.owner !== undefined) existing.owner = ev.owner;
      existing.lastStatus = ev.status;
      if (ev.error !== undefined) existing.lastError = ev.error;
      if (ev.at < existing.firstAt) existing.firstAt = ev.at;
      if (ev.at >= existing.lastAt) existing.lastAt = ev.at;
    }
  }

  const rows = [...byJob.values()].sort((a, b) => a.job.localeCompare(b.job));
  return { night, rows, badLines };
}
