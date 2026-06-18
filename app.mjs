import { MOTIFS } from './motifs.mjs';
import { generateLeads } from './engine.mjs';
import { fetchOpenAlexNotes, snippetsToNotes } from './openalex.mjs';

const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const pct = n => `${Math.round((Number(n) || 0) * 100)}%`;

const state = {
  leads: [],
  selectedLeadId: null,
  snippets: [],
  portfolio: loadPortfolio()
};

const DEMO = {
  sourceDomain: 'immune checkpoint therapy',
  targetDomain: 'organizational decision gates',
  motifId: 'checkpoint_suppression',
  sourceNotes: `Cancer can suppress T cell immune response by exploiting checkpoint pathways such as PD-1/PD-L1 and CTLA-4. Checkpoint blockade inhibitors relax a regulatory brake so capable T cells can attack tumor cells. The observable restoration signals include response rate, durable remission, and immune activation. The intervention also creates collateral risk: autoimmune toxicity, inflammation, and other side effects if the response is over-released.`,
  targetNotes: `A capable product team is slowed by approval gates, signoff policies, and compliance review. The backlog grows because many reversible, low-risk decisions wait for passive reviewers. Some low quality projects survive because nobody owns rejection and delays are safer than action. A possible intervention is to invert the default for reversible decisions: allow execution unless a named reviewer blocks within 48 hours. Observable signals include cycle time, rollback rate, throughput, and decision latency. Collateral risk includes reckless execution, unsafe changes, and stakeholder overload.`
};

init();

function init() {
  renderMotifSelect();
  wireEvents();
  loadDemo();
  run();
}

function renderMotifSelect() {
  $('motifSelect').innerHTML = '<option value="all">All motifs</option>' + MOTIFS.map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('');
}

function wireEvents() {
  $('demoBtn').addEventListener('click', () => { loadDemo(); run(); });
  $('runBtn').addEventListener('click', run);
  $('fetchBtn').addEventListener('click', fetchNotes);
  $('exportBtn').addEventListener('click', exportJson);
  $('clearPortfolio').addEventListener('click', () => { state.portfolio = []; savePortfolio(); renderPortfolio(); renderMetrics(); toast('Portfolio cleared.'); });
  document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => showView(tab.dataset.view)));
  $('leads').addEventListener('click', onLeadClick);
  $('portfolio').addEventListener('click', onPortfolioClick);
}

function loadDemo() {
  $('sourceDomain').value = DEMO.sourceDomain;
  $('targetDomain').value = DEMO.targetDomain;
  $('motifSelect').value = DEMO.motifId;
  $('sourceNotes').value = DEMO.sourceNotes;
  $('targetNotes').value = DEMO.targetNotes;
  setStatus('Demo loaded. Generate leads to inspect the topology transfer.');
}

function run() {
  const sourceText = `${$('sourceDomain').value}. ${$('sourceNotes').value}`;
  const targetText = `${$('targetDomain').value}. ${$('targetNotes').value}`;
  const strictness = Number($('strictness').value);
  const selectedMotifId = $('motifSelect').value;
  state.leads = generateLeads({ sourceText, targetText, motifs: MOTIFS, selectedMotifId, strictness });
  state.selectedLeadId = state.leads[0]?.id || null;
  renderAll();
  setStatus(state.leads.length ? `Generated ${state.leads.length} analogical lead${state.leads.length === 1 ? '' : 's'}.` : 'No robust topology matches yet. Add more structural notes or lower strictness.');
}

async function fetchNotes() {
  const sourceDomain = $('sourceDomain').value.trim();
  const targetDomain = $('targetDomain').value.trim();
  if (!sourceDomain || !targetDomain) return toast('Add both source and target domains first.');
  $('fetchBtn').disabled = true;
  setStatus('Fetching OpenAlex snippets for both domains...');
  try {
    const [sourceSnippets, targetSnippets] = await Promise.all([
      fetchOpenAlexNotes(sourceDomain, 5),
      fetchOpenAlexNotes(targetDomain, 5)
    ]);
    state.snippets = [
      ...sourceSnippets.map(s => ({ ...s, side: 'source' })),
      ...targetSnippets.map(s => ({ ...s, side: 'target' }))
    ];
    $('sourceNotes').value = `${$('sourceNotes').value.trim()}\n\n${snippetsToNotes(sourceSnippets)}`.trim();
    $('targetNotes').value = `${$('targetNotes').value.trim()}\n\n${snippetsToNotes(targetSnippets)}`.trim();
    run();
    toast('Imported public snippets and regenerated leads.');
  } catch (error) {
    setStatus(`OpenAlex fetch failed: ${error.message}. Pasted notes and demo still work offline.`);
  } finally {
    $('fetchBtn').disabled = false;
    renderSnippets();
  }
}

function renderAll() {
  renderMetrics();
  renderLeads();
  renderMotifs();
  renderSelected();
  renderAudit();
  renderSnippets();
  renderPortfolio();
}

function renderMetrics() {
  const avgCoverage = state.leads.length ? state.leads.reduce((sum, l) => sum + l.factors.roleCoverage, 0) / state.leads.length : 0;
  const strictnessLabel = $('strictness').selectedOptions[0]?.textContent || 'Balanced';
  $('metrics').innerHTML = metric(state.leads.length, 'leads') + metric(MOTIFS.length, 'motifs') + metric(pct(avgCoverage), 'avg role coverage') + metric(strictnessLabel, 'strictness') + metric(state.portfolio.length, 'saved');
}

function metric(num, label) {
  return `<div class="metric"><div class="num">${esc(num)}</div><div class="lbl">${esc(label)}</div></div>`;
}

function renderLeads() {
  if (!state.leads.length) {
    $('leads').innerHTML = `<div class="empty">No leads yet. The engine is deliberately conservative: it wants source and target roles, not just similar words.</div>`;
    return;
  }
  $('leads').innerHTML = state.leads.map(leadCard).join('');
}

function leadCard(lead) {
  const gradeClass = lead.grade === 'D' ? 'low' : lead.grade === 'C' ? 'mid' : '';
  return `<article class="card" data-lead-id="${esc(lead.id)}">
    <div class="topline"><span class="score">${lead.score}</span><span class="grade ${gradeClass}">Grade ${lead.grade}</span></div>
    <h3>${esc(lead.title)}</h3>
    <p>${esc(lead.motifSummary)}</p>
    <div class="tagrow">
      <span class="tag good">topology ${pct(lead.factors.topologyMatch)}</span>
      <span class="tag">coverage ${pct(lead.factors.roleCoverage)}</span>
      <span class="tag warn">risk ${pct(lead.factors.riskPenalty)}</span>
    </div>
    ${bars(lead.factors)}
    <p><strong>Transfer candidate:</strong> ${esc(lead.intervention)}</p>
    <p><strong>Claim boundary:</strong> ${esc(lead.claimBoundary)}</p>
    <details>
      <summary>Predictions, breaks, cheap tests</summary>
      ${listBlock('Predictions', lead.predictions)}
      ${listBlock('Break conditions', lead.breaks)}
      ${listBlock('Cheap tests', lead.cheapTests)}
    </details>
    <div class="actions">
      <button class="secondary" data-action="select" type="button">Inspect mapping</button>
      <button class="ghost" data-action="save" type="button">Save</button>
    </div>
  </article>`;
}

function bars(factors) {
  const rows = [
    ['source', factors.sourceStrength], ['target', factors.targetStrength], ['topology', factors.topologyMatch], ['portability', factors.portability], ['testability', factors.testability]
  ];
  return `<div class="bars">${rows.map(([label, value]) => `<div class="bar"><span>${esc(label)}</span><span class="bartrack"><span class="barfill" style="width:${Math.round(value * 100)}%"></span></span><span>${pct(value)}</span></div>`).join('')}</div>`;
}

function listBlock(title, items) {
  return `<p class="small muted"><strong>${esc(title)}</strong></p><ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;
}

function renderMotifs() {
  $('motifs').innerHTML = MOTIFS.map(motif => `<article class="card">
    <h3>${esc(motif.name)}</h3>
    <p>${esc(motif.summary)}</p>
    <div class="tagrow">${motif.examples.map(e => `<span class="tag">${esc(e)}</span>`).join('')}</div>
    <details><summary>Roles</summary><table><thead><tr><th>Role</th><th>Cues</th></tr></thead><tbody>${motif.roles.map(r => `<tr><td>${esc(r.label)}</td><td>${esc(r.cues.slice(0, 9).join(', '))}</td></tr>`).join('')}</tbody></table></details>
  </article>`).join('');
}

function renderSelected() {
  const lead = selectedLead();
  if (!lead) {
    $('map').innerHTML = `<div class="empty">Select a lead to map.</div>`;
    $('mapping').innerHTML = `<div class="empty">No mapping selected.</div>`;
    return;
  }
  $('map').innerHTML = topologySvg(lead);
  $('mapping').innerHTML = mappingTable(lead);
}

function selectedLead() {
  return state.leads.find(l => l.id === state.selectedLeadId) || state.leads[0];
}

function mappingTable(lead) {
  return `<table><thead><tr><th>Role</th><th>Source evidence</th><th>Target evidence</th><th>Confidence</th></tr></thead><tbody>${lead.mapping.map(row => `<tr>
    <td>${esc(row.roleLabel)}</td><td>${esc(row.sourceEvidence)}</td><td>${esc(row.targetEvidence)}</td><td>${pct(row.confidence)}</td>
  </tr>`).join('')}</tbody></table>`;
}

function topologySvg(lead) {
  const roles = lead.mapping;
  const width = 760, height = 440, cx = width / 2, cy = height / 2, radius = 150;
  const points = roles.map((row, i) => {
    const angle = (Math.PI * 2 * i / roles.length) - Math.PI / 2;
    return { ...row, x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
  });
  const edges = points.map((p, i) => [p, points[(i + 1) % points.length]]);
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Topology map for ${esc(lead.motifName)}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9cbfff"/><stop offset="1" stop-color="#8debd2"/></linearGradient></defs>
    ${edges.map(([a,b]) => `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="rgba(255,255,255,.18)" stroke-width="2"/>`).join('')}
    ${points.map(p => `<g><circle cx="${p.x}" cy="${p.y}" r="42" fill="${p.confidence > .55 ? 'url(#g)' : p.confidence > .2 ? '#4b536c' : '#2a3042'}" opacity=".92"/><text class="nodeText" x="${p.x}" y="${p.y - 3}">${esc(shorten(p.roleLabel, 16))}</text><text class="edgeText" x="${p.x}" y="${p.y + 15}">${pct(p.confidence)}</text></g>`).join('')}
    <text x="${cx}" y="${cy - 8}" class="nodeText" style="font-size:16px">${esc(lead.motifName)}</text>
    <text x="${cx}" y="${cy + 14}" class="edgeText">score ${lead.score} · topology ${pct(lead.factors.topologyMatch)}</text>
  </svg>`;
}

function renderAudit() {
  const lead = selectedLead();
  if (!lead) { $('audit').innerHTML = `<div class="empty">No lead selected.</div>`; return; }
  $('audit').innerHTML = lead.mapping.map(row => `<div class="item">
    <strong>${esc(row.roleLabel)} <span class="muted">${pct(row.confidence)}</span></strong>
    <p class="small"><b>Source cues:</b> ${esc(row.sourceEvidence)}</p>
    <p class="small"><b>Target cues:</b> ${esc(row.targetEvidence)}</p>
    ${row.sourceSnippets.length ? `<p class="small muted"><b>Source snippet:</b> ${esc(row.sourceSnippets[0])}</p>` : ''}
    ${row.targetSnippets.length ? `<p class="small muted"><b>Target snippet:</b> ${esc(row.targetSnippets[0])}</p>` : ''}
  </div>`).join('');
}

function renderSnippets() {
  if (!state.snippets.length) { $('snippets').innerHTML = `<div class="empty">No public snippets imported in this session.</div>`; return; }
  $('snippets').innerHTML = state.snippets.map(s => `<div class="item"><strong>${esc(s.title)}</strong><p class="small muted">${esc(s.side)} · ${esc(s.year)} · cited by ${esc(s.citedBy)}</p><p>${esc(s.abstract || 'No abstract available.')}</p></div>`).join('');
}

function renderPortfolio() {
  if (!state.portfolio.length) { $('portfolio').innerHTML = `<div class="empty">No saved leads yet.</div>`; return; }
  $('portfolio').innerHTML = state.portfolio.map(lead => `<article class="card" data-lead-id="${esc(lead.id)}"><div class="topline"><span class="score">${lead.score}</span><span class="grade">Grade ${lead.grade}</span></div><h3>${esc(lead.title)}</h3><p>${esc(lead.claimBoundary)}</p><div class="actions"><button class="ghost" data-action="remove" type="button">Remove</button></div></article>`).join('');
}

function onLeadClick(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const card = event.target.closest('[data-lead-id]');
  const lead = state.leads.find(l => l.id === card?.dataset.leadId);
  if (!lead) return;
  if (button.dataset.action === 'select') {
    state.selectedLeadId = lead.id;
    renderSelected();
    renderAudit();
    showView('mapView');
  }
  if (button.dataset.action === 'save') {
    if (!state.portfolio.some(item => item.id === lead.id)) state.portfolio.push(lead);
    savePortfolio();
    renderPortfolio();
    renderMetrics();
    toast('Lead saved to portfolio.');
  }
}

function onPortfolioClick(event) {
  const button = event.target.closest('button[data-action="remove"]');
  if (!button) return;
  const card = event.target.closest('[data-lead-id]');
  state.portfolio = state.portfolio.filter(item => item.id !== card?.dataset.leadId);
  savePortfolio();
  renderPortfolio();
  renderMetrics();
}

function showView(viewId) {
  document.querySelectorAll('.tab').forEach(tab => tab.classList.toggle('active', tab.dataset.view === viewId));
  document.querySelectorAll('.view').forEach(view => view.classList.toggle('active', view.id === viewId));
}

function exportJson() {
  const payload = {
    exportedAt: new Date().toISOString(),
    sourceDomain: $('sourceDomain').value,
    targetDomain: $('targetDomain').value,
    strictness: $('strictness').value,
    leads: state.leads,
    portfolio: state.portfolio
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `topology-atlas-${Date.now()}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function loadPortfolio() {
  try { return JSON.parse(localStorage.getItem('topologyAtlasPortfolio') || '[]'); } catch { return []; }
}
function savePortfolio() { localStorage.setItem('topologyAtlasPortfolio', JSON.stringify(state.portfolio)); }
function setStatus(message) { $('status').textContent = message; }
function toast(message) { const el = $('toast'); el.textContent = message; el.style.display = 'block'; clearTimeout(window.__toast); window.__toast = setTimeout(() => el.style.display = 'none', 3000); }
function shorten(text, max) { return String(text).length > max ? `${String(text).slice(0, max - 1)}…` : String(text); }
