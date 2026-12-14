import { useState, Fragment } from "react";

function formatTime(check) {
  if (check.checkedAtEST) return check.checkedAtEST;
  if (!check.checkedAt) return "—";
  return (
    new Date(check.checkedAt).toLocaleString("en-US", {
      timeZone: "America/New_York",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }) + " EST"
  );
}

function TrendBadge({ value }) {
  if (!value && value !== 0) return <span className="text-gray-500">—</span>;
  const color =
    value >= 5
      ? "text-accent-green"
      : value >= 1
        ? "text-accent-amber"
        : "text-gray-500";
  return <span className={`font-display font-medium ${color}`}>{value}</span>;
}

function CheckDetailRows({ entries, colSpan }) {
  if (!entries?.length) {
    return (
      <tr className="bg-surface-hover/40">
        <td colSpan={colSpan} className="px-4 py-3 text-xs text-gray-500">
          No per-state detail stored for this check.
        </td>
      </tr>
    );
  }

  const showPhs = entries.some((e) => e.phsSuppressed !== undefined);

  return (
    <tr className="bg-surface-hover/40">
      <td colSpan={colSpan} className="p-0">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-surface-border/50">
              <th className="text-left px-4 py-2 text-gray-500 uppercase tracking-wider font-display">State</th>
              <th className="text-left px-4 py-2 text-gray-500 uppercase tracking-wider font-display">Phone</th>
              <th className="text-right px-4 py-2 text-gray-500 uppercase tracking-wider font-display">Ready</th>
              <th className="text-right px-4 py-2 text-gray-500 uppercase tracking-wider font-display">Active</th>
              <th className="text-left px-4 py-2 text-gray-500 uppercase tracking-wider font-display">Reason</th>
              <th className="text-left px-4 py-2 text-gray-500 uppercase tracking-wider font-display">Cause</th>
              {showPhs && (
                <th className="text-left px-4 py-2 text-gray-500 uppercase tracking-wider font-display">PHS Scrub</th>
              )}
            </tr>
          </thead>
          <tbody>
            {entries.map((e, i) => (
              <tr
                key={`${e.state}-${i}`}
                className={`border-b border-surface-border/30 ${e.phsSuppressed ? "bg-accent-red/5" : ""}`}
              >
                <td className="px-4 py-2 font-semibold text-white">{e.state}</td>
                <td className="px-4 py-2 text-gray-400 font-display">{e.phone}</td>
                <td className="px-4 py-2 text-right">
                  <TrendBadge value={e.ready} />
                </td>
                <td className="px-4 py-2 text-right">
                  <TrendBadge value={e.active} />
                </td>
                <td className="px-4 py-2 text-gray-400 max-w-[140px] truncate">{e.reason || "—"}</td>
                <td className="px-4 py-2 text-gray-400 max-w-[140px] truncate">{e.cause || "—"}</td>
                {showPhs && (
                  <td className="px-4 py-2">
                    {e.phsSuppressed ? (
                      <span className="text-accent-red font-semibold">SCRUB</span>
                    ) : (
                      <span className="text-gray-600">Clear</span>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </td>
    </tr>
  );
}

export default function RecentChecksTable({
  checks = [],
  loading,
  stateFilter,
}) {
  const [expandedId, setExpandedId] = useState(null);
  const expandable = !stateFilter;

  if (loading) {
    return (
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-surface-border">
          <div className="h-5 w-40 bg-surface-border rounded animate-pulse" />
        </div>
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="px-4 py-3 border-b border-surface-border flex gap-4"
          >
            {[...Array(4)].map((_, j) => (
              <div
                key={j}
                className="h-4 flex-1 bg-surface-border rounded animate-pulse"
              />
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (!checks.length) {
    return (
      <div className="card p-8 text-center">
        <p className="text-gray-500 text-sm">
          No check history yet. The cron job runs every 10 minutes.
        </p>
      </div>
    );
  }

  const colCount = 3 + (expandable ? 2 : 0);

  return (
    <div className="card overflow-hidden">
      <div className="p-4 border-b border-surface-border flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-white text-sm">
            Recent Check History
          </h3>
          {stateFilter && (
            <span className="text-xs bg-accent-green/15 text-accent-green border border-accent-green/30 px-2 py-0.5 rounded font-display">
              {stateFilter}
            </span>
          )}
          {expandable && (
            <span className="text-xs text-gray-600">
              click a row for the per-state breakdown
            </span>
          )}
        </div>
        <span className="text-xs text-gray-500 font-display">
          {checks.length} records
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-surface-border">
              <th className="text-left px-4 py-3 text-xs text-gray-500 uppercase tracking-wider font-display">
                Time
              </th>
              <th className="text-right px-4 py-3 text-xs text-gray-500 uppercase tracking-wider font-display">
                Ready
              </th>
              <th className="text-right px-4 py-3 text-xs text-gray-500 uppercase tracking-wider font-display">
                Active
              </th>
              {!stateFilter && (
                <>
                  <th className="text-right px-4 py-3 text-xs text-gray-500 uppercase tracking-wider font-display">
                    Success
                  </th>
                  <th className="text-right px-4 py-3 text-xs text-gray-500 uppercase tracking-wider font-display">
                    Errors
                  </th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {checks.map((check) => {
              const isExpanded = expandedId === check._id;

              return (
                <Fragment key={check._id}>
                  <tr
                    onClick={expandable ? () => setExpandedId(isExpanded ? null : check._id) : undefined}
                    className={`border-b border-surface-border/50 transition-colors ${
                      expandable ? "cursor-pointer hover:bg-surface-hover" : ""
                    } ${isExpanded ? "bg-surface-hover" : ""}`}
                  >
                    <td className="px-4 py-3 text-gray-300 font-display text-xs">
                      {expandable && (
                        <span className="inline-block w-3 text-gray-600">
                          {isExpanded ? "▾" : "▸"}
                        </span>
                      )}
                      {formatTime(check)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <TrendBadge value={check.totalReady} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <TrendBadge value={check.totalActive} />
                    </td>
                    {!stateFilter && (
                      <>
                        <td className="px-4 py-3 text-right text-gray-400 font-display text-xs">
                          {check.meta?.successCount ?? "—"}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {check.meta?.errorCount > 0 ? (
                            <span className="text-accent-red font-display text-xs">
                              {check.meta.errorCount}
                            </span>
                          ) : (
                            <span className="text-gray-600 font-display text-xs">
                              0
                            </span>
                          )}
                        </td>
                      </>
                    )}
                  </tr>
                  {isExpanded && (
                    <CheckDetailRows entries={check.entries} colSpan={colCount} />
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
