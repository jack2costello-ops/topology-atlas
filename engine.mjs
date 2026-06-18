export function normalize(text) {
  return String(text || '').toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"');
}

export function cueMatched(text, cue) {
  const haystack = normalize(text);
  const needle = normalize(cue).trim();
  if (!needle) return false;
  if (needle.includes(' ')) return haystack.includes(needle);
  return new RegExp(`(^|[^a-z0-9])${escapeRegExp(needle)}([^a-z0-9]|$)`, 'i').test(haystack);
}

export function roleEvidence(text, role) {
  const cues = role.cues.filter(cue => cueMatched(text, cue));
  const snippets = extractSnippets(text, cues).slice(0, 3);
  const score = Math.min(1, cues.length / Math.min(3, Math.max(1, role.cues.length / 4)));
  return { ...role, matched: cues, snippets, score };
}

export function analyzeMotif(text, motif) {
  const roles = motif.roles.map(role => roleEvidence(text, role));
  const covered = roles.filter(r => r.score > 0);
  const coverage = covered.length / roles.length;
  const support = roles.reduce((sum, r) => sum + r.score, 0) / roles.length;
  const missing = roles.filter(r => r.score === 0).map(r => r.label);
  return { motifId: motif.id, motifName: motif.name, roles, coverage, support, missing };
}

export function generateLeads({ sourceText, targetText, motifs, selectedMotifId = 'all', strictness = 1 }) {
  const chosen = selectedMotifId === 'all' ? motifs : motifs.filter(m => m.id === selectedMotifId);
  return chosen.map(motif => buildLead({ sourceText, targetText, motif, strictness }))
    .filter(lead => lead.score >= (selectedMotifId === 'all' ? 18 : 0))
    .sort((a, b) => b.score - a.score);
}

export function buildLead({ sourceText, targetText, motif, strictness = 1 }) {
  const source = analyzeMotif(sourceText, motif);
  const target = analyzeMotif(targetText, motif);
  const mapping = motif.roles.map((role, index) => {
    const s = source.roles[index];
    const t = target.roles[index];
    const confidence = Math.sqrt(s.score * t.score);
    return {
      roleKey: role.key,
      roleLabel: role.label,
      sourceEvidence: evidenceLabel(s),
      targetEvidence: evidenceLabel(t),
      sourceSnippets: s.snippets,
      targetSnippets: t.snippets,
      confidence
    };
  });
  const topologyMatch = average(mapping.map(row => row.confidence));
  const roleCoverage = mapping.filter(row => row.confidence > 0).length / mapping.length;
  const sourceStrength = Math.sqrt(source.coverage * source.support);
  const targetStrength = Math.sqrt(target.coverage * target.support);
  const portability = Math.min(1, 0.32 + topologyMatch * 0.48 + roleCoverage * 0.2);
  const testability = cheapTestability(motif);
  const riskPenalty = Math.min(0.55, (target.missing.length / motif.roles.length) * 0.38 + safetyRisk(targetText) * 0.17);
  const raw = 100 * sourceStrength * targetStrength * portability * (0.72 + 0.28 * testability) * (1 - riskPenalty);
  const score = Math.round(Math.max(0, Math.min(100, raw / Number(strictness || 1))));
  const grade = score >= 72 ? 'A' : score >= 56 ? 'B' : score >= 38 ? 'C' : 'D';
  return {
    id: `${motif.id}:${hash(sourceText + targetText).slice(0, 8)}`,
    motifId: motif.id,
    motifName: motif.name,
    motifSummary: motif.summary,
    title: `${motif.name}: ${portableTitle(motif)}`,
    score,
    grade,
    factors: {
      sourceStrength: round(sourceStrength),
      targetStrength: round(targetStrength),
      topologyMatch: round(topologyMatch),
      roleCoverage: round(roleCoverage),
      portability: round(portability),
      testability: round(testability),
      riskPenalty: round(riskPenalty)
    },
    source,
    target,
    mapping,
    intervention: motif.intervention,
    predictions: motif.predictions,
    breaks: motif.breaks,
    cheapTests: motif.cheapTests,
    claimBoundary: claimBoundary(grade, target.missing, mapping)
  };
}

function evidenceLabel(roleEvidence) {
  if (!roleEvidence.matched.length) return 'No clear cue found';
  return roleEvidence.matched.slice(0, 5).join(', ');
}

function claimBoundary(grade, missing, mapping) {
  const weakRows = mapping.filter(row => row.confidence < 0.34).map(row => row.roleLabel);
  if (grade === 'A') return 'Strong structural lead, still not a validated claim. Expert review should focus on the weakest mapping rows and safety conditions.';
  if (grade === 'B') return 'Promising topology match. Treat as an exploration lead until missing roles are validated.';
  if (grade === 'C') return `Weak-to-moderate lead. Do not promote without checking: ${weakRows.slice(0, 3).join('; ') || missing.slice(0, 3).join('; ')}.`;
  return `Speculative analogy. Current evidence is insufficient, especially: ${weakRows.slice(0, 3).join('; ') || missing.slice(0, 3).join('; ')}.`;
}

function cheapTestability(motif) {
  return Math.min(1, 0.55 + (motif.cheapTests?.length || 0) * 0.08 + (motif.predictions?.length || 0) * 0.04);
}

function safetyRisk(text) {
  const risky = ['medical','patient','clinical','safety','harm','legal','compliance','financial','children','security','privacy','irreversible','critical'];
  const hits = risky.filter(cue => cueMatched(text, cue)).length;
  return Math.min(1, hits / 4);
}

function portableTitle(motif) {
  const fragments = {
    checkpoint_suppression: 'selectively relax a blocking gate',
    chaperoned_transition: 'scaffold an unstable transition',
    quorum_activation: 'threshold many weak local signals',
    redundant_weak_sensing: 'fuse weak independent signals',
    adaptive_adversary_loop: 'rotate defenses against adaptation',
    bottleneck_inversion: 'move the true constraint',
    niche_construction: 'shape the environment for future success',
    error_correction: 'catch errors before cascade'
  };
  return fragments[motif.id] || 'transfer a mechanism topology';
}

function extractSnippets(text, cues) {
  if (!text || !cues.length) return [];
  const sentences = String(text).split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(Boolean);
  const snippets = [];
  for (const sentence of sentences) {
    if (cues.some(cue => cueMatched(sentence, cue))) snippets.push(sentence.length > 220 ? `${sentence.slice(0, 217)}…` : sentence);
  }
  return [...new Set(snippets)];
}

function average(numbers) {
  return numbers.length ? numbers.reduce((a, b) => a + b, 0) / numbers.length : 0;
}

function round(n) {
  return Math.round(n * 100) / 100;
}

function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return (h >>> 0).toString(16);
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
