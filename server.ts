import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { DEFAULT_CONTEXT_RULES, DEFAULT_BLUEPRINT } from './src/defaultRules';
import { ReferenceContextRule, FormattedReferenceResult } from './src/types';
import { formatULHarvardReference, formatAccessDateToUL } from './src/utils/ulHarvardFormatter';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: '10mb' }));

// Helper to rule-based fallback if Gemini API is unavailable or returns an error
function ruleBasedHarvardFormat(
  rawInput: string,
  _rules: ReferenceContextRule[],
  accessDate?: string
): FormattedReferenceResult {
  return formatULHarvardReference(rawInput, accessDate);
}

// Format API endpoint
app.post('/api/format-reference', async (req: Request, res: Response) => {
  try {
    const { rawInput, accessDate, customRules, universityGuidelines } = req.body;

    if (!rawInput || typeof rawInput !== 'string' || !rawInput.trim()) {
      return res.status(400).json({
        success: false,
        message: 'No reference input provided. Please provide reference text or citation details.',
      });
    }

    const formattedUserAccessDate = formatAccessDateToUL(
      typeof accessDate === 'string' ? accessDate : undefined
    );

    const rulesToUse: ReferenceContextRule[] =
      Array.isArray(customRules) && customRules.length > 0
        ? customRules
        : DEFAULT_CONTEXT_RULES;

    const guidelinesText = universityGuidelines || DEFAULT_BLUEPRINT.generalInstructions;

    // Check if GEMINI_API_KEY is available and not the placeholder
    const apiKey = process.env.GEMINI_API_KEY;
    const isValidKey = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.trim().length > 10);

    if (!isValidKey) {
      // Graceful fallback to high quality rule-based parsing
      const fallbackItem = ruleBasedHarvardFormat(rawInput, rulesToUse, formattedUserAccessDate);
      return res.json({
        success: true,
        results: [fallbackItem],
        message: 'Formatted using University of Limerick Harvard reference context rules.',
      });
    }

    // Initialize Gemini API client as instructed in skill guidelines
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    // Build the exemplar few-shot context from the rules
    const contextPromptRules = rulesToUse
      .map(
        (r, i) => `[Exemplar ${i + 1} - ${r.category}]:
Input example: "${r.exemplarInput}"
Approved University of Limerick Output: "${r.exemplarOutput}"
In-Text Citation: "${r.exemplarInText}"
Notes: ${r.notes || 'Strict UL Cite It Right Harvard format'}`
      )
      .join('\n\n');

    const prompt = `You are a strict academic reference formatter specializing in the University of Limerick (UL) Harvard referencing standard (Cite It Right / Glucksman Library guide).

LEARNED CONTEXT AND UNIVERSITY OF LIMERICK EXEMPLARS:
${contextPromptRules}

CORE UNIVERSITY OF LIMERICK RULES:
1. Authors: Surname followed by initials with no spaces (e.g., Shahrubudin, N., Lee, T.C., and Ramlan, R.). For 3+ authors, use an Oxford comma before ', and'.
2. Year: in parentheses immediately following authors, e.g. (2019).
3. Article/paper titles: enclosed in single curly quotes ‘...’ in sentence case (only capitalize the first letter and proper nouns).
4. Source/Journal/Conference/Book: MUST be wrapped in <em>...</em> for italics (e.g. <em>Procedia Manufacturing</em>, <em>BioMed Research International</em>, <em>IOP conference series. Earth and environmental science</em>).
5. Volume/Issue/Pages: formatted strictly as 'Volume(Issue), pages' (e.g. '35(35), 1286–1296' or '2022(NA), e8759060'). DO NOT use 'vol.', 'no.', or 'pp.' prefixes for journals.
6. Availability & Access Date: formatted as ', available: [URL]' (lower-case 'available:'). CRITICAL: NEVER invent, guess, or assume today's date for [accessed ...]. ${
  formattedUserAccessDate
    ? `The user explicitly provided the access date "${formattedUserAccessDate}". You MUST format it at the end of the URL/source as: ' [accessed ${formattedUserAccessDate}].'`
    : `Only include ' [accessed Day Mon Year].' if an access date is explicitly written in the user's input text; otherwise omit '[accessed ...]' completely and end with '.'.`
}
7. In-text citation: (Author Year) or (Author, Author and Author Year) or (Author et al. Year) without comma between author and year (e.g. (Shahrubudin, Lee, and Ramlan 2019) or (Li et al. 2022)).

ADDITIONAL COLLEGE GUIDELINES:
${guidelinesText}

TASK:
Analyze the following user reference input.
Determine the source type (e.g. Journal Article, Conference Paper, Book, Website).
Extract all metadata (authors, year, article title, journal/source, volume, issue, page numbers or article ID, publisher, URL, DOI, access date).
Format the reference so it matches the exact style and conventions of the University of Limerick exemplars.

NEW REFERENCE INPUT TO FORMAT:
"""
${rawInput.trim()}
"""
${formattedUserAccessDate ? `\nUSER PROVIDED ACCESS DATE: "${formattedUserAccessDate}"\n` : ''}
Return a JSON array of formatted references (one object per distinct citation if multiple were provided, otherwise an array with 1 item).`;

    // Wrap with a 6-second timeout so the response is fast and never hangs
    const generatePromise = ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: `You are an academic bibliography engine for the University of Limerick Harvard style. You strictly output JSON matching the provided schema. The source/journal of the paper MUST be in italics (wrapped in <em> tags). Article titles MUST be in single quotes ‘...’. Volume and pages formatted as Volume(Issue), pages without vol. or pp. prefixes. URLs preceded by ', available: '.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              originalText: { type: Type.STRING },
              harvardCitation: {
                type: Type.STRING,
                description: 'The complete bibliography citation in University of Limerick Harvard style with <em> tags for italics',
              },
              harvardCitationPlain: {
                type: Type.STRING,
                description: 'The citation in plain text without HTML tags',
              },
              inTextCitation: {
                type: Type.STRING,
                description: 'Parenthetical in-text citation, e.g. (Shahrubudin, Lee, and Ramlan 2019)',
              },
              narrativeCitation: {
                type: Type.STRING,
                description: 'Narrative in-text citation, e.g. Shahrubudin, Lee, and Ramlan (2019)',
              },
              sourceType: {
                type: Type.STRING,
                description: 'Source type such as Journal Article, Conference Paper, Book, Website, Report',
              },
              confidenceScore: {
                type: Type.NUMBER,
                description: 'Confidence from 0.0 to 1.0',
              },
              metadata: {
                type: Type.OBJECT,
                properties: {
                  authors: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  year: { type: Type.STRING },
                  title: { type: Type.STRING },
                  sourceOrJournal: { type: Type.STRING },
                  volumeIssuePages: { type: Type.STRING },
                  publisherOrUrl: { type: Type.STRING },
                  accessDate: { type: Type.STRING },
                  doi: { type: Type.STRING },
                },
              },
              formattingNotes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Notes explaining how the University of Limerick Harvard rules were applied',
              },
            },
            required: [
              'harvardCitation',
              'harvardCitationPlain',
              'inTextCitation',
              'narrativeCitation',
              'sourceType',
            ],
          },
        },
      },
    });

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Gemini API timeout')), 6000)
    );

    const response: any = await Promise.race([generatePromise, timeoutPromise]);
    const responseText = response.text?.trim() || '[]';
    let parsedResults: any[] = [];
    try {
      parsedResults = JSON.parse(responseText);
    } catch {
      const fallbackItem = ruleBasedHarvardFormat(rawInput, rulesToUse, formattedUserAccessDate);
      return res.json({
        success: true,
        results: [fallbackItem],
      });
    }

    const formattedList: FormattedReferenceResult[] = (Array.isArray(parsedResults) ? parsedResults : [parsedResults]).map((item: any) => ({
      id: 'res-' + Math.random().toString(36).substring(2, 9),
      originalText: item.originalText || rawInput,
      harvardCitation: item.harvardCitation || '',
      harvardCitationPlain: item.harvardCitationPlain || item.harvardCitation?.replace(/<\/?[^>]+(>|$)/g, '') || '',
      inTextCitation: item.inTextCitation || '(Author Year)',
      narrativeCitation: item.narrativeCitation || 'Author (Year)',
      sourceType: item.sourceType || 'Journal Article',
      confidenceScore: typeof item.confidenceScore === 'number' ? item.confidenceScore : 0.98,
      metadata: item.metadata || {},
      formattingNotes: Array.isArray(item.formattingNotes) ? item.formattingNotes : ['Formatted to University of Limerick Harvard standard'],
    }));

    return res.json({
      success: true,
      results: formattedList,
    });
  } catch (error: any) {
    console.error('Reference formatting error (using fallback):', error.message || error);
    const accessDateArg = formatAccessDateToUL(
      typeof req.body?.accessDate === 'string' ? req.body.accessDate : undefined
    );
    const fallbackItem = ruleBasedHarvardFormat(req.body?.rawInput || '', DEFAULT_CONTEXT_RULES, accessDateArg);
    return res.json({
      success: true,
      results: [fallbackItem],
      message: 'Generated using University of Limerick Harvard reference rules.',
    });
  }
});

// Configure Vite or Static File Serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`University of Limerick Harvard Reference server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
