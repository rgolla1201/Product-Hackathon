import { NextRequest, NextResponse } from "next/server";
import { openai } from "@/lib/openai";
import { supabase } from "@/lib/supabase";

type BuildPayload = {
  keeper_name: string;
  keeper_phone: string;
  city: string;
  neighborhood?: string;
  routine: string;
  cadence: "weekly" | "biweekly" | "monthly";
  preferred_day: string;
  time_window: string;
  location: string;
  group_size: number;
  invite_audience: string;
  vibe: string;
};

export async function POST(req: NextRequest) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "Missing OPENAI_API_KEY in .env.local" },
        { status: 500 },
      );
    }

    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      return NextResponse.json(
        {
          error:
            "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local",
        },
        { status: 500 },
      );
    }

    const body = (await req.json()) as Partial<BuildPayload>;

    const requiredFields: (keyof BuildPayload)[] = [
      "keeper_name",
      "keeper_phone",
      "city",
      "routine",
      "cadence",
      "preferred_day",
      "time_window",
      "location",
      "group_size",
      "invite_audience",
      "vibe",
    ];

    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `${field} is required` },
          { status: 400 },
        );
      }
    }

    const payload = body as BuildPayload;
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const lodgeName = `${payload.city} ${payload.preferred_day} Ritual`;

    const systemPrompt = `You are Lodge's Build Mode AI. Your job is to convert a solo routine into a repeatable shared ritual for an adult who recently moved to a new city.

PRODUCT RULES:
- This is not Meetup, not Bumble BFF, and not therapy.
- No matching, no swiping, no public-event framing.
- Keep it intimate: 1-3 people.
- Friendship should feel like a byproduct of repeated mundane proximity.
- The output must feel operational and specific, not inspirational.

USER CONTEXT:
- Keeper: ${payload.keeper_name}
- City: ${payload.city}
- Neighborhood: ${payload.neighborhood || "not specified"}
- Existing solo routine: ${payload.routine}
- Cadence: ${payload.cadence}
- Preferred day: ${payload.preferred_day}
- Time window: ${payload.time_window}
- Anchor location: ${payload.location}
- Ideal group size: ${payload.group_size}
- Invite audience: ${payload.invite_audience}
- Desired vibe: ${payload.vibe}

Return valid JSON only:
{
  "ritual_name": "Short memorable ritual name",
  "framing_copy": "Low-stakes invite copy the keeper can send to someone they half-know",
  "reasoning": [
    "Reason 1",
    "Reason 2",
    "Reason 3"
  ],
  "session_scaffolding": [
    "Session 1 guidance",
    "Session 2 guidance",
    "Session 3 guidance"
  ],
  "guardrails": [
    "Guardrail 1",
    "Guardrail 2",
    "Guardrail 3"
  ],
  "share_blurb": "A concise one-paragraph summary of the ritual",
  "success_signals": [
    "Signal 1",
    "Signal 2",
    "Signal 3"
  ]
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content:
            "Generate a Build Mode ritual blueprint that is specific, practical, and easy to repeat.",
        },
      ],
      temperature: 0.8,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json(
        { error: "No response from AI" },
        { status: 500 },
      );
    }

    const suggestion = JSON.parse(content) as {
      ritual_name: string;
      framing_copy: string;
      reasoning: string[];
      session_scaffolding: string[];
      guardrails: string[];
      share_blurb: string;
      success_signals: string[];
    };

    const preferences = [
      payload.routine,
      `${payload.city}${payload.neighborhood ? ` / ${payload.neighborhood}` : ""}`,
      payload.vibe,
    ];

    const { data: lodge, error: lodgeError } = await supabase
      .from("lodges")
      .insert({
        name: suggestion.ritual_name || lodgeName,
        type: "build",
        cadence: payload.cadence,
        preferences,
        keeper_name: payload.keeper_name,
        keeper_phone: payload.keeper_phone,
        keeper_timezone: timezone,
      })
      .select()
      .single();

    if (lodgeError || !lodge) {
      return NextResponse.json(
        {
          error:
            lodgeError?.message ||
            "Failed to create build lodge in Supabase",
        },
        { status: 500 },
      );
    }

    const dayTime = `${payload.preferred_day} at ${payload.time_window} @ ${payload.location}`;

    const { data: blueprint, error: blueprintError } = await supabase
      .from("ritual_blueprints")
      .insert({
        lodge_id: lodge.id,
        routine: payload.routine,
        city: payload.city,
        day_time: dayTime,
        group_size: payload.group_size,
        framing_copy: suggestion.framing_copy,
        session_scaffolding: suggestion.session_scaffolding,
      })
      .select()
      .single();

    if (blueprintError || !blueprint) {
      return NextResponse.json(
        {
          error:
            blueprintError?.message ||
            "Failed to save ritual blueprint in Supabase",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      lodge,
      blueprint,
      suggestion,
    });
  } catch (err) {
    console.error("Build mode generation error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to generate ritual blueprint",
      },
      { status: 500 },
    );
  }
}
