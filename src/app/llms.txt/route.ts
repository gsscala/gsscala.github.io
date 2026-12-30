import {
  HUMAN_INPUT_BENCHMARK,
  HUMAN_INPUT_FORM_RESULT,
  HUMAN_INPUT_INSTALL,
  HUMAN_INPUT_PACKAGES,
  HUMAN_INPUT_RECORDINGS,
  HUMAN_INPUT_SERIES,
} from "@/data/humanInput";
import { LLM_BENCHMARK } from "@/data/llmBenchmark";
import {
  EDUCATION,
  EXPERIENCE,
  FEATURED_PROJECT,
  HONORS,
  LANGUAGES_NOTE,
  PROJECT_BRIEFS,
  REPOSITORIES,
  RESEARCH,
  SITE,
  SKILLS,
} from "@/data/profile";
import { SIGNED_NETWORKS } from "@/data/signedNetworks";

export const dynamic = "force-static";

function fmtSigned(value: number, digits = 2): string {
  const fixed = value.toFixed(digits);
  return value > 0 ? `+${fixed}` : fixed;
}

function buildLlmsTxt(): string {
  const baseUrl = `https://${SITE.domain}`;

  const experienceSection = EXPERIENCE.map((item) => {
    const bullets = item.highlights.map((h) => `- ${h}`).join("\n");
    return [
      `### ${item.company}: ${item.role}`,
      `${item.period} | ${item.location}`,
      "",
      item.summary,
      "",
      bullets,
      "",
      `Stack: ${item.stack}`,
    ].join("\n");
  }).join("\n\n");

  const researchMetrics = RESEARCH.metrics
    .map((m) => `- ${m.label}: ${m.value}`)
    .join("\n");

  const networkRows = SIGNED_NETWORKS.map((n) => {
    const rw = n.rw !== undefined ? n.rw.toFixed(3) : "N/A";
    const zw = n.zw !== undefined ? fmtSigned(n.zw) : "N/A";
    return `| ${n.name} | ${n.balancedPct.toFixed(1)}% | ${fmtSigned(n.zHom[0])} | ${fmtSigned(n.zHet[0])} | ${rw} | ${zw} |`;
  }).join("\n");

  const sortedModels = [...LLM_BENCHMARK].sort((a, b) => b.sst.qwk - a.sst.qwk);
  const llmRows = sortedModels
    .map((m) => {
      const label = m.isDeployedWinner ? `${m.label} (deployed)` : m.label;
      const vram =
        m.sst.vramMiB !== null ? String(Math.round(m.sst.vramMiB)) : "N/A";
      return `| ${label} | ${m.family} | ${m.sst.qwk.toFixed(3)} | ${m.sst.acc.toFixed(1)}% | ${m.sst.rps.toFixed(1)} | ${m.semeval.qwk.toFixed(3)} | ${m.semeval.acc.toFixed(1)}% | ${m.semeval.rps.toFixed(1)} | ${vram} |`;
    })
    .join("\n");

  const projectBriefSection = Object.values(PROJECT_BRIEFS)
    .map((p) => {
      const repos = p.repos.map((r) => `[${r.name}](${r.url})`).join(", ");
      return [
        `### ${p.index}: ${p.title}`,
        `Context: ${p.context} | Repositories: ${repos}`,
        `- Problem: ${p.problem}`,
        `- What I built: ${p.built}`,
        `- Result: ${p.result}`,
      ].join("\n");
    })
    .join("\n\n");

  const repoLines = REPOSITORIES.map((r) => {
    const starText = r.stars !== undefined ? `, ${r.stars} stars` : "";
    return `- [${r.name}](${r.url}) (${r.language}${starText}): ${r.summary}`;
  }).join("\n");

  const honorLines = HONORS.map((h) => `- ${h}`).join("\n");
  const skillLines = SKILLS.map((s) => `- ${s.category}: ${s.items}`).join("\n");

  return [
    `# ${SITE.name}`,
    "",
    `> ${SITE.intro}`,
    "",
    `- Website: ${baseUrl}/`,
    `- CV (PDF): ${baseUrl}${SITE.cvPath}`,
    `- GitHub: ${SITE.github}`,
    `- LinkedIn: ${SITE.linkedin}`,
    `- Email: ${SITE.email}`,
    `- Location: ${SITE.location}`,
    `- Citizenship: ${SITE.citizenship}`,
    `- Languages spoken: ${LANGUAGES_NOTE}`,
    "",
    "## Experience",
    "",
    experienceSection,
    "",
    "## Projects & Research",
    "",
    projectBriefSection,
    "",
    "## Human input for AI agents",
    "",
    `Giovanni Scalabrin is the sole author. [Portfolio demo](${baseUrl}/#project-humanhands).`,
    "",
    ...HUMAN_INPUT_PACKAGES.map((pkg) => `- [${pkg.name}](${pkg.website}) ([source](${pkg.url})). ${pkg.summary}`),
    "",
    ...HUMAN_INPUT_INSTALL.map((command) => `- \`${command}\``),
    "",
    "The classifier is guessing at 0.50 and always right at 1.00. Lower is better.",
    "",
    `| Benchmark | ${HUMAN_INPUT_SERIES.join(" | ")} | Tools beaten |`,
    "| --- | ---: | ---: | ---: | ---: |",
    ...HUMAN_INPUT_BENCHMARK.map((row) => `| [${row.label} (${row.task})](${row.source}) | ${row.scores.map((score) => score.toFixed(2)).join(" | ")} | ${row.tools} |`),
    "",
    ...HUMAN_INPUT_RECORDINGS.map(({ label, people }) => `- ${label} recordings from ${people} people`),
    "",
    HUMAN_INPUT_FORM_RESULT,
    "",
    "## Research Paper Details",
    "",
    `### ${RESEARCH.title}`,
    `Authors: ${RESEARCH.authors}`,
    `Affiliation: ${RESEARCH.affiliation}`,
    `Status: ${RESEARCH.status}`,
    "",
    RESEARCH.abstract,
    "",
    researchMetrics,
    "",
    "### Signed Network Null-Model Reversal (K = 1,000 draws)",
    "",
    "| Network | Balanced % | z_hom(T0) | z_het(T0) | R_w | z_w |",
    "| --- | ---: | ---: | ---: | ---: | ---: |",
    networkRows,
    "",
    `## Open-Weight LLM Benchmark (${LLM_BENCHMARK.length} Models)`,
    "",
    "Evaluated on SST-5 (2,210 samples) and SemEval-2017 (12,379 samples) within a 24 GiB GPU budget (sorted by SST-5 QWK descending).",
    "",
    "| Model | Family | SST-5 QWK | SST-5 Acc | SST-5 req/s | SemEval QWK | SemEval Acc | SemEval req/s | VRAM (MiB) |",
    "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    llmRows,
    "",
    "## Featured Project",
    "",
    `### ${FEATURED_PROJECT.title}`,
    `Repository: ${FEATURED_PROJECT.repo}`,
    `Equation: \`${FEATURED_PROJECT.equation}\``,
    "",
    FEATURED_PROJECT.summary,
    "",
    `Result: ${FEATURED_PROJECT.result}`,
    "",
    "## Open Source Repositories",
    "",
    repoLines,
    "",
    "## Education",
    "",
    `${EDUCATION.school}, ${EDUCATION.degree} (${EDUCATION.period})`,
    `${EDUCATION.rank} | ${EDUCATION.gpa}`,
    `Coursework: ${EDUCATION.coursework}`,
    "",
    "## Honors",
    "",
    honorLines,
    "",
    "## Skills",
    "",
    skillLines,
    "",
  ].join("\n");
}

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
