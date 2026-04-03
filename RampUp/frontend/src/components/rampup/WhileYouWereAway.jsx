import { useState, useEffect } from "react";
import { getLeaveSummary, listUpdates } from "../../services/projectUpdateApi";

function formatDate(d) {
  if (!d) return "";
  const x = new Date(d);
  return x.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function WhileYouWereAway({ userId, employeeName }) {
  const [summary, setSummary] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const [s, u] = await Promise.all([
          getLeaveSummary(userId, { employeeName, role: "professional" }),
          listUpdates(userId).catch(() => []),
        ]);
        if (!cancelled) {
          setSummary(s);
          setUpdates(Array.isArray(u) ? u : []);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e.message);
          setSummary({ highLevelStory: "We couldn't load updates right now. Your team can fill you in when you're ready.", technicalChanges: [], whatStayedSame: [], whatMattersForRole: [], themes: [] });
          setUpdates([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [userId, employeeName]);

  if (loading) {
    return (
      <div className="rounded-2xl bg-white border border-gray-200 p-8 text-center">
        <p className="text-gray-600">Loading what happened while you were away…</p>
      </div>
    );
  }

  const highLevel = summary?.highLevelStory ?? summary?.narrative ?? "Your team is here to fill you in whenever you're ready.";
  const technical = summary?.technicalChanges ?? [];
  const stayedSame = summary?.whatStayedSame ?? [];
  const forRole = summary?.whatMattersForRole ?? summary?.forYourRole ?? [];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#f8f7ff] border border-[#e6e4ff] p-6 md:p-8">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          While you were away
        </h3>
        <p className="text-gray-700 leading-relaxed mb-4">
          {highLevel}
        </p>
        <p className="text-sm text-gray-600 italic">
          You can change or skip any of this anytime.
        </p>
      </div>

      {technical.length > 0 && (
        <div className="rounded-xl bg-white border border-gray-200 p-5">
          <h4 className="text-base font-medium text-gray-800 mb-3">Technical changes</h4>
          <ul className="text-sm text-gray-700 space-y-2">
            {technical.map((t, i) => (
              <li key={i}>· {t}</li>
            ))}
          </ul>
        </div>
      )}

      {stayedSame.length > 0 && (
        <div className="rounded-xl bg-white border border-gray-200 p-5">
          <h4 className="text-base font-medium text-gray-800 mb-3">What stayed the same</h4>
          <ul className="text-sm text-gray-700 space-y-2">
            {stayedSame.map((s, i) => (
              <li key={i}>· {s}</li>
            ))}
          </ul>
        </div>
      )}

      {Array.isArray(forRole) && forRole.length > 0 && (
        <div className="rounded-xl bg-white border border-gray-200 p-5">
          <h4 className="text-base font-medium text-gray-800 mb-3">What matters for your role</h4>
          <ul className="text-sm text-gray-700 space-y-2">
            {forRole.map((tip, i) => (
              <li key={i}>· {tip}</li>
            ))}
          </ul>
        </div>
      )}

      {summary?.themes?.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-base font-medium text-gray-800">Key themes</h4>
          <div className="grid gap-4 sm:grid-cols-2">
            {summary.themes.map((t) => (
              <div
                key={t.key}
                className="rounded-xl bg-white border border-gray-200 p-4 hover:border-gray-300 transition-colors"
              >
                <div className="font-medium text-gray-900 mb-2">{t.label}</div>
                <ul className="text-sm text-gray-600 space-y-1">
                  {(t.items || []).slice(0, 3).map((item, i) => (
                    <li key={i}>· {typeof item === "string" ? item : item?.text || String(item)}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {updates.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-base font-medium text-gray-800">Updates from your team</h4>
          <div className="space-y-3">
            {updates.map((u) => {
              const id = u._id || u.timestamp;
              const isOpen = expanded[id];
              return (
                <div
                  key={id}
                  className="rounded-xl bg-white border border-gray-200 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpanded((e) => ({ ...e, [id]: !e[id] }))}
                    className="w-full flex items-center justify-between gap-4 px-4 py-3 text-left hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-medium text-gray-900">{u.author || "Team"}</span>
                      <span className="text-sm text-gray-500 mx-2">·</span>
                      <span className="text-sm text-gray-500">{formatDate(u.timestamp)}</span>
                    </div>
                    <span className="text-gray-400">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-0 border-t border-gray-100">
                      <p className="text-sm text-gray-700 mt-3 whitespace-pre-wrap">{u.text}</p>
                      {u.whyItMatters && (
                        <p className="text-xs text-gray-600 mt-2 italic">Why it matters: {u.whyItMatters}</p>
                      )}
                      {u.tags?.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {u.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {error && (
        <p className="text-sm text-amber-700 bg-amber-50 rounded-lg px-4 py-2">
          {error}
        </p>
      )}
    </div>
  );
}
