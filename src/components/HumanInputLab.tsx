import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Bot, Globe, Hand, Keyboard, Mouse } from "lucide-react";
import { HumanInputBenchmark } from "@/components/HumanInputBenchmark";
import { PostcardReplay } from "@/components/PostcardReplay";
import { ProjectBrief } from "@/components/ProjectBrief";
import {
  HUMAN_INPUT_FORM_RESULT,
  HUMAN_INPUT_INSTALL,
  HUMAN_INPUT_PACKAGES,
  HUMAN_INPUT_RECORDINGS,
} from "@/data/humanInput";
import { PROJECT_BRIEFS } from "@/data/profile";

const workflow = [
  { label: "AI agent", detail: "Claude Code / Cursor", icon: Bot, position: "col-start-1 row-start-1" },
  { label: "humanhands", detail: "MCP server", icon: Hand, position: "col-start-2 row-start-1" },
  { label: "Input engines", detail: "humanpath + humankeys", icon: Mouse, position: "col-start-2 row-start-2" },
  { label: "Chrome", detail: "Mouse and keyboard", icon: Globe, position: "col-start-1 row-start-2" },
];

export function HumanInputLab() {
  const brief = PROJECT_BRIEFS.humanInput;

  return (
    <article id={brief.id} aria-label={brief.title} className="card scroll-mt-20">
      <ProjectBrief brief={brief} />

      <div className="grid gap-6 px-5 py-6 sm:px-7 sm:py-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <figure className="min-w-0">
          <h4 className="font-serif text-3xl text-[var(--fg)]">An agent writes a postcard</h4>
          <PostcardReplay />
          <figcaption className="mt-2 text-xs leading-relaxed text-[var(--fg-muted)]">
            In this silent recording, the agent types a note, drags a stamp, selects a delivery day, and sends the postcard.
            {" "}<a href={HUMAN_INPUT_PACKAGES[0].website} className="text-[var(--accent)] underline underline-offset-4">Explore the full demo</a>.
          </figcaption>
        </figure>

        <div className="min-w-0">
          <h4 className="font-serif text-3xl text-[var(--fg)]">From agent to browser</h4>
          <ol aria-label="Input pipeline" className="mt-3 grid grid-cols-2 gap-x-3 gap-y-4">
            {workflow.map(({ label, detail, icon: Icon, position }, i) => (
              <li key={label} className={`relative min-w-0 border border-[var(--border)] bg-[var(--panel)] px-3 py-2.5 ${position}`}>
                <Icon size={16} aria-hidden="true" className="mb-1.5 text-[var(--accent)]" />
                <p className="break-words font-mono text-xs font-medium text-[var(--fg)]">{label}</p>
                <p className="mt-0.5 text-xs text-[var(--fg-muted)]">{detail}</p>
                {i === 0 && <ArrowRight size={12} aria-hidden="true" className="absolute top-1/2 -right-3.5 z-10 -translate-y-1/2 bg-[var(--panel)] text-[var(--accent)]" />}
                {i === 1 && <ArrowDown size={14} aria-hidden="true" className="absolute -bottom-4 left-1/2 z-10 -translate-x-1/2 text-[var(--accent)]" />}
                {i === 2 && <ArrowLeft size={12} aria-hidden="true" className="absolute top-1/2 -left-3.5 z-10 -translate-y-1/2 bg-[var(--panel)] text-[var(--accent)]" />}
              </li>
            ))}
          </ol>
          <div className="mt-4 flex flex-wrap gap-2">
            {HUMAN_INPUT_INSTALL.map((command) => (
              <code key={command} className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-xs text-[var(--fg)]">
                {command}
              </code>
            ))}
          </div>
          <p className="mt-4 border-l-2 border-[var(--accent)] pl-3 text-sm leading-relaxed text-[var(--fg-secondary)]">
            {HUMAN_INPUT_FORM_RESULT}
          </p>
        </div>
      </div>

      <div className="grid border-t border-[var(--border)] md:grid-cols-2 md:divide-x md:divide-[var(--border)]">
        {HUMAN_INPUT_PACKAGES.slice(1).map((pkg, i) => {
          const Icon = i === 0 ? Mouse : Keyboard;
          return (
            <div id={`project-${pkg.name}`} key={pkg.name} className="scroll-mt-20 border-b border-[var(--border)] px-5 py-4 last:border-b-0 sm:px-7 md:border-b-0">
              <a href={pkg.website} className="inline-flex items-center gap-2 font-mono text-sm text-[var(--accent)] hover:underline">
                <Icon size={15} aria-hidden="true" /> {pkg.name} <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--fg-secondary)]">{pkg.summary}</p>
            </div>
          );
        })}
      </div>
      <dl aria-label="People in the source recordings" className="grid grid-cols-2 gap-px border-t border-[var(--border)] bg-[var(--border)] sm:grid-cols-4">
        {HUMAN_INPUT_RECORDINGS.map(({ label, people }) => (
          <div key={label} className="flex flex-col-reverse bg-[var(--panel)] px-5 py-3 sm:px-7">
            <dt className="mt-1 text-xs text-[var(--fg-muted)]">{label}</dt>
            <dd className="font-mono text-sm tabular-nums text-[var(--fg)]">{people} people</dd>
          </div>
        ))}
      </dl>

      <HumanInputBenchmark />
    </article>
  );
}
