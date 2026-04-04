"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  MapPin,
  Repeat,
  Share2,
  Sparkles,
  Users,
} from "lucide-react";

type Cadence = "weekly" | "biweekly" | "monthly";

type BuildForm = {
  keeper_name: string;
  keeper_phone: string;
  city: string;
  neighborhood: string;
  routine: string;
  cadence: Cadence;
  preferred_day: string;
  time_window: string;
  location: string;
  group_size: 1 | 2 | 3;
  invite_audience: string;
  vibe: string;
};

type BuildResponse = {
  lodge: { id: string; name: string };
  blueprint: {
    id: string;
    framing_copy: string;
    session_scaffolding: string[];
  };
  suggestion: {
    ritual_name: string;
    framing_copy: string;
    reasoning: string[];
    session_scaffolding: string[];
    guardrails: string[];
    share_blurb: string;
    success_signals: string[];
  };
};

const initialValues: BuildForm = {
  keeper_name: "",
  keeper_phone: "",
  city: "",
  neighborhood: "",
  routine: "",
  cadence: "weekly",
  preferred_day: "Tuesday",
  time_window: "6:30 PM",
  location: "",
  group_size: 2,
  invite_audience: "coworkers, neighbors, or someone from the gym",
  vibe: "casual, low-pressure, consistent",
};

const blueprintFeatures = [
  {
    title: "Ritual Blueprint generator",
    description:
      "Takes city, routine, cadence, and group size, then converts a solo activity into a repeatable shared ritual.",
  },
  {
    title: "Matched to your real routine",
    description:
      "Suggests a specific time and place that fits what you already do instead of inventing a brand new commitment.",
  },
  {
    title: "Small by design",
    description:
      "Keeps the starting group at 1-3 people so it feels personal, not like a public event.",
  },
  {
    title: "First 3 sessions scaffolded",
    description:
      "Gives each early session structure so meeting with someone you barely know feels natural instead of forced.",
  },
  {
    title: "Low-stakes invite framing",
    description:
      "Generates copy like 'Come walk with me Tuesday morning' instead of language that feels like friend-dating.",
  },
  {
    title: "Persistence engine",
    description:
      "Handles recurrence, reminders, RSVPs, and cadence so the ritual survives past week three.",
  },
];

export default function BuildModeClient() {
  const [values, setValues] = useState<BuildForm>(initialValues);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BuildResponse | null>(null);

  function updateField<K extends keyof BuildForm>(key: K, value: BuildForm[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  const canSubmit =
    values.keeper_name.trim() &&
    values.keeper_phone.trim() &&
    values.city.trim() &&
    values.routine.trim() &&
    values.location.trim();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/build/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Failed to generate blueprint");
      }

      const data = (await res.json()) as BuildResponse;
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to generate build mode ritual",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto w-full">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Lodge
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-sm px-4 py-2 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-hover)] transition-colors"
          >
            Back home
          </Link>
          <Link
            href="/create"
            className="text-sm px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-light)] text-white font-medium transition-colors"
          >
            Keep Mode
          </Link>
        </div>
      </nav>

      <section className="px-6 pt-12 pb-10 max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-8 items-start">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--success)]/10 text-[var(--success)] text-xs font-medium mb-6 border border-[var(--success)]/20">
              <Repeat size={12} />
              Build mode
            </div>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight tracking-tight mb-5">
              Turn solo routines into
              <span className="text-[var(--success)]"> shared rituals.</span>
            </h1>
            <p className="text-lg text-[var(--muted)] max-w-2xl leading-relaxed mb-8">
              Build mode is a ritual builder for relocators. Tell Lodge what you
              already do alone, and it will generate a specific, low-pressure,
              repeatable ritual you can share with people you already half-know.
            </p>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <MapPin size={18} className="text-[var(--success)] mb-3" />
                <h2 className="font-semibold mb-1">Specific</h2>
                <p className="text-sm text-[var(--muted)]">
                  Anchor it to a real place, day, and time.
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <Users size={18} className="text-[var(--success)] mb-3" />
                <h2 className="font-semibold mb-1">Small</h2>
                <p className="text-sm text-[var(--muted)]">
                  Start with 1-3 people, not a room full of strangers.
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <Share2 size={18} className="text-[var(--success)] mb-3" />
                <h2 className="font-semibold mb-1">Shareable</h2>
                <p className="text-sm text-[var(--muted)]">
                  Generate invite copy that feels easy to send.
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4"
          >
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)] mb-2">
                Interactive flow
              </p>
              <h2 className="text-2xl font-bold mb-2">
                Generate a ritual blueprint
              </h2>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                This saves a `build` lodge in Supabase and uses your existing API
                stack to generate the blueprint.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-[var(--danger)]/10 border border-[var(--danger)]/30 text-[var(--danger)] text-sm">
                {error}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block text-sm">
                <span className="block font-medium mb-1.5">Your name</span>
                <input
                  value={values.keeper_name}
                  onChange={(e) => updateField("keeper_name", e.target.value)}
                  placeholder="Jake"
                  className="w-full"
                />
              </label>
              <label className="block text-sm">
                <span className="block font-medium mb-1.5">Phone number</span>
                <input
                  value={values.keeper_phone}
                  onChange={(e) => updateField("keeper_phone", e.target.value)}
                  placeholder="+1 (555) 123-4567"
                  className="w-full"
                />
              </label>
              <label className="block text-sm">
                <span className="block font-medium mb-1.5">City</span>
                <input
                  value={values.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  placeholder="Denver"
                  className="w-full"
                />
              </label>
              <label className="block text-sm">
                <span className="block font-medium mb-1.5">Neighborhood</span>
                <input
                  value={values.neighborhood}
                  onChange={(e) => updateField("neighborhood", e.target.value)}
                  placeholder="RiNo"
                  className="w-full"
                />
              </label>
              <label className="block text-sm sm:col-span-2">
                <span className="block font-medium mb-1.5">
                  What do you already do alone?
                </span>
                <input
                  value={values.routine}
                  onChange={(e) => updateField("routine", e.target.value)}
                  placeholder="Go to the gym after work"
                  className="w-full"
                />
              </label>
              <label className="block text-sm">
                <span className="block font-medium mb-1.5">Cadence</span>
                <select
                  value={values.cadence}
                  onChange={(e) =>
                    updateField("cadence", e.target.value as Cadence)
                  }
                  className="w-full"
                >
                  <option value="weekly">Weekly</option>
                  <option value="biweekly">Every two weeks</option>
                  <option value="monthly">Monthly</option>
                </select>
              </label>
              <label className="block text-sm">
                <span className="block font-medium mb-1.5">Preferred day</span>
                <input
                  value={values.preferred_day}
                  onChange={(e) => updateField("preferred_day", e.target.value)}
                  placeholder="Tuesday"
                  className="w-full"
                />
              </label>
              <label className="block text-sm">
                <span className="block font-medium mb-1.5">Time window</span>
                <input
                  value={values.time_window}
                  onChange={(e) => updateField("time_window", e.target.value)}
                  placeholder="6:30 PM"
                  className="w-full"
                />
              </label>
              <label className="block text-sm">
                <span className="block font-medium mb-1.5">Anchor location</span>
                <input
                  value={values.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  placeholder="Altitude Fitness"
                  className="w-full"
                />
              </label>
              <label className="block text-sm">
                <span className="block font-medium mb-1.5">Group size</span>
                <select
                  value={values.group_size}
                  onChange={(e) =>
                    updateField("group_size", Number(e.target.value) as 1 | 2 | 3)
                  }
                  className="w-full"
                >
                  <option value={1}>2 people total</option>
                  <option value={2}>3 people total</option>
                  <option value={3}>3 people max</option>
                </select>
              </label>
              <label className="block text-sm">
                <span className="block font-medium mb-1.5">Invite audience</span>
                <input
                  value={values.invite_audience}
                  onChange={(e) =>
                    updateField("invite_audience", e.target.value)
                  }
                  placeholder="Coworkers, neighbors, gym acquaintances"
                  className="w-full"
                />
              </label>
              <label className="block text-sm sm:col-span-2">
                <span className="block font-medium mb-1.5">Desired vibe</span>
                <input
                  value={values.vibe}
                  onChange={(e) => updateField("vibe", e.target.value)}
                  placeholder="Casual, low-pressure, consistent"
                  className="w-full"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={!canSubmit || loading}
              className="w-full px-6 py-3 rounded-lg bg-[var(--success)] hover:opacity-90 text-[var(--background)] font-semibold flex items-center justify-center gap-2 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Generating blueprint...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Generate Build Mode blueprint
                </>
              )}
            </button>
          </form>
        </div>
      </section>

      <section className="px-6 py-14 max-w-6xl mx-auto">
        <div className="flex items-end justify-between gap-4 mb-10 flex-wrap">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)] mb-2">
              Feature list
            </p>
            <h2 className="text-2xl md:text-3xl font-bold">
              What Build mode needs to do
            </h2>
          </div>
          <p className="text-sm text-[var(--muted)] max-w-xl">
            These features come directly from the Build-mode product definition:
            repeated mundane proximity, low-friction invites, and AI scaffolding
            that makes rituals easy to repeat.
          </p>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {blueprintFeatures.map((feature) => (
            <article
              key={feature.title}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <div className="w-10 h-10 rounded-lg bg-[var(--success)]/10 flex items-center justify-center mb-4">
                <Sparkles size={18} className="text-[var(--success)]" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {result && (
        <section className="px-6 pb-20 max-w-6xl mx-auto">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
            <div className="p-6 border-b border-[var(--border)]">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)] mb-2">
                    Generated blueprint
                  </p>
                  <h2 className="text-2xl font-bold mb-2">
                    {result.suggestion.ritual_name}
                  </h2>
                  <p className="text-sm text-[var(--muted)] leading-relaxed max-w-2xl">
                    {result.suggestion.share_blurb}
                  </p>
                </div>
                <Link
                  href={`/dashboard/${result.lodge.id}`}
                  className="px-5 py-3 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-light)] text-white font-medium flex items-center gap-2 transition-colors"
                >
                  Open dashboard <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-0">
              <div className="p-6 border-b lg:border-b-0 lg:border-r border-[var(--border)]">
                <h3 className="font-semibold mb-3">Low-stakes invite copy</h3>
                <div className="rounded-xl bg-[var(--background)]/40 border border-[var(--border)] p-4 text-sm leading-relaxed">
                  {result.suggestion.framing_copy}
                </div>

                <h3 className="font-semibold mt-6 mb-3">Visible reasoning</h3>
                <div className="space-y-3">
                  {result.suggestion.reasoning.map((item) => (
                    <div key={item} className="flex gap-3">
                      <CheckCircle2
                        size={16}
                        className="text-[var(--success)] mt-0.5 shrink-0"
                      />
                      <p className="text-sm text-[var(--muted)] leading-relaxed">
                        {item}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6">
                <h3 className="font-semibold mb-3">First 3 sessions</h3>
                <div className="space-y-3">
                  {result.suggestion.session_scaffolding.map((item, index) => (
                    <div
                      key={item}
                      className="rounded-xl border border-[var(--border)] p-4"
                    >
                      <div className="text-xs uppercase tracking-[0.18em] text-[var(--muted)] mb-2">
                        Session {index + 1}
                      </div>
                      <p className="text-sm text-[var(--muted)] leading-relaxed">
                        {item}
                      </p>
                    </div>
                  ))}
                </div>

                <h3 className="font-semibold mt-6 mb-3">Guardrails</h3>
                <div className="space-y-2">
                  {result.suggestion.guardrails.map((item) => (
                    <p key={item} className="text-sm text-[var(--muted)]">
                      • {item}
                    </p>
                  ))}
                </div>

                <h3 className="font-semibold mt-6 mb-3">Success signals</h3>
                <div className="space-y-2">
                  {result.suggestion.success_signals.map((item) => (
                    <p key={item} className="text-sm text-[var(--muted)]">
                      • {item}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
