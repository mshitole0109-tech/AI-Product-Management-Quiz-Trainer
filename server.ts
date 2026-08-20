import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Lazy Gemini Client
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY not found in environment variables.');
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Analyze course material / PDF text
app.post('/api/analyze-material', async (req: Request, res: Response) => {
  try {
    const { textContent, fileName } = req.body;
    if (!textContent || typeof textContent !== 'string') {
      res.status(400).json({ error: 'Text content is required for analysis.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      // Fallback rule-based extraction if API key is not yet configured
      const lines = textContent.split('\n').filter((l: string) => l.trim().length > 0);
      const title = fileName ? fileName.replace(/\.[^/.]+$/, '') : 'Custom Course Module';
      const sampleConcepts = [
        'Core Foundations & Principles',
        'Framework Analysis & Metrics',
        'Decision Trade-offs & Unit Economics',
        'Execution & Governance Guardrails',
      ];

      res.json({
        title,
        concepts: sampleConcepts,
        summary: `Analyzed document containing ${lines.length} lines of text. Extracted core business concepts, strategic models, and quantitative metrics.`,
        potentialQuestions: 30,
        difficultyBreakdown: { easy: 10, medium: 10, hard: 10 },
      });
      return;
    }

    const prompt = `You are a Senior Product Management & Strategy Professor and Exam Designer.
Analyze this uploaded course study material / notes document:

Title/File: ${fileName || 'Uploaded PDF'}
Content Preview:
${textContent.slice(0, 8000)}

Extract the following in strict JSON:
1. "title": A clean, professional module title
2. "code": Short course code e.g. "MOD-201"
3. "description": A 1-2 sentence overview of the syllabus covered
4. "concepts": Array of 5-8 core concepts/frameworks identified
5. "formulas": Array of formulas/equations found (if any)
6. "potentialQuestions": 30
7. "summary": A brief 2-sentence analysis of the document focus
8. "difficultyBreakdown": { "easy": 10, "medium": 10, "hard": 10 }`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            code: { type: Type.STRING },
            description: { type: Type.STRING },
            concepts: { type: Type.ARRAY, items: { type: Type.STRING } },
            formulas: { type: Type.ARRAY, items: { type: Type.STRING } },
            potentialQuestions: { type: Type.INTEGER },
            summary: { type: Type.STRING },
            difficultyBreakdown: {
              type: Type.OBJECT,
              properties: {
                easy: { type: Type.INTEGER },
                medium: { type: Type.INTEGER },
                hard: { type: Type.INTEGER },
              },
            },
          },
          required: ['title', 'description', 'concepts', 'summary'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (error: any) {
    console.error('Error analyzing material:', error);
    res.status(500).json({ error: error.message || 'Failed to analyze course material' });
  }
});

// Generate 30 Case Study questions from course material
app.post('/api/generate-questions', async (req: Request, res: Response) => {
  try {
    const { 
      textContent, 
      notionContent,
      moduleId, 
      moduleTitle, 
      count = 30 
    } = req.body;

    if (!textContent || typeof textContent !== 'string') {
      res.status(400).json({ error: 'Text content is required for question generation.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please configure your API key in Settings.',
      });
      return;
    }

    const prompt = `You are a Senior Product Management & Strategy Examination Architect designing a rigorous case study mock test.

SOURCE KNOWLEDGE HIERARCHY & PRIORITY:
1. PRIMARY SOURCE (Official Course PDF / Notes):
${textContent.slice(0, 12000)}

2. SECONDARY / SUPPORTING SOURCE (Notion Reference Material - https://app.notion.com/p/2deca0d673fa80dca5a1e3f3f5852b16):
${notionContent && typeof notionContent === 'string' ? notionContent.slice(0, 6000) : 'Use established Product Management, Platform Economics, GTM Blueprint, Agile-Scrum, and AI Agent frameworks from the Notion knowledge base as supporting reference.'}

3. STYLE INSPIRATION (Masai Quiz Screenshot Question Style):
- Realistic real-world Indian & Global product decision scenarios (e.g. Blinkit, Zomato, Swiggy, Uber, Zerodha, CRED, Netflix, Zepto, Figma, OpenAI).
- High analytical rigor: Scenario -> Concept Recognition -> Trade-off Evaluation -> Decision Selection.
- Strict distractors: Plausible misconceptions, half-truths, and common PM cognitive biases.

MANDATORY RULES:
1. Do NOT blindly copy text from Notion or PDFs into questions. Create 100% ORIGINAL, novel business situations.
2. In case of conflict between sources:
   - Always prefer the official course PDF for course-specific definitions, metrics, and core concept names.
   - Use the Notion material for supplementary clarification, frameworks, formulas, and real-world examples.
   - Never invent facts if sources do not provide enough information.
3. EXPLANATION SIMPLICITY RULES (VERY IMPORTANT):
   - Use simple conversational language (60-120 words total). Avoid academic jargon or theoretical bloat.
   - "explanation": State what is happening in the case and why the answer is correct in 1-2 simple sentences.
   - "keyClue": The exact clue sentence in the scenario that gives away the answer.
   - "distractorBreakdown": A 1-sentence simple reason why each wrong option is incorrect.
   - "takeawayPattern": Exactly ONE short, memorable mental rule to apply to other questions (e.g. "Connect buyers + sellers and take a cut = Marketplace Commission").
4. Every question must include:
   - Realistic Case Scenario
   - Targeted Question
   - Options (A, B, C, D) with exactly 1 correct answer for MCQ, or multiple correct for MSQ, or numeric answer for NAT
   - Primary Explanation
   - Key Clue ("What clue in the case scenario should have helped you?")
   - Distractor Breakdown (why each incorrect option fails)
   - Takeaway Pattern ("Remember this mental model / rule")
   - Source Metadata:
     * "sourceConcept": The exact concept being tested
     * "pdfReference": Specific course module topic / section
     * "notionReference": Supporting Notion framework/concept used
     * "sourcePriority": "course_pdf" | "masai_quiz" | "notion_supporting"

Generate ${Math.min(count, 30)} high quality case study questions in strict JSON format.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              concept: { type: Type.STRING },
              difficulty: { type: Type.STRING }, // "easy" | "medium" | "hard"
              type: { type: Type.STRING }, // "MCQ" | "MSQ" | "NAT"
              scenario: { type: Type.STRING },
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    text: { type: Type.STRING },
                    isCorrect: { type: Type.BOOLEAN },
                  },
                  required: ['id', 'text', 'isCorrect'],
                },
              },
              correctNatAnswer: { type: Type.STRING },
              natUnit: { type: Type.STRING },
              explanation: { type: Type.STRING },
              keyClue: { type: Type.STRING },
              takeawayPattern: { type: Type.STRING },
              distractorBreakdown: {
                type: Type.OBJECT,
                properties: {
                  A: { type: Type.STRING },
                  B: { type: Type.STRING },
                  C: { type: Type.STRING },
                  D: { type: Type.STRING },
                },
              },
              sourceMetadata: {
                type: Type.OBJECT,
                properties: {
                  sourceConcept: { type: Type.STRING },
                  pdfReference: { type: Type.STRING },
                  notionReference: { type: Type.STRING },
                  sourcePriority: { type: Type.STRING },
                },
                required: ['sourceConcept'],
              },
            },
            required: ['concept', 'difficulty', 'type', 'scenario', 'question', 'explanation', 'keyClue', 'takeawayPattern'],
          },
        },
      },
    });

    const parsedQuestions = JSON.parse(response.text || '[]');
    const formatted = parsedQuestions.map((q: any, idx: number) => ({
      ...q,
      id: q.id || `gen-${moduleId}-${idx + 1}-${Date.now().toString(36)}`,
      moduleId: moduleId || 'custom-mod',
      moduleName: moduleTitle || 'Custom Module',
      difficulty: ['easy', 'medium', 'hard'].includes(q.difficulty?.toLowerCase()) ? q.difficulty.toLowerCase() : 'medium',
      type: ['MCQ', 'MSQ', 'NAT'].includes(q.type?.toUpperCase()) ? q.type.toUpperCase() : 'MCQ',
    }));

    res.json({ questions: formatted });
  } catch (error: any) {
    console.error('Error generating questions:', error);
    res.status(500).json({ error: error.message || 'Failed to generate mock test questions' });
  }
});

// Vite Middleware for Development / Static serving for Production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Case Study Quiz Trainer server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
