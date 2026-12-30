import { ArrowUpRight, Keyboard, Mouse } from "lucide-react";
import { HumanInputBenchmark } from "@/components/HumanInputBenchmark";
import { InputMovementLab } from "@/components/InputMovementLab";
import { ProjectBrief } from "@/components/ProjectBrief";
import { HUMAN_INPUT_FORM_RESULT, HUMAN_INPUT_PACKAGES, HUMAN_INPUT_RECORDINGS } from "@/data/humanInput";
import { PROJECT_BRIEFS } from "@/data/profile";

export function HumanInputLab() {
  const brief = PROJECT_BRIEFS.humanInput;

  return (
    <article id={brief.id} aria-label={brief.title} className="card scroll-mt-20">
      <ProjectBrief brief={brief} />

      <section aria-labelledby="input-movement-heading" className="px-5 py-6 sm:px-7 sm:py-8">
        <h4 id="input-movement-heading" className="font-serif text-3xl text-[var(--fg)] sm:text-4xl">Anatomy of a mouse move</h4>
        <div className="mt-3">
          <InputMovementLab />
        </div>
      </section>

      <HumanInputBenchmark />

      <p className="border-t border-[var(--border)] px-5 py-4 text-sm leading-relaxed text-[var(--fg-secondary)] sm:px-7">
        {HUMAN_INPUT_FORM_RESULT}
      </p>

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
    </article>
  );
}
