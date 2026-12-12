import { MILESTONES, nextMilestone, reachedMilestones } from "@/lib/milestones";
import { DAY, HOUR } from "@/lib/time";

function remaining(ms: number): string {
  if (ms >= DAY) return `${Math.ceil(ms / DAY)} gün`;
  if (ms >= HOUR) return `${Math.ceil(ms / HOUR)} saat`;
  return `${Math.max(1, Math.ceil(ms / 60000))} dakika`;
}

export function MilestonesCard({ elapsedMs }: { elapsedMs: number }) {
  const reached = reachedMilestones(elapsedMs);
  const next = nextMilestone(elapsedMs);
  const latest = reached[reached.length - 1];
  const progress = next
    ? Math.min(100, ((elapsedMs - (latest?.afterMs ?? 0)) / (next.afterMs - (latest?.afterMs ?? 0))) * 100)
    : 100;
  return (
    <section className="card stack" aria-labelledby="milestones-title">
      <h2 id="milestones-title" style={{ fontSize: "var(--step-2)" }}>
        Kilometre taşları
      </h2>
      {latest ? (
        <div className="notice">
          <p>
            <strong>{latest.title}</strong>
          </p>
          <p>{latest.note}</p>
        </div>
      ) : (
        <p className="muted">İlk kilometre taşı 24 saatte.</p>
      )}
      {next && (
        <div className="stack-sm">
          <p className="small">
            Sıradaki: <strong>{next.title}</strong>, {remaining(next.afterMs - elapsedMs)} sonra
          </p>
          <div className="progress" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Sıradaki kilometre taşına ilerleme">
            <span style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}
      <ul className="row" style={{ listStyle: "none", padding: 0 }} aria-label="Tüm kilometre taşları">
        {MILESTONES.map((m) => (
          <li key={m.id} style={{ marginTop: 0 }}>
            <span className={elapsedMs >= m.afterMs ? "tag tag-green" : "tag"}>
              {elapsedMs >= m.afterMs ? "✓ " : ""}
              {m.title}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
