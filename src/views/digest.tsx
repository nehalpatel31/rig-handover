import type { NightDigest } from '../digest/types.js';

export function DigestView({ digest }: { digest: NightDigest }) {
  return (
    <>
      <h1>digest · {digest.night}</h1>
      {digest.badLines > 0 && (
        <p class="warn">skipped {digest.badLines} malformed line{digest.badLines === 1 ? '' : 's'}</p>
      )}
      {digest.rows.length === 0 ? (
        <p class="mute">nothing ran</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>job</th>
              <th>owner</th>
              <th>runs</th>
              <th>retries</th>
              <th>status</th>
              <th>last error</th>
              <th>first</th>
              <th>last</th>
            </tr>
          </thead>
          <tbody>
            {digest.rows.map((r) => {
              const flagged = r.retries >= 3 || r.lastStatus === 'fail';
              return (
                <tr>
                  <td>{r.job}</td>
                  <td>{r.owner}</td>
                  <td>{r.runs}</td>
                  <td class={r.retries >= 3 ? 'warn' : ''}>{r.retries}</td>
                  <td class={flagged ? 'warn' : ''}>{r.lastStatus}</td>
                  <td>{r.lastError ?? '—'}</td>
                  <td>{r.firstAt}</td>
                  <td>{r.lastAt}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </>
  );
}
