import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { readNight } from '../src/digest/reader.js';

describe('digest reader and routes', () => {
  it('reads runs/2026-10-28.jsonl with 5 jobs and 1 bad line', () => {
    const digest = readNight(path.resolve('runs'), '2026-10-28');
    expect(digest).not.toBeNull();
    expect(digest!.rows).toHaveLength(5);
    expect(digest!.badLines).toBe(1);
    expect(digest!.rows.map((r) => r.job)).toEqual([
      'digest/render',
      'fixtures/refresh',
      'lane/sync',
      'notes/backup',
      'rig/rotate-logs',
    ]);
    const render = digest!.rows.find((r) => r.job === 'digest/render');
    expect(render?.owner).toBe('—');
  });

  it('serves /digest/:night, /api/digest/:night, 404, and empty night', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rig-digest-'));
    fs.writeFileSync(path.join(tmp, '2026-10-29.jsonl'), '');
    fs.writeFileSync(
      path.join(tmp, '2026-10-30.jsonl'),
      '{"at":"2026-10-30T01:00:00Z","job":"a/job","status":"ok","owner":"rook"}\n{bad json\n',
    );

    const app = createApp({ adapter: 'local', installed: '2026-10-28', runsDir: tmp, heartbeatFile: path.join(tmp, 'hb') });

    const missingPage = await app.request('/digest/2099-01-01');
    expect(missingPage.status).toBe(404);

    const missingApi = await app.request('/api/digest/2099-01-01');
    expect(missingApi.status).toBe(404);

    const emptyPage = await app.request('/digest/2026-10-29');
    expect(emptyPage.status).toBe(200);
    expect(await emptyPage.text()).toContain('nothing ran');

    const badLinePage = await app.request('/digest/2026-10-30');
    expect(badLinePage.status).toBe(200);
    expect(await badLinePage.text()).toContain('a/job');

    const badLineApi = await app.request('/api/digest/2026-10-30');
    expect(badLineApi.status).toBe(200);
    const json = (await badLineApi.json()) as { rows: { job: string }[]; badLines: number };
    expect(json.badLines).toBe(1);
    expect(json.rows.map((r) => r.job)).toEqual(['a/job']);
  });
});
