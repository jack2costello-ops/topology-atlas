import assert from 'node:assert/strict';
import { generateLeads, cueMatched } from '../src/engine.mjs';
import { MOTIFS } from '../src/motifs.mjs';

assert.equal(cueMatched('Approval gates slow the team.', 'approval'), true);
assert.equal(cueMatched('This is a checkpoint pathway.', 'checkpoint'), true);
assert.equal(cueMatched('This is not about cats.', 't cell'), false);

const sourceText = `Cancer exploits checkpoint pathways such as PD-1. Checkpoint blockade inhibitors release a suppressed T cell immune response against tumor cells. Response rate and activation are observable, but autoimmune toxicity and side effects are risks.`;
const targetText = `A product team is slowed by approval gates and signoff policies. The backlog grows while capable workers wait for passive review. A default-to-execution override for reversible decisions could reduce cycle time, but reckless execution and unsafe changes are collateral risks.`;

const leads = generateLeads({ sourceText, targetText, motifs: MOTIFS, selectedMotifId: 'checkpoint_suppression', strictness: 1 });
assert.equal(leads.length, 1);
assert.equal(leads[0].motifId, 'checkpoint_suppression');
assert.ok(leads[0].score >= 40, `expected meaningful score, got ${leads[0].score}`);
assert.ok(leads[0].mapping.some(row => row.confidence > 0));

const weak = generateLeads({ sourceText: 'cats and clouds', targetText: 'tables and chairs', motifs: MOTIFS, selectedMotifId: 'checkpoint_suppression', strictness: 1 });
assert.equal(weak[0].score, 0);

console.log('engine tests passed');
