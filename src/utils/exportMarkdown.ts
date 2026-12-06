import type { DecisionAnalysis } from '../types/decision';
import { computeStandings } from './scoring';

export function buildDecisionMarkdown(analysis: DecisionAnalysis): string {
  const standings = computeStandings(analysis);
  const lines: string[] = [];

  lines.push(`# ${analysis.title}`);
  lines.push('');
  lines.push(`**Decision Prompt:** ${analysis.prompt}`);
  if (analysis.context) {
    lines.push(`**Context & Priorities:** ${analysis.context}`);
  }
  lines.push('');
  lines.push(`## Tiebreaker Verdict`);
  lines.push(`**${analysis.verdict.headline}**`);
  lines.push('');
  lines.push(analysis.verdict.summary);
  lines.push('');
  lines.push('### Weighted Standings');
  for (const s of [...standings].sort((a, b) => a.rank - b.rank)) {
    lines.push(
      `- **#${s.rank} ${s.option.name}**: ${s.weightedAverage.toFixed(1)} / 10 (${s.percentage}%)`
    );
  }
  lines.push('');

  lines.push('## Pros & Cons');
  for (const pc of analysis.prosAndCons) {
    lines.push(`### ${pc.optionName}`);
    if (pc.summary) lines.push(`_${pc.summary}_`);
    lines.push('');
    lines.push('**Pros:**');
    for (const p of pc.pros.filter((item) => !item.dismissed)) {
      lines.push(`- [${p.impact.toUpperCase()}] **${p.text}** — ${p.detail}`);
    }
    lines.push('');
    lines.push('**Cons:**');
    for (const c of pc.cons.filter((item) => !item.dismissed)) {
      lines.push(`- [${c.impact.toUpperCase()}] **${c.text}** — ${c.detail}`);
    }
    lines.push('');
  }

  lines.push('## Weighted Comparison Table');
  const headers = ['Criterion', 'Weight', ...analysis.options.map((o) => o.name)];
  lines.push(`| ${headers.join(' | ')} |`);
  lines.push(`| ${headers.map(() => '---').join(' | ')} |`);
  for (const crit of analysis.comparison.criteria) {
    const row = analysis.comparison.rows.find((r) => r.criterionId === crit.id);
    const cells = analysis.options.map((opt) => {
      const cell = row?.cells.find((c) => c.optionId === opt.id);
      return cell ? `${cell.score}/10 — ${cell.summary}` : '—';
    });
    lines.push(`| ${crit.name} | ${crit.weight}x | ${cells.join(' | ')} |`);
  }
  lines.push('');

  lines.push('## SWOT Analysis');
  for (const swot of analysis.swot) {
    lines.push(`### ${swot.optionName}`);
    lines.push('**Strengths:**');
    swot.strengths.forEach((s) => lines.push(`- ${s}`));
    lines.push('**Weaknesses:**');
    swot.weaknesses.forEach((w) => lines.push(`- ${w}`));
    lines.push('**Opportunities:**');
    swot.opportunities.forEach((o) => lines.push(`- ${o}`));
    lines.push('**Threats:**');
    swot.threats.forEach((t) => lines.push(`- ${t}`));
    lines.push('');
  }

  if (analysis.verdict.nextStep) {
    lines.push('## Recommended Next Step');
    lines.push(analysis.verdict.nextStep);
  }

  return lines.join('\n');
}
