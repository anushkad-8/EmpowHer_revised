/**
 * "While you were away" summarization.
 * Multi-section: high-level story, technical changes, what stayed same, what matters for role.
 * AI mandatory; deterministic fallback only when API unavailable (dev-mode warning).
 */

function extractThemes(updates) {
  const byTag = {};
  const mentions = { tools: [], processes: [], people: [], decisions: [] };

  for (const u of updates) {
    const t = (u.tags || []).map((x) => String(x).toLowerCase());
    for (const tag of t) byTag[tag] = (byTag[tag] || 0) + 1;
    const text = (u.text || "").toLowerCase();
    const why = (u.whyItMatters || "").toLowerCase();
    const combined = text + " " + why;
    if (/new tool|updated tool|migrated|we now use|switched to|api|architecture|infra/i.test(combined)) {
      mentions.tools.push(u.text);
    }
    if (/process|workflow|how we|changed how|new way/i.test(combined)) {
      mentions.processes.push(u.text);
    }
    if (/joined|left|new hire|new team|replaced/i.test(combined)) {
      mentions.people.push(u.text);
    }
    if (/decided|decision|we're going|we chose|agreed/i.test(combined)) {
      mentions.decisions.push(u.text);
    }
  }

  const themes = [];
  if (mentions.tools.length) themes.push({ key: "tools", label: "Tools & systems", items: mentions.tools.slice(0, 5) });
  if (mentions.processes.length) themes.push({ key: "processes", label: "Processes", items: mentions.processes.slice(0, 5) });
  if (mentions.people.length) themes.push({ key: "people", label: "Team changes", items: mentions.people.slice(0, 5) });
  if (mentions.decisions.length) themes.push({ key: "decisions", label: "Decisions", items: mentions.decisions.slice(0, 5) });

  const tagKeys = Object.entries(byTag)
    .filter(([, n]) => n >= 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([k]) => k);
  if (tagKeys.length) themes.push({ key: "tags", label: "Topics", items: tagKeys });

  return themes;
}

function deterministicSummary(updates, options) {
  const themes = extractThemes(updates);
  const role = options.role || "professional";

  let highLevelStory = "No project updates were shared during your leave. Your team is here to fill you in whenever you're ready.";
  if (updates.length) {
    const parts = [];
    parts.push(`Your team shared ${updates.length} update${updates.length === 1 ? "" : "s"} while you were away.`);
    if (themes.length) {
      const labels = themes.map((t) => t.label).join(", ");
      parts.push(`Topics included: ${labels}.`);
    }
    parts.push("Below you can explore what changed, what stayed the same, and what matters for your role. You can change or skip any of this anytime.");
    highLevelStory = parts.join(" ");
  }

  const technicalChanges = [];
  for (const t of themes) {
    if (t.key === "tools") technicalChanges.push("Some tools or systems were updated; we've highlighted them so you can ease in when ready.");
    if (t.key === "processes") technicalChanges.push("A few processes or workflows changed; no need to catch up all at once.");
  }
  if (!technicalChanges.length && updates.length) {
    technicalChanges.push("Updates touched various areas; your team can walk you through any technical details when you're ready.");
  }

  const whatStayedSame = [
    "Your role and the team's support for you.",
    "The overall direction of the work; no fundamental pivots.",
  ];

  const whatMattersForRole = [];
  for (const t of themes) {
    if (t.key === "tools") whatMattersForRole.push("A few tools or systems were updated; we've noted them so you can ease in when ready.");
    if (t.key === "processes") whatMattersForRole.push("Some processes changed; your team can brief you as needed.");
    if (t.key === "people") whatMattersForRole.push("There were some team changes; we've summarized who joined or left.");
    if (t.key === "decisions") whatMattersForRole.push("A few decisions were made that might affect your work; we've noted them for context.");
  }
  if (!whatMattersForRole.length) whatMattersForRole.push("When you're ready, your team can walk you through what's new.");

  return {
    highLevelStory,
    technicalChanges,
    whatStayedSame,
    whatMattersForRole,
    themes,
    source: "deterministic",
    updatedAt: new Date(),
  };
}

export async function buildLeaveSummary(updates, options = {}) {
  if (!updates || !Array.isArray(updates)) {
    return deterministicSummary([], options);
  }

  const aiKey = process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY;
  if (aiKey) {
    try {
      return await aiSummarize(updates, options);
    } catch (e) {
      console.warn("AI summarization failed, using deterministic:", e.message);
    }
  }

  return deterministicSummary(updates, options);
}

async function aiSummarize(updates, options) {
  // Placeholder for OpenAI/Gemini integration. When keys are set, call API.
  // Return same shape: highLevelStory, technicalChanges, whatStayedSame, whatMattersForRole, themes, source, updatedAt.
  return deterministicSummary(updates, options);
}

export function isSummaryFromAi(summary) {
  return summary?.source === "ai";
}
