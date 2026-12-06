import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_DEV = process.env.DEV_MODE === "true" || process.env.NODE_ENV === "development";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("MISSING_API_KEY");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const decisionResponseSchema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "A crisp, editorial 4 to 8 word title summarizing the decision.",
    },
    options: {
      type: Type.ARRAY,
      description: "The distinct choices being evaluated (2 to 5 options). Use clean, concise option labels.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "Stable slug ID like opt_1, opt_2." },
          name: { type: Type.STRING, description: "Clear name of the option." },
        },
        required: ["id", "name"],
      },
    },
    prosAndCons: {
      type: Type.ARRAY,
      description: "Structured pros and cons list for every option in the options array.",
      items: {
        type: Type.OBJECT,
        properties: {
          optionId: { type: Type.STRING },
          optionName: { type: Type.STRING },
          summary: {
            type: Type.STRING,
            description: "One balanced sentence characterizing the core trade-off of this option.",
          },
          pros: {
            type: Type.ARRAY,
            description: "3 to 5 specific, non-generic advantages for this option.",
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                text: { type: Type.STRING, description: "Short, scannable pro headline (4 to 9 words)." },
                detail: { type: Type.STRING, description: "Concrete 1-sentence explanation grounded in the scenario." },
                impact: { type: Type.STRING, description: "Must be one of: high, medium, low." },
              },
              required: ["id", "text", "detail", "impact"],
            },
          },
          cons: {
            type: Type.ARRAY,
            description: "3 to 5 specific, non-generic drawbacks or risks for this option.",
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                text: { type: Type.STRING, description: "Short, scannable con headline (4 to 9 words)." },
                detail: { type: Type.STRING, description: "Concrete 1-sentence explanation grounded in the scenario." },
                impact: { type: Type.STRING, description: "Must be one of: high, medium, low." },
              },
              required: ["id", "text", "detail", "impact"],
            },
          },
        },
        required: ["optionId", "optionName", "summary", "pros", "cons"],
      },
    },
    comparison: {
      type: Type.OBJECT,
      description: "A weighted multi-criteria comparison matrix evaluating all options across 5 to 7 decisive criteria.",
      properties: {
        criteria: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING, description: "Stable slug ID like crit_1." },
              name: { type: Type.STRING, description: "Criterion name (e.g., Total Cost, Career Trajectory)." },
              description: { type: Type.STRING, description: "Short phrase defining what is being measured." },
              weight: { type: Type.INTEGER, description: "Suggested importance weight from 1 (low) to 5 (critical)." },
            },
            required: ["id", "name", "description", "weight"],
          },
        },
        rows: {
          type: Type.ARRAY,
          description: "One row per criterion, containing a scored evaluation cell for every option.",
          items: {
            type: Type.OBJECT,
            properties: {
              criterionId: { type: Type.STRING },
              cells: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    optionId: { type: Type.STRING },
                    score: { type: Type.INTEGER, description: "Score from 1 (poor) to 10 (ideal) on this criterion." },
                    summary: { type: Type.STRING, description: "Concise 5 to 14 word comparative note explaining the score." },
                  },
                  required: ["optionId", "score", "summary"],
                },
              },
            },
            required: ["criterionId", "cells"],
          },
        },
      },
      required: ["criteria", "rows"],
    },
    swot: {
      type: Type.ARRAY,
      description: "Full SWOT analysis (Strengths, Weaknesses, Opportunities, Threats) for every option.",
      items: {
        type: Type.OBJECT,
        properties: {
          optionId: { type: Type.STRING },
          optionName: { type: Type.STRING },
          strengths: {
            type: Type.ARRAY,
            description: "3 to 4 internal strengths of choosing this option.",
            items: { type: Type.STRING },
          },
          weaknesses: {
            type: Type.ARRAY,
            description: "3 to 4 internal weaknesses or limitations of this option.",
            items: { type: Type.STRING },
          },
          opportunities: {
            type: Type.ARRAY,
            description: "3 to 4 external upside or second-order opportunities unlocked.",
            items: { type: Type.STRING },
          },
          threats: {
            type: Type.ARRAY,
            description: "3 to 4 external risks, dependencies, or downside scenarios.",
            items: { type: Type.STRING },
          },
        },
        required: ["optionId", "optionName", "strengths", "weaknesses", "opportunities", "threats"],
      },
    },
    verdict: {
      type: Type.OBJECT,
      description: "Practical tiebreaker synthesis helping the user decide without lecturing.",
      properties: {
        headline: { type: Type.STRING, description: "Clear 1-sentence tiebreaker takeaway." },
        summary: { type: Type.STRING, description: "2 to 3 sentence synthesis highlighting the decisive trade-off." },
        chooseWhen: {
          type: Type.ARRAY,
          description: "One conditional rule per option explaining when that option wins.",
          items: {
            type: Type.OBJECT,
            properties: {
              optionName: { type: Type.STRING },
              condition: { type: Type.STRING, description: "Specific condition or priority under which this option is the right call." },
            },
            required: ["optionName", "condition"],
          },
        },
        blindSpots: {
          type: Type.ARRAY,
          description: "2 to 3 often-overlooked questions or second-order effects to check before committing.",
          items: { type: Type.STRING },
        },
        nextStep: {
          type: Type.STRING,
          description: "One concrete, low-regret next step the user can take in the next 48 hours to validate the choice.",
        },
      },
      required: ["headline", "summary", "chooseWhen", "blindSpots", "nextStep"],
    },
  },
  required: ["title", "options", "prosAndCons", "comparison", "swot", "verdict"],
};

const SYSTEM_INSTRUCTION = `You are The Tiebreaker, an analytical decision-structuring partner.
Your job is to take any personal, career, financial, product, or strategic dilemma and break it down rigorously across three complementary frameworks:
1. Pros & Cons: Concrete, specific advantages and drawbacks per option with calibrated impact levels (high, medium, low).
2. Weighted Comparison Table: 5 to 7 decisive criteria tailored to the user's dilemma and stated priorities, scoring each option 1 to 10 with concise factual/logical rationales. Ensure scores reflect real trade-offs so options differ meaningfully rather than tying on every dimension.
3. SWOT Analysis: Internal Strengths/Weaknesses and External Opportunities/Threats for each option.
4. Tiebreaker Verdict: A clear synthesis stating when each option wins, blind spots to double-check, and one immediate validating next step.

Rules:
- If the user did not supply explicit options, extract the implicit choices from their dilemma (or propose 2 to 3 clear, realistic alternatives such as Proceed vs. Defer vs. Alternative Path).
- Use the exact same optionId values (opt_1, opt_2, ...) consistently across options, prosAndCons, comparison.rows.cells, and swot.
- Use the exact same criterionId values (crit_1, crit_2, ...) consistently across comparison.criteria and comparison.rows.
- Keep prose crisp, grounded, practical, and free of filler clichés. Avoid absolute guarantees; surface real trade-offs.`;

function normalizeImpact(value: string): "high" | "medium" | "low" {
  const lower = (value || "").toLowerCase().trim();
  if (lower === "high" || lower === "medium" || lower === "low") {
    return lower;
  }
  return "medium";
}

function clampScore(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return Math.round((min + max) / 2);
  return Math.max(min, Math.min(max, Math.round(value)));
}

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw === "MISSING_API_KEY") {
    return {
      status: 500,
      message: "Gemini API key is not configured. Please check your GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (raw.includes("PERMISSION_DENIED") || raw.includes("API_KEY_INVALID") || raw.includes("403") || raw.includes("400")) {
    return {
      status: 400,
      message: "Unable to authenticate with Gemini. Please verify your API key in Settings > Secrets.",
    };
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return {
      status: 429,
      message: "Rate limit or quota reached for Gemini API requests. Please wait a moment and try again.",
    };
  }
  if (raw.includes("NOT_FOUND") || raw.includes("404")) {
    return {
      status: 502,
      message: "The configured Gemini model could not be reached. Please try again shortly.",
    };
  }
  return {
    status: 500,
    message: "Failed to generate decision analysis. Please try again.",
  };
}

async function generateWithRetry(ai: GoogleGenAI, contents: string, attempts = 2) {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: decisionResponseSchema,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.MEDIUM,
          },
        },
      });
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("400") || msg.includes("403") || msg.includes("API_KEY_INVALID")) {
        throw err;
      }
      if (i < attempts - 1) {
        await new Promise((r) => setTimeout(r, 500 * (i + 1)));
      }
    }
  }
  throw lastError;
}

function sanitizeParsedAnalysis(raw: Record<string, unknown>, prompt: string, context: string) {
  const rawOptions = Array.isArray(raw.options) ? raw.options : [];
  const options = rawOptions.slice(0, 5).map((opt, idx) => {
    const o = (opt ?? {}) as Record<string, unknown>;
    return {
      id: typeof o.id === "string" && o.id.trim() ? o.id.trim() : `opt_${idx + 1}`,
      name: typeof o.name === "string" && o.name.trim() ? o.name.trim() : `Option ${idx + 1}`,
    };
  });

  const optionIds = new Set(options.map((o) => o.id));

  const rawProsCons = Array.isArray(raw.prosAndCons) ? raw.prosAndCons : [];
  const prosAndCons = options.map((opt, idx) => {
    const found = rawProsCons.find((pc) => {
      const p = (pc ?? {}) as Record<string, unknown>;
      return p.optionId === opt.id || p.optionName === opt.name;
    }) as Record<string, unknown> | undefined;

    const fallback = (rawProsCons[idx] ?? {}) as Record<string, unknown>;
    const source = found ?? fallback;

    const mapItems = (arr: unknown, prefix: string) =>
      (Array.isArray(arr) ? arr : []).map((item, itemIdx) => {
        const it = (item ?? {}) as Record<string, unknown>;
        return {
          id: typeof it.id === "string" && it.id.trim() ? it.id.trim() : `${opt.id}_${prefix}_${itemIdx + 1}`,
          text: typeof it.text === "string" ? it.text : "",
          detail: typeof it.detail === "string" ? it.detail : "",
          impact: normalizeImpact(typeof it.impact === "string" ? it.impact : "medium"),
        };
      }).filter((it) => it.text.trim().length > 0);

    return {
      optionId: opt.id,
      optionName: opt.name,
      summary: typeof source.summary === "string" ? source.summary : "",
      pros: mapItems(source.pros, "pro"),
      cons: mapItems(source.cons, "con"),
    };
  });

  const rawComparison = (raw.comparison ?? {}) as Record<string, unknown>;
  const rawCriteria = Array.isArray(rawComparison.criteria) ? rawComparison.criteria : [];
  const criteria = rawCriteria.map((c, idx) => {
    const cr = (c ?? {}) as Record<string, unknown>;
    return {
      id: typeof cr.id === "string" && cr.id.trim() ? cr.id.trim() : `crit_${idx + 1}`,
      name: typeof cr.name === "string" && cr.name.trim() ? cr.name.trim() : `Criterion ${idx + 1}`,
      description: typeof cr.description === "string" ? cr.description : "",
      weight: clampScore(Number(cr.weight), 1, 5),
    };
  });

  const rawRows = Array.isArray(rawComparison.rows) ? rawComparison.rows : [];
  const rows = criteria.map((crit, idx) => {
    const foundRow = rawRows.find((r) => {
      const rw = (r ?? {}) as Record<string, unknown>;
      return rw.criterionId === crit.id;
    }) as Record<string, unknown> | undefined;
    const sourceRow = foundRow ?? ((rawRows[idx] ?? {}) as Record<string, unknown>);
    const rawCells = Array.isArray(sourceRow.cells) ? sourceRow.cells : [];

    const cells = options.map((opt, optIdx) => {
      const foundCell = rawCells.find((cell) => {
        const cl = (cell ?? {}) as Record<string, unknown>;
        return cl.optionId === opt.id;
      }) as Record<string, unknown> | undefined;
      const sourceCell = foundCell ?? ((rawCells[optIdx] ?? {}) as Record<string, unknown>);
      return {
        optionId: optionIds.has(String(sourceCell.optionId)) ? String(sourceCell.optionId) : opt.id,
        score: clampScore(Number(sourceCell.score), 1, 10),
        summary: typeof sourceCell.summary === "string" ? sourceCell.summary : "Evaluated against criterion.",
      };
    });

    return {
      criterionId: crit.id,
      cells,
    };
  });

  const rawSwot = Array.isArray(raw.swot) ? raw.swot : [];
  const swot = options.map((opt, idx) => {
    const found = rawSwot.find((s) => {
      const sw = (s ?? {}) as Record<string, unknown>;
      return sw.optionId === opt.id || sw.optionName === opt.name;
    }) as Record<string, unknown> | undefined;
    const source = found ?? ((rawSwot[idx] ?? {}) as Record<string, unknown>);
    const toStrings = (arr: unknown) =>
      (Array.isArray(arr) ? arr : [])
        .map((x) => (typeof x === "string" ? x.trim() : ""))
        .filter(Boolean);

    return {
      optionId: opt.id,
      optionName: opt.name,
      strengths: toStrings(source.strengths),
      weaknesses: toStrings(source.weaknesses),
      opportunities: toStrings(source.opportunities),
      threats: toStrings(source.threats),
    };
  });

  const rawVerdict = (raw.verdict ?? {}) as Record<string, unknown>;
  const chooseWhen = (Array.isArray(rawVerdict.chooseWhen) ? rawVerdict.chooseWhen : [])
    .map((cw) => {
      const item = (cw ?? {}) as Record<string, unknown>;
      return {
        optionName: typeof item.optionName === "string" ? item.optionName : "",
        condition: typeof item.condition === "string" ? item.condition : "",
      };
    })
    .filter((item) => item.optionName && item.condition);

  const blindSpots = (Array.isArray(rawVerdict.blindSpots) ? rawVerdict.blindSpots : [])
    .map((x) => (typeof x === "string" ? x.trim() : ""))
    .filter(Boolean);

  return {
    title: typeof raw.title === "string" && raw.title.trim() ? raw.title.trim() : "Decision Analysis",
    prompt,
    context,
    options,
    prosAndCons,
    comparison: { criteria, rows },
    swot,
    verdict: {
      headline: typeof rawVerdict.headline === "string" ? rawVerdict.headline : "Review the weighted trade-offs below.",
      summary: typeof rawVerdict.summary === "string" ? rawVerdict.summary : "",
      chooseWhen,
      blindSpots,
      nextStep: typeof rawVerdict.nextStep === "string" ? rawVerdict.nextStep : "",
    },
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/analyze", async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
      const context = typeof body.context === "string" ? body.context.trim() : "";
      const rawOptions = Array.isArray(body.options) ? body.options : [];
      const cleanedOptions = rawOptions
        .map((o) => (typeof o === "string" ? o.trim() : ""))
        .filter(Boolean)
        .slice(0, 5);

      if (prompt.length < 5) {
        res.status(400).json({
          error: "Please describe the decision you are facing (at least 5 characters).",
        });
        return;
      }

      if (prompt.length > 3000) {
        res.status(400).json({
          error: "Decision description is too long. Please keep it under 3,000 characters.",
        });
        return;
      }

      const ai = getGeminiClient();

      const userPromptParts = [
        `Decision to analyze:\n${prompt}`,
        context ? `Priorities, constraints, and personal context:\n${context}` : "",
        cleanedOptions.length >= 2
          ? `Explicit options to evaluate (${cleanedOptions.length}):\n${cleanedOptions.map((o, i) => `${i + 1}. ${o}`).join("\n")}`
          : "No explicit options list was provided — infer or formulate 2 to 4 clear, distinct options from the decision description.",
      ].filter(Boolean);

      const response = await generateWithRetry(ai, userPromptParts.join("\n\n"));
      const rawText = (response.text ?? "").trim();

      if (!rawText) {
        res.status(502).json({ error: "Gemini returned an empty response. Please try again." });
        return;
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      const sanitized = sanitizeParsedAnalysis(parsed, prompt, context);

      res.json({
        analysis: {
          ...sanitized,
          id: `dec_${Date.now()}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          refinements: [],
        },
      });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post("/api/refine", async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const refinement = typeof body.refinement === "string" ? body.refinement.trim() : "";
      const previous = (body.previousAnalysis ?? null) as Record<string, unknown> | null;

      if (!previous || typeof previous.prompt !== "string") {
        res.status(400).json({ error: "Previous decision context is required to refine." });
        return;
      }

      if (refinement.length < 3 || refinement.length > 1500) {
        res.status(400).json({ error: "Please provide a refinement instruction between 3 and 1,500 characters." });
        return;
      }

      const ai = getGeminiClient();

      const priorOptions = Array.isArray(previous.options)
        ? previous.options
            .map((o) => {
              const obj = (o ?? {}) as Record<string, unknown>;
              return typeof obj.name === "string" ? obj.name : "";
            })
            .filter(Boolean)
        : [];

      const priorRefinements = Array.isArray(previous.refinements)
        ? previous.refinements.filter((r): r is string => typeof r === "string")
        : [];

      const allRefinements = [...priorRefinements, refinement];
      const baseContext = typeof previous.context === "string" ? previous.context : "";

      const refinePrompt = [
        `Original Decision:\n${previous.prompt}`,
        baseContext ? `Original Context & Priorities:\n${baseContext}` : "",
        priorOptions.length > 0
          ? `Options currently under consideration:\n${priorOptions.map((o, i) => `${i + 1}. ${o}`).join("\n")}`
          : "",
        `New constraints or refinements applied by the user:\n${allRefinements.map((r, i) => `${i + 1}. ${r}`).join("\n")}`,
        "Regenerate the complete Pros & Cons, Weighted Comparison Table, SWOT Analysis, and Tiebreaker Verdict incorporating these updated constraints and insights.",
      ]
        .filter(Boolean)
        .join("\n\n");

      const response = await generateWithRetry(ai, refinePrompt);
      const rawText = (response.text ?? "").trim();

      if (!rawText) {
        res.status(502).json({ error: "Gemini returned an empty response. Please try again." });
        return;
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      const sanitized = sanitizeParsedAnalysis(parsed, String(previous.prompt), baseContext);

      res.json({
        analysis: {
          ...sanitized,
          id: typeof previous.id === "string" ? previous.id : `dec_${Date.now()}`,
          createdAt: typeof previous.createdAt === "string" ? previous.createdAt : new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          refinements: allRefinements,
        },
      });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (IS_DEV) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`The Tiebreaker server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
