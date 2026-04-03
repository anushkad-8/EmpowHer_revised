import { useState, useEffect } from "react";
import { listUpdates, createUpdate } from "../../services/projectUpdateApi";
import { PROJECT_UPDATE_TAGS } from "../../constants/preparedness";

function formatDate(d) {
  if (!d) return "";
  return new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function OnLeaveUpdates({ userId, authorName, readOnly }) {
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [text, setText] = useState("");
  const [whyItMatters, setWhyItMatters] = useState("");
  const [tags, setTags] = useState([]);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const u = await listUpdates(userId);
      setUpdates(Array.isArray(u) ? u : []);
    } catch (e) {
      setError(e.message);
      setUpdates([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [userId]);

  const toggleTag = (t) => {
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const handlePost = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setPosting(true);
    setError(null);
    try {
      await createUpdate(userId, {
        author: authorName || "Team",
        authorRole: "team_member",
        text: text.trim(),
        whyItMatters: whyItMatters.trim() || undefined,
        tags,
      });
      setText("");
      setWhyItMatters("");
      setTags([]);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#f8f7ff] border border-[#e6e4ff] p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          Project updates for your colleague
        </h3>
        <p className="text-sm text-gray-600">
          Share informal, short updates: what changed, what was completed, new tools or processes, decisions. Human updates, not reports.
        </p>
      </div>

      {!readOnly && (
      <form onSubmit={handlePost} className="rounded-2xl bg-white border border-gray-200 p-6 space-y-4">
        <div>
          <label htmlFor="update-text" className="block text-sm font-medium text-gray-700 mb-2">
            What’s new?
          </label>
          <textarea
            id="update-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. We wrapped the migration to X. Sarah joined. We decided to…"
            rows={4}
            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Why it matters (optional)
          </label>
          <textarea
            value={whyItMatters}
            onChange={(e) => setWhyItMatters(e.target.value)}
            placeholder="e.g. This affects how we deploy. Worth knowing before you pick up feature work."
            rows={2}
            className="w-full rounded-xl border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tags (optional)
          </label>
          <div className="flex flex-wrap gap-2">
            {PROJECT_UPDATE_TAGS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => toggleTag(t)}
                className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                  tags.includes(t)
                    ? "bg-indigo-100 border-indigo-300 text-indigo-800"
                    : "bg-white border-gray-300 text-gray-600 hover:border-gray-400"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={posting || !text.trim()}
          className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {posting ? "Posting…" : "Post update"}
        </button>
      </form>
      )}

      <div className="space-y-3">
        <h4 className="text-base font-medium text-gray-800">Recent updates</h4>
        {loading ? (
          <p className="text-sm text-gray-500">Loading…</p>
        ) : updates.length === 0 ? (
          <p className="text-sm text-gray-500">No updates yet. Post one above.</p>
        ) : (
          <div className="space-y-2">
            {updates.map((u) => (
              <div
                key={u._id || u.timestamp}
                className="rounded-xl bg-white border border-gray-200 p-4"
              >
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                  <span className="font-medium text-gray-800">{u.author}</span>
                  <span>{formatDate(u.timestamp)}</span>
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{u.text}</p>
                {u.whyItMatters && (
                  <p className="text-xs text-gray-600 mt-2 italic">Why it matters: {u.whyItMatters}</p>
                )}
                {u.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {u.tags.map((t) => (
                      <span key={t} className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
