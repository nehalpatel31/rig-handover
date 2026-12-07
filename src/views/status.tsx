import { readNight } from '../digest/reader.js';
import type { Status } from '../status.js';

export function StatusBoard({ status, runsDir }: { status: Status; runsDir: string }) {
  return (
    <>
      <h1>status</h1>
      <table>
        <tbody>
          <tr><th>adapter</th><td>{status.adapter}</td></tr>
          <tr><th>installed</th><td>{status.installed}</td></tr>
          <tr>
            <th>last beat</th>
            <td>{status.lastBeat ? `${status.lastBeat.at} · pid ${status.lastBeat.pid}` : <span class="warn">none</span>}</td>
          </tr>
        </tbody>
      </table>
      <h2>nights on disk</h2>
      {status.nights.length === 0 ? (
        <p class="mute">nothing in runs/</p>
      ) : (
        <ul>
          {status.nights.map((n) => {
            const d = readNight(runsDir, n);
            const ok = d ? d.rows.filter((r) => r.lastStatus === 'ok').length : 0;
            const retry = d ? d.rows.reduce((s, r) => s + r.retries, 0) : 0;
            const fail = d ? d.rows.filter((r) => r.lastStatus === 'fail').length : 0;
            return (
              <li>
                <a href={`/digest/${n}`}>{n}</a> ({ok} ok / {retry} retry / {fail} fail)
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
