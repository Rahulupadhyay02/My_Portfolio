/**
 * Illustrated previews for each project. Every label and number comes from
 * the project's repository or the résumé: these are diagrams of how each
 * system works, not mock screenshots. Greys, with the accent only where the
 * project's decisive number or step is.
 */

import type { ReactNode } from "react";

function Frame({ children, label, className = "" }: { children: ReactNode; label: string; className?: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className={`@container relative overflow-hidden rounded-[2px] bg-slate ring-1 ring-inset ring-rule ${className}`}
    >
      {children}
    </div>
  );
}

const cap = "font-mono text-[11px] text-ash-dim";

/* ───────── HireSense: how a match is decided ───────── */
export function HireSenseCover() {
  const weights = [
    { label: "skills", w: 45 },
    { label: "experience", w: 20 },
    { label: "projects", w: 20 },
    { label: "requirements", w: 15 },
  ];
  const stages = ["résumé.pdf", "profile.json", "match + gap analysis", "recruiter decides"];
  const signals = ["speaking pace", "filler-word rate", "pauses", "STAR structure"];

  return (
    <Frame label="HireSense decision flow: résumé to structured profile to weighted match, with a recruiter-editable formula of skills 45, experience 20, projects 20, requirements 15, interview signals, and a recruiter making the final decision.">
      <div className="grid gap-px bg-rule @2xl:grid-cols-[1fr_1.5fr_1fr]">
        <div className="bg-slate p-5">
          <p className={cap}>{"// pipeline"}</p>
          <ol className="mt-5 space-y-3 font-mono text-[12.5px]">
            {stages.map((s, i) => (
              <li key={s} className={`flex items-center gap-3 ${i === stages.length - 1 ? "text-paper" : "text-ash"}`}>
                <span aria-hidden="true" className={i === stages.length - 1 ? "text-sodium" : "text-ash-dim"}>
                  {i === stages.length - 1 ? "■" : "│"}
                </span>
                {s}
              </li>
            ))}
          </ol>
        </div>
        <div className="flex flex-col justify-between gap-6 bg-slate p-5">
          <p className={cap}>{"// match formula, editable per job"}</p>
          <div>
            <div className="flex h-28 items-end gap-2">
              {weights.map((x, i) => (
                <div key={x.label} className="flex h-full flex-1 flex-col justify-end">
                  <span className={`font-mono text-lg leading-none ${i === 0 ? "text-sodium" : "text-paper"}`}>{x.w}</span>
                  <span
                    className="mt-2 block"
                    style={{
                      height: `${(x.w / 45) * 100}%`,
                      background: i === 0 ? "var(--color-sodium)" : `color-mix(in oklab, var(--color-paper) ${46 - i * 11}%, var(--color-slate-2))`,
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              {weights.map((x) => (
                <span key={x.label} className="flex-1 truncate font-mono text-[10.5px] text-ash">
                  {x.label}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="bg-slate p-5">
          <p className={cap}>{"// interview signals"}</p>
          <ul className="mt-5 space-y-2 font-mono text-[12.5px]">
            {signals.map((s) => (
              <li key={s} className="flex gap-3 text-paper">
                <span aria-hidden="true" className="text-ash-dim">+</span>
                {s}
              </li>
            ))}
            <li className="flex gap-3 text-ash-dim line-through">
              <span aria-hidden="true">−</span>
              facial-emotion analysis
            </li>
          </ul>
        </div>
      </div>
    </Frame>
  );
}

/* ───────── FoodGuard: genuine vs inpainted ───────── */
function PatchGrid({ hot }: { hot: boolean }) {
  const cols = 12;
  const rows = 9;
  return (
    <div className="grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {Array.from({ length: cols * rows }, (_, k) => {
        const i = k % cols;
        const j = Math.floor(k / cols);
        const base = (Math.sin(i * 1.7 + j * 2.3) * 0.5 + 0.5) * 0.2;
        const dx = (i - 7.5) / 2.4;
        const dy = (j - 3.6) / 2;
        const v = hot ? Math.min(1, base + Math.exp(-(dx * dx + dy * dy))) : base;
        const bg = `var(--heat-${v > 0.8 ? 4 : v > 0.56 ? 3 : v > 0.32 ? 2 : v > 0.13 ? 1 : 0})`;
        return <span key={k} className="aspect-square" style={{ background: bg }} />;
      })}
    </div>
  );
}

export function FoodGuardCover() {
  return (
    <Frame label="FoodGuard: a genuine image next to an SDXL-inpainted one, where the detector highlights the edited region.">
      <div className="flex h-full flex-col justify-between gap-5 p-5">
        <div className="mx-auto grid w-full max-w-[34rem] grid-cols-2 gap-4 @xl:gap-6">
          <figure>
            <PatchGrid hot={false} />
            <figcaption className={`${cap} mt-2`}>genuine</figcaption>
          </figure>
          <figure>
            <PatchGrid hot />
            <figcaption className={`${cap} mt-2`}>SDXL-inpainted · edit flagged</figcaption>
          </figure>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-rule pt-3 font-mono text-[12px]">
          <span className="text-paper">EfficientNet-B3 · 4 classes</span>
          <span className="text-ash-dim">191K+ real images</span>
        </div>
      </div>
    </Frame>
  );
}

/* ───────── Claims: dual-branch risk engine ───────── */
export function ClaimsCover() {
  const box = "bg-slate-2 ring-1 ring-inset ring-rule-strong";
  const v = <span aria-hidden="true" className="mx-auto block h-3.5 w-px bg-rule-strong" />;
  return (
    <Frame label="Dual-branch risk engine: customer history anomaly score weighted 45%, LLM reading of the claim weighted 55%, combined into a risk level that maps to normal processing, review or investigation.">
      <div className="flex h-full flex-col justify-center p-5 font-mono text-[12px]">
        <div className={`${box} mx-auto px-4 py-1.5 text-paper`}>new claim</div>
        {v}
        <div className="grid grid-cols-2 gap-3">
          <div className={`${box} p-3`}>
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-paper">history</p>
              <p className="text-sodium">45%</p>
            </div>
            <p className="mt-2 font-sans text-[12.5px] leading-snug text-ash">Frequency, amounts, timing, treatment patterns</p>
          </div>
          <div className={`${box} p-3`}>
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-paper">llm</p>
              <p className="text-sodium">55%</p>
            </div>
            <p className="mt-2 font-sans text-[12.5px] leading-snug text-ash">Reads the description, returns JSON evidence</p>
          </div>
        </div>
        {v}
        <div className="mx-auto bg-sodium px-4 py-1.5 font-medium text-ink">risk score</div>
        {v}
        <div className="grid grid-cols-3 text-center">
          {[
            ["low", "process"],
            ["medium", "review"],
            ["high", "investigate"],
          ].map(([a, b]) => (
            <div key={a}>
              <p className="text-paper">{a}</p>
              <p className="text-ash-dim">{b}</p>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}

/* ───────── EduRAG: the configurations you can compare ───────── */
export function EduRagCover() {
  const steps = ["PDF", "chunk", "embed", "retrieve", "answer"];
  const config: [string, string[]][] = [
    ["chunk size", ["300", "800", "1,500"]],
    ["embeddings", ["Gemini", "MiniLM (local)"]],
    ["llm", ["Llama 3.1 8B", "GPT-2 (local)"]],
  ];
  return (
    <Frame label="EduRAG: PDF, chunk, embed, retrieve, answer, with switchable chunk sizes, embedding models and LLMs.">
      <div className="flex h-full flex-col justify-between gap-6 p-5">
        <ol className="flex items-center font-mono text-[12px]">
          {steps.map((s, i) => (
            <li key={s} className="flex flex-1 items-center last:flex-none">
              <span className={i === steps.length - 1 ? "text-sodium" : "text-paper"}>{s}</span>
              {i < steps.length - 1 && <span aria-hidden="true" className="mx-2 h-px flex-1 bg-rule-strong" />}
            </li>
          ))}
        </ol>
        <dl className="space-y-3">
          {config.map(([k, opts]) => (
            <div key={k}>
              <dt className={cap}>{k}</dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5 font-mono text-[12px]">
                {opts.map((o, i) => (
                  <span key={o} className={`px-2 py-0.5 ring-1 ring-inset ${i === 0 ? "text-paper ring-ash" : "text-ash ring-rule-strong"}`}>
                    {o}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Frame>
  );
}

/* ───────── Style writer: a tone specimen ───────── */
export function StyleWriterCover() {
  const tones = ["formal", "casual", "professional", "friendly", "funny", "annoying", "poetic"];
  return (
    <Frame label="Multi-Style AI Writer: the seven supported tones, and a LoRA fine-tune of distilgpt2.">
      <div className="flex h-full flex-col justify-between gap-6 p-5">
        <ul className="flex flex-wrap gap-x-4 gap-y-0 text-[clamp(1.5rem,1.2rem+1vw,2rem)] font-medium leading-tight tracking-[-0.03em] text-paper">
          {tones.map((t, i) => (
            <li key={t} className={i % 3 === 1 ? "text-ash-dim" : ""}>
              {t}
            </li>
          ))}
        </ul>
        <p className="font-mono text-[12px] leading-5 text-ash">
          distilgpt2 + LoRA <span className="text-sodium">α=32</span>, dropout 0.05
          <br />5 epochs, lr 2e-4
        </p>
      </div>
    </Frame>
  );
}

/* ───────── IT monitoring: what it watches ───────── */
export function MonitoringCover() {
  const metrics = ["CPU", "Memory", "Disk SMART", "Network", "Processes", "Open ports", "Patches", "Firewall", "USB", "RDP", "Event log", "Updates"];
  return (
    <Frame label="IT monitoring: some of the 21 metrics tracked by the dashboard and Windows agent.">
      <div className="flex h-full flex-col justify-between gap-5 p-5">
        <div className="grid grid-cols-3 gap-px bg-rule ring-1 ring-rule">
          {metrics.map((m, i) => (
            <div key={m} className="flex items-center gap-2 bg-slate-2 px-2.5 py-2 font-mono text-[11.5px] text-paper">
              <span aria-hidden="true" className={`size-1.5 shrink-0 ${i === 3 ? "bg-sodium" : "bg-ash-dim"}`} />
              <span className="truncate">{m}</span>
            </div>
          ))}
        </div>
        <p className={cap}>Python collector · C# WMI agent · Firebase · React</p>
      </div>
    </Frame>
  );
}

export const covers: Record<string, () => ReactNode> = {
  hiresense: HireSenseCover,
  foodguard: FoodGuardCover,
  claims: ClaimsCover,
  edurag: EduRagCover,
  stylewriter: StyleWriterCover,
  itmon: MonitoringCover,
};
