import { ActionItem } from '../types';

const API_KEY = (import.meta as any).env.VITE_GOOGLE_API_KEY;
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

interface GeminiResponse {
    candidates: {
        content: {
            parts: {
                text: string;
            }[];
        };
    }[];
}

export const generateNextAction = async (
    context: string,
    currentTask?: ActionItem
): Promise<ActionItem[]> => {
    try {
        const prompt = `
      You are an AI productivity coach. Based on the user's context, suggest the next best action.
      Context: ${context}
      ${currentTask ? `Current Task: ${currentTask.title}` : ''}
      
      Return a JSON array of 3 actionable tasks. Each task should have:
      - id: string (unique)
      - title: string (concise)
      - reasoning: string (why this task matters)
      - suggestedDuration: number (minutes)
      - status: 'pending'
      
      Example format:
      [
        {
          "id": "1",
          "title": "Review project goals",
          "reasoning": "Align on objectives before starting.",
          "suggestedDuration": 15,
          "status": "pending"
        }
      ]
    `;

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 800,
                },
            }),
        });

        if (!response.ok) {
            throw new Error(`Gemini API Error: ${response.statusText}`);
        }

        const data: GeminiResponse = await response.json();
        const text = data.candidates[0].content.parts[0].text;

        // Extract JSON from text (handle markdown code blocks)
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (!jsonMatch) {
            throw new Error('No JSON found in response');
        }

        const tasks = JSON.parse(jsonMatch[0]);
        return tasks.map((t: any) => ({
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            title: t.title || 'Untitled Task',
            reasoning: t.reasoning || t.description || 'No description provided',
            status: 'pending' as const,
            suggestedDuration: t.suggestedDuration || t.estimated_duration || 15,
            isMicroStep: false
        }));
    } catch (error) {
        console.error('Error generating actions:', error);
        return [];
    }
};

export const generateMicroStep = async (task: ActionItem): Promise<ActionItem> => {
    try {
        const prompt = `
      Break down this task into a tiny, immediate micro-step (2-5 mins) to get started.
      Task: ${task.title}
      Reasoning: ${task.reasoning}
      
      Return a single JSON object:
      {
        "title": "string (very specific first step)",
        "reasoning": "string (why this helps)",
        "suggestedDuration": number (2-5)
      }
    `;

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 200,
                },
            }),
        });

        if (!response.ok) {
            throw new Error(`Gemini API Error: ${response.statusText}`);
        }

        const data: GeminiResponse = await response.json();
        const text = data.candidates[0].content.parts[0].text;

        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('No JSON found in response');
        }

        const microStep = JSON.parse(jsonMatch[0]);
        return {
            id: Date.now().toString(),
            title: microStep.title,
            reasoning: microStep.reasoning,
            status: 'pending',
            suggestedDuration: microStep.suggestedDuration || microStep.estimated_duration || 5,
            isMicroStep: true
        };
    } catch (error) {
        console.error('Error generating micro-step:', error);
        return task;
    }
};
