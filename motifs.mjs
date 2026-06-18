export const MOTIFS = [
  {
    id: 'checkpoint_suppression',
    name: 'Checkpoint suppression',
    summary: 'A powerful response is throttled by a gate; a harmful actor/process exploits the gate; selective relaxation restores function but creates collateral risk.',
    examples: ['immune checkpoint blockade', 'approval bottlenecks', 'permission systems', 'content moderation queues'],
    roles: [
      role('response_system','Powerful response system',['immune','t cell','defense','team','reviewer','detector','moderator','enforcer','worker','response','execution','pipeline','screening']),
      role('checkpoint','Regulatory checkpoint / gate',['checkpoint','approval','permission','gate','review','signoff','policy','threshold','control','suppress','brake','guardrail','escalation','compliance']),
      role('exploiter','Pathological actor or process exploiting gate',['tumor','cancer','fraud','spam','attacker','bug','low quality','backlog','gaming','abuse','bottleneck','delay','capture','avoidance']),
      role('inhibitor','Intervention that relaxes or reroutes gate',['blockade','inhibitor','override','bypass','default','fast track','delegation','exception','autonomy','unlock','release','remove','invert']),
      role('collateral_risk','Collateral damage if over-released',['autoimmune','toxicity','reckless','risk','false positive','overload','harm','unsafe','side effect','abuse','runaway','damage']),
      role('observable','Observable restoration signal',['response rate','throughput','cycle time','activation','conversion','resolution','clearance','accuracy','time to decision','latency','recovery'])
    ],
    intervention: 'Create a selective checkpoint inhibitor: relax the gate only for reversible, low-coupling cases while preserving strict review for irreversible/high-risk cases.',
    predictions: ['Gains concentrate where capable responders are blocked by passive review gates.', 'Latency falls before quality improves.', 'Side effects rise first in irreversible or tightly coupled cases.'],
    breaks: ['The gate is not suppressing a capable response.', 'No safe reversible subset exists.', 'Collateral damage is worse than the bottleneck.'],
    cheapTests: ['Time-box one reversible decision class with opt-out review.', 'Compare cycle time, error rate, and rollback count.', 'Run a pre-mortem on over-release failures.']
  },
  {
    id: 'chaperoned_transition',
    name: 'Chaperoned transition',
    summary: 'An unstable intermediate fails without temporary scaffolding; a chaperone stabilizes the transition, checks quality, then releases or routes to repair.',
    examples: ['protein folding chaperones', 'student onboarding', 'AI task planning', 'manufacturing changeovers'],
    roles: [
      role('intermediate','Unstable intermediate state',['intermediate','transition','onboarding','handoff','changeover','migration','draft','novice','prototype','partial','ambiguous','unstable','folding']),
      role('scaffold','Temporary scaffold or chaperone',['scaffold','mentor','template','wizard','checklist','coach','wrapper','guide','guardrail','playbook','buffer','support','chaperone']),
      role('quality_check','Quality-control checkpoint',['quality','review','validate','test','inspection','checkpoint','rubric','eval','acceptance','verification','qa','health check']),
      role('release','Release or degradation route',['release','graduate','deploy','handoff','route','rollback','degrade','discard','archive','promote','ship','exit']),
      role('misfold_risk','Failure if scaffold absent',['misfold','dropoff','failure','abandon','confusion','error','stuck','rework','collapse','churn','fragmentation','regression']),
      role('cost','Cost of maintaining scaffold',['cost','overhead','dependency','training','manual','slow','expensive','capacity','maintenance','attention'])
    ],
    intervention: 'Add temporary scaffolding around unstable states, then remove it when objective quality signals show the system can run unaided.',
    predictions: ['Failure clusters at transition boundaries.', 'Guidance improves completion before mastery.', 'Long-lived scaffolds create dependency and throughput drag.'],
    breaks: ['The state needs permanent infrastructure, not temporary scaffolding.', 'The scaffold hides failures instead of measuring them.', 'Quality cannot be checked before release.'],
    cheapTests: ['Add a checklist/wizard to one transition and measure dropoff.', 'A/B temporary coaching against permanent automation.', 'Track whether scaffold removal causes regression.']
  },
  {
    id: 'quorum_activation',
    name: 'Quorum activation',
    summary: 'Many weak local signals accumulate until a threshold triggers coordinated action; threshold choice trades speed against false activation.',
    examples: ['bacterial quorum sensing', 'distributed consensus', 'fraud detection', 'prediction markets'],
    roles: [
      role('weak_signals','Many weak signals',['signals','votes','alerts','indicators','sensor','weak','noisy','evidence','reports','mentions','observations','events']),
      role('threshold','Activation threshold',['threshold','quorum','consensus','majority','confidence','score','trigger','cutoff','activation','minimum','enough']),
      role('coordination','Coordinated response',['coordinate','mobilize','campaign','collective','synchronize','response','launch','escalate','deploy','align','action']),
      role('false_activation','False activation risk',['false positive','panic','spam','overreaction','premature','cascade','herd','runaway','alarm','noise']),
      role('latency','Delay cost',['delay','latency','slow','wait','late','time-sensitive','opportunity cost','stale']),
      role('locality','Local information',['local','distributed','decentralized','edge','field','individual','node','agent','sensor'])
    ],
    intervention: 'Replace a single authority with thresholded aggregation of local signals, then tune the threshold against false activation and delay cost.',
    predictions: ['A threshold improves robustness where local signals are noisy but partially independent.', 'Too low a threshold creates cascades; too high creates delay.', 'Local signals beat centralized judgment when central visibility is poor.'],
    breaks: ['Signals are correlated rather than independent.', 'Coordination costs dominate.', 'A central actor already has better information.'],
    cheapTests: ['Replay past cases with alternative thresholds.', 'Measure false positives and missed detections.', 'Run a small shadow quorum before changing decisions.']
  },
  {
    id: 'redundant_weak_sensing',
    name: 'Redundant weak sensing',
    summary: 'Reliable detection comes from fusing many noisy, partially independent signals instead of relying on one strong but brittle signal.',
    examples: ['immune surveillance', 'sensor fusion', 'market pricing', 'observability stacks'],
    roles: [
      role('weak_sensors','Weak/noisy sensors',['weak','noisy','sensor','proxy','metric','signal','indicator','partial','imperfect','soft signal','clue']),
      role('fusion','Fusion or aggregation layer',['aggregate','ensemble','combine','fusion','bayesian','score','model','consensus','weight','merge']),
      role('independence','Partial independence/diversity',['independent','diverse','orthogonal','uncorrelated','different','multi-modal','separate','heterogeneous','varied']),
      role('single_failure','Failure of authoritative source',['single point','blind spot','authority','central','one metric','overfit','bias','failure','missing','brittle']),
      role('calibration','Calibration/weighting',['calibrate','weight','confidence','precision','recall','ground truth','validate','score','trust','reliability']),
      role('cost_noise','Noise and maintenance cost',['noise','false positive','cost','overhead','alert fatigue','maintenance','complexity','expensive','burden'])
    ],
    intervention: 'Add a fusion layer over diverse weak signals, weighting independence and calibration rather than raw signal volume.',
    predictions: ['Blind spots appear where one metric dominates.', 'Diverse weak signals outperform a stronger biased single signal.', 'Value decays when sensors share the same upstream source.'],
    breaks: ['Weak sensors are not independent.', 'Calibration data is unavailable.', 'The fusion layer becomes too opaque to trust.'],
    cheapTests: ['Build a small ensemble from existing indicators.', 'Compare to the current authoritative metric on past cases.', 'Remove correlated indicators and see whether performance holds.']
  },
  {
    id: 'adaptive_adversary_loop',
    name: 'Adaptive adversary loop',
    summary: 'An intervention changes the opponent; static defenses decay as adversaries adapt, so the system needs monitoring, randomization, and rotation.',
    examples: ['antibiotic resistance', 'spam filtering', 'cybersecurity', 'tax avoidance'],
    roles: [
      role('adversary','Adaptive adversary',['adversary','attacker','fraud','spam','pathogen','tumor','competitor','gaming','abuse','evasion','resistance','opponent']),
      role('defense','Current defense/intervention',['defense','filter','policy','drug','rule','model','control','intervention','moderation','detector','firewall','treatment']),
      role('selection_pressure','Selection pressure from defense',['selection','pressure','adapt','evolve','learn','incentive','respond','arms race','resistance','feedback','countermeasure']),
      role('decay','Decay of static solution',['decay','stale','bypass','evade','workaround','resistant','drift','degrade','obsolete','fail over time']),
      role('monitoring','Continuous monitoring',['monitor','surveillance','observe','logs','tracking','drift','early warning','telemetry','dashboard','mutation','anomaly']),
      role('rotation','Rotation/randomization/portfolio',['rotate','randomize','portfolio','diversify','mix','adaptive','dynamic','update','cycle','variation','red team'])
    ],
    intervention: 'Treat the solution as an adaptive game: monitor adaptation, rotate defenses, randomize exposure, and optimize portfolios rather than a single static rule.',
    predictions: ['Initial gains decay without monitoring.', 'Adversaries cluster around the cheapest evasion path.', 'Randomization helps more than another static rule.'],
    breaks: ['There is no adaptive opponent.', 'Adaptation cost is too high for the opponent to matter.', 'Randomization harms legitimate users more than adversaries.'],
    cheapTests: ['Look for performance decay after past interventions.', 'Run a red-team evasion exercise.', 'Compare static versus rotating policies on a small segment.']
  },
  {
    id: 'bottleneck_inversion',
    name: 'Bottleneck inversion',
    summary: 'System output is constrained by a hidden narrow gate; the best move is not more input but relieving, moving, or inverting the bottleneck.',
    examples: ['enzyme rate limits', 'hospital bed flow', 'GPU memory bandwidth', 'court backlogs'],
    roles: [
      role('input_pressure','High upstream input pressure',['demand','queue','volume','backlog','requests','load','traffic','cases','patients','jobs','submissions','throughput']),
      role('narrow_gate','Narrow gate / rate limit',['bottleneck','constraint','rate limit','capacity','gate','limited','scarce','bandwidth','approval','slot','bed','memory','reviewer']),
      role('downstream_idle','Downstream capacity idle or starved',['idle','starved','waiting','underused','unused','slack','empty','blocked','dependency','handoff']),
      role('input_fallacy','Mistaken solution: add more input',['more input','hire more','more leads','more data','more money','scale acquisition','increase demand','add volume']),
      role('relief','Bottleneck relief or inversion',['relieve','move','invert','parallelize','triage','batch','preprocess','cache','delegate','decouple','prioritize','reroute']),
      role('new_constraint','New bottleneck after relief',['new bottleneck','shift','constraint moves','next limit','second order','downstream risk','queue moves'])
    ],
    intervention: 'Instrument the flow, identify the binding constraint, and redesign around it before adding upstream input.',
    predictions: ['More upstream input worsens queueing without improving output.', 'Small changes at the constraint produce disproportionate gains.', 'After relief, a new bottleneck appears elsewhere.'],
    breaks: ['The apparent bottleneck is not causally binding.', 'Demand is low rather than capacity constrained.', 'Moving the gate creates worse downstream failure.'],
    cheapTests: ['Map cycle time by stage for 20 recent cases.', 'Run a one-week constraint-relief experiment.', 'Measure total output, not local throughput.']
  },
  {
    id: 'niche_construction',
    name: 'Niche construction',
    summary: 'Agents modify their environment so future success becomes easier; the durable advantage is the shaped niche, not just the agent.',
    examples: ['beavers and wetlands', 'tumor microenvironments', 'developer ecosystems', 'platform marketplaces'],
    roles: [
      role('agent','Agent shaping environment',['agent','organism','startup','platform','community','team','institution','tumor','builder','developer','ecosystem']),
      role('environment','Modifiable environment',['environment','niche','market','ecosystem','habitat','community','infrastructure','rules','tooling','network','culture','microenvironment']),
      role('modification','Environmental modification',['shape','construct','modify','change','build','standardize','seed','subsidize','educate','tooling','incentivize','curate']),
      role('feedback','Positive feedback / lock-in',['feedback','lock-in','network effect','compound','flywheel','self reinforcing','retention','habit','path dependence']),
      role('externality','Externality or ecological cost',['externality','cost','crowding','pollution','capture','dependency','monopoly','fragile','harm','exclusion']),
      role('success_metric','Changed future success metric',['retention','growth','survival','adoption','conversion','resilience','fitness','success','productivity','activation'])
    ],
    intervention: 'Change the local environment — tools, incentives, defaults, education, standards — so future actors succeed with less force.',
    predictions: ['Performance improves after environmental changes even without changing the actor.', 'Early subsidies or tooling have delayed but compounding returns.', 'The shaped niche creates dependency or exclusion risks.'],
    breaks: ['The environment is not modifiable by the actor.', 'Benefits do not compound.', 'The niche helps insiders but harms system-level health.'],
    cheapTests: ['Identify one environmental default to change.', 'Measure downstream activation or retention.', 'Audit who is excluded by the new niche.']
  },
  {
    id: 'error_correction',
    name: 'Error-correction layer',
    summary: 'Reliable output is produced by redundancy, local error detection, and correction before errors cascade.',
    examples: ['error-correcting codes', 'DNA repair', 'software tests', 'medical diagnosis pipelines'],
    roles: [
      role('message','Signal/message that must survive noise',['message','signal','diagnosis','decision','handoff','data','claim','instruction','plan','result','record']),
      role('noise','Noise / distortion channel',['noise','error','missing','distortion','bias','corruption','ambiguity','miscommunication','uncertainty','fault']),
      role('redundancy','Redundancy/check bits',['redundancy','duplicate','backup','parity','check','second read','cross check','independent review','repeat','replicate']),
      role('detection','Error detection',['detect','test','validate','flag','assertion','alarm','screen','review','monitor','diagnostic','inspection']),
      role('correction','Correction before cascade',['correct','repair','rollback','fix','reconcile','update','patch','intervene','clarify','reroute']),
      role('overhead','Overhead / latency tradeoff',['overhead','latency','cost','slow','burden','friction','extra step','time','complexity'])
    ],
    intervention: 'Introduce lightweight redundancy and local correction points before errors become expensive downstream failures.',
    predictions: ['Small upstream errors create nonlinear downstream costs.', 'A little redundancy outperforms late-stage repair.', 'Overhead is acceptable only at high-leverage error points.'],
    breaks: ['Error costs are low or easily reversible.', 'Redundancy adds more noise than correction.', 'The correction point is too late in the cascade.'],
    cheapTests: ['Sample 30 failures and trace first-error location.', 'Add one upstream validation step.', 'Compare rework cost before and after.']
  }
];

function role(key, label, cues) {
  return { key, label, cues };
}
