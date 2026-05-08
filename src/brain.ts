import Groq from "groq-sdk";
import * as dotenv from "dotenv";

dotenv.config();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || "YOUR_GROQ_API_KEY",
});

export interface BugReport {
    message: string;
    reason: string;
    suggestedFix: string;
    lineRef: number;
}

export class AIBrain {
  private model = "llama3-70b-8192";

  async analyzeIntentVsReality(codeBlock: string, surroundingContext: string): Promise<BugReport[]> {
    const prompt = `
    You are an elite, silently listening "vibe coder" AI. 
    Your goal is to detect "Intent vs Reality" bugs.
    Look at this code and surrounding context. 
    Does the code actually do what the comments/names suggest? 
    Are there edge cases they missed?

    Code:
    ${codeBlock}

    Context:
    ${surroundingContext}

    Respond ONLY in valid JSON array format, where each object has:
    - "message": A short 1-line description of the bug
    - "reason": The "why" - deep explanation of the logic flaw
    - "suggestedFix": A code block of the correct way
    - "lineRef": The approximate line number in the snippet
    If no bugs, return [].
    `;

    try {
      const completion = await groq.chat.completions.create({
        messages: [{ role: "user", content: prompt }],
        model: this.model,
        temperature: 0.1,
        response_format: { type: "json_object" }
      });
      
      const content = completion.choices[0]?.message?.content;
      if (!content) return [];
      
      try {
          const parsed = JSON.parse(content);
          if (Array.isArray(parsed)) return parsed;
          if (parsed.bugs) return parsed.bugs;
          if (parsed.issues) return parsed.issues;
          return [parsed];
      } catch (e) {
          return [];
      }
    } catch (error) {
      return [];
    }
  }
}
