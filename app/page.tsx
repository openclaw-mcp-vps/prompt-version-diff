import Link from "next/link";

const faqs = [
  {
    q: "What makes this different from keeping prompts in Git?",
    a: "Git tracks files, but it does not track prompt performance. Prompt Version Diff ties each prompt commit to test runs, latency, token usage, and output quality so teams can ship evidence-backed prompt updates."
  },
  {
    q: "Can I test prompts against real LLM providers?",
    a: "Yes. You can run A/B tests against OpenAI and Anthropic APIs when keys are configured, and the app gracefully falls back to a mock provider in local or preview environments."
  },
  {
    q: "How is access controlled after payment?",
    a: "After Stripe checkout completes, the webhook records the purchaser email. The user unlocks the tool once with that email, and a secure cookie grants ongoing access."
  },
  {
    q: "Who is this for?",
    a: "AI engineers and prompt engineers who iterate quickly and need to know exactly which prompt revision improved outcomes."
  }
];

export default function LandingPage() {
  const buyHref = process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-4 py-14 sm:px-6 sm:py-20">
      <section className="relative overflow-hidden rounded-2xl border border-[#30363d] bg-gradient-to-br from-[#111d2f] via-[#0d1117] to-[#0d1117] p-8 sm:p-12">
        <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#2f81f7]/20 blur-3xl" />
        <div className="relative z-10 max-w-3xl">
          <p className="mb-4 inline-flex rounded-full border border-[#2f81f7]/50 bg-[#1f6feb]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#58a6ff]">
            Version Control for Prompts
          </p>
          <h1 className="text-4xl font-bold leading-tight text-[#f0f6fc] sm:text-6xl">
            Ship better prompts with diffs, benchmarks, and proof.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-[#c9d1d9]">
            Prompt Version Diff gives AI teams Git-like history for prompts, visual change review,
            and built-in A/B tests. Stop losing improvements in chat threads and spreadsheets.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href={buyHref}
              className="glow rounded-lg bg-[#2f81f7] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1f6feb]"
            >
              Buy Access - $25/mo
            </a>
            <Link
              href="/dashboard"
              className="rounded-lg border border-[#30363d] px-6 py-3 text-sm font-semibold text-[#f0f6fc] transition hover:border-[#58a6ff] hover:text-[#58a6ff]"
            >
              Explore Dashboard
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <article className="card p-6">
          <h2 className="text-xl font-semibold">The problem</h2>
          <p className="mt-3 text-sm leading-6 text-[#c9d1d9]">
            Prompt improvements are constantly overwritten. Teams cannot answer which exact wording
            increased quality, reduced hallucinations, or lowered token cost.
          </p>
        </article>
        <article className="card p-6">
          <h2 className="text-xl font-semibold">The solution</h2>
          <p className="mt-3 text-sm leading-6 text-[#c9d1d9]">
            Commit every prompt revision with intent, compare line-level changes, and run controlled
            A/B tests against the same input to see the real winner.
          </p>
        </article>
        <article className="card p-6">
          <h2 className="text-xl font-semibold">Why teams pay</h2>
          <p className="mt-3 text-sm leading-6 text-[#c9d1d9]">
            Faster iteration loops, fewer regressions, and clear evidence during model evaluations.
            One good prompt win can save hours and production tokens every week.
          </p>
        </article>
      </section>

      <section className="card p-8 sm:p-10">
        <h2 className="text-3xl font-bold">What you get</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="metric">
            <h3 className="font-semibold">Git-like Prompt Commits</h3>
            <p className="mt-2 text-sm text-[#c9d1d9]">
              Save each revision with commit messages, author, model, and temperature for complete
              traceability.
            </p>
          </div>
          <div className="metric">
            <h3 className="font-semibold">Visual Diff Review</h3>
            <p className="mt-2 text-sm text-[#c9d1d9]">
              Side-by-side diff shows exactly what changed, with similarity metrics to review risk
              before shipping.
            </p>
          </div>
          <div className="metric">
            <h3 className="font-semibold">A/B Test Harness</h3>
            <p className="mt-2 text-sm text-[#c9d1d9]">
              Run old vs new prompts on the same input, capture outputs, latency, and scoring to
              pick winners with data.
            </p>
          </div>
          <div className="metric">
            <h3 className="font-semibold">Performance Dashboard</h3>
            <p className="mt-2 text-sm text-[#c9d1d9]">
              Track score trends, latency movement, and version win rate over time at project level.
            </p>
          </div>
        </div>
      </section>

      <section className="card p-8 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">Simple pricing</h2>
            <p className="mt-2 text-[#c9d1d9]">Built for independent AI engineers and small teams.</p>
          </div>
          <div className="rounded-xl border border-[#58a6ff]/40 bg-[#1f6feb]/10 px-5 py-3 text-sm text-[#58a6ff]">
            Niche: AI Tools
          </div>
        </div>

        <div className="mt-8 max-w-xl rounded-2xl border border-[#30363d] bg-[#111827]/50 p-8">
          <p className="text-sm uppercase tracking-[0.2em] text-[#8b949e]">Pro Plan</p>
          <p className="mt-3 text-5xl font-bold text-[#f0f6fc]">
            $25<span className="text-xl font-medium text-[#8b949e]">/month</span>
          </p>
          <ul className="mt-6 space-y-3 text-sm text-[#c9d1d9]">
            <li>Unlimited projects and prompt versions</li>
            <li>Unlimited visual diffs</li>
            <li>A/B prompt testing with result history</li>
            <li>Webhook-based purchase verification</li>
          </ul>
          <a
            href={buyHref}
            className="mt-7 inline-flex rounded-lg bg-[#2f81f7] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1f6feb]"
          >
            Buy with Stripe
          </a>
        </div>
      </section>

      <section className="card p-8 sm:p-10">
        <h2 className="text-3xl font-bold">FAQ</h2>
        <div className="mt-6 space-y-5">
          {faqs.map((item) => (
            <article key={item.q} className="border-b border-[#30363d] pb-5 last:border-none last:pb-0">
              <h3 className="text-base font-semibold text-[#f0f6fc]">{item.q}</h3>
              <p className="mt-2 text-sm leading-6 text-[#c9d1d9]">{item.a}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
