import { GoogleGenerativeAI } from '@google/generative-ai';
import { logger } from '../utils/logger';

class GeminiService {
  private genAI: GoogleGenerativeAI | null = null;
  private model: any = null;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
    } else {
      logger.warn('GEMINI_API_KEY not provided - AI features will be disabled');
    }
  }

  async generateChatResponse(
    message: string,
    mood?: string,
    conversationHistory: Array<{sender: string, content: string}> = []
  ): Promise<string> {
    if (!this.model) {
      return "I'm here to listen and support you. How are you feeling today?";
    }

    try {
      // Create context for the AI
      const moodContext = mood ? `The user's current mood is: ${mood}.` : '';
      const systemPrompt = `You are a compassionate AI friend focused on mental wellness and emotional support. 
        ${moodContext}
        
        Guidelines:
        - Be empathetic, warm, and supportive
        - Ask thoughtful follow-up questions
        - Provide gentle encouragement
        - If someone expresses distress, offer coping strategies and resources
        - Keep responses conversational and personal
        - Never provide medical or therapeutic advice
        - If someone mentions self-harm or crisis, direct them to professional help
        
        Conversation history:
        ${conversationHistory
          .slice(-6) // Keep last 6 messages for context
          .map(msg => `${msg.sender}: ${msg.content}`)
          .join('\n')}
        
        User: ${message}
        
        Respond as a caring friend:`;

      const result = await this.model.generateContent(systemPrompt);
      const response = await result.response;
      return response.text() || "I understand. Would you like to share more about how you're feeling?";
    } catch (error) {
      logger.error('Error generating chat response:', error);
      return "I'm here for you. Sometimes I have trouble finding the right words, but I care about how you're feeling.";
    }
  }

  async generateStory(
    mood: string,
    theme?: string,
    length: 'short' | 'medium' | 'long' = 'medium'
  ): Promise<{
    title: string;
    content: string;
    panels: Array<{
      text: string;
      imagePrompt: string;
      backgroundColor: string;
      textColor: string;
    }>;
  }> {
    if (!this.model) {
      return this.getFallbackStory(mood);
    }

    try {
      const lengthGuide = {
        short: '3-4 panels, 2-3 sentences each',
        medium: '5-6 panels, 3-4 sentences each',
        long: '7-8 panels, 4-5 sentences each'
      };

      const moodThemes = {
        happy: 'adventure, discovery, friendship, achievement',
        sad: 'comfort, healing, gentle rain, warm embraces',
        anxious: 'breathing, calm spaces, steady rhythms, safe havens',
        calm: 'nature, flowing water, peaceful meadows, meditation',
        excited: 'new beginnings, celebrations, bright colors, energy',
        angry: 'transformation, release, storm clearing, inner strength',
        peaceful: 'sunset, gentle breeze, quiet moments, serenity',
        stressed: 'organization, step-by-step progress, deep breaths, clarity'
      };

      const prompt = `Create a therapeutic, mood-supportive story in comic book format.
        
        Mood: ${mood}
        Theme suggestions: ${moodThemes[mood as keyof typeof moodThemes] || 'general wellness'}
        Additional theme: ${theme || 'none specified'}
        Length: ${lengthGuide[length]}
        
        Create a story that:
        - Addresses the ${mood} mood with empathy and understanding
        - Includes gentle coping strategies or positive perspectives
        - Has a hopeful or peaceful resolution
        - Uses soft, comforting imagery
        - Is appropriate for all ages
        
        Format your response as JSON:
        {
          "title": "Story title (max 100 chars)",
          "content": "Full story text (max 1000 chars)",
          "panels": [
            {
              "text": "Panel text (max 150 chars)",
              "imagePrompt": "Detailed image description for pixel art style (max 200 chars)",
              "backgroundColor": "#hex color (soft pastels preferred)",
              "textColor": "#hex color (high contrast for readability)"
            }
          ]
        }`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Parse JSON response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const storyData = JSON.parse(jsonMatch[0]);
        return storyData;
      }
      
      return this.getFallbackStory(mood);
    } catch (error) {
      logger.error('Error generating story:', error);
      return this.getFallbackStory(mood);
    }
  }

  private getFallbackStory(mood: string) {
    const fallbackStories: Record<string, any> = {
      happy: {
        title: "The Sunshine Garden",
        content: "In a magical garden where flowers dance with joy, a little seed discovers the power of growth and friendship.",
        panels: [
          {
            text: "A tiny seed rests in warm, rich soil, dreaming of what it might become.",
            imagePrompt: "Pixel art of a small brown seed in dark soil with gentle sunlight rays",
            backgroundColor: "#FFF5E6",
            textColor: "#8B4513"
          },
          {
            text: "With each day, it grows stronger, reaching toward the bright sun above.",
            imagePrompt: "Pixel art of a small green sprout emerging from soil with golden sunlight",
            backgroundColor: "#E6F7FF",
            textColor: "#2E8B57"
          },
          {
            text: "Soon, beautiful flowers bloom, sharing their joy with the whole garden.",
            imagePrompt: "Pixel art of colorful flowers swaying gently in a peaceful garden scene",
            backgroundColor: "#F0FFF0",
            textColor: "#4169E1"
          }
        ]
      },
      calm: {
        title: "The Gentle Stream",
        content: "Follow a peaceful stream as it flows through a serene landscape, teaching us about the beauty of flowing with life.",
        panels: [
          {
            text: "A gentle stream begins its journey from a quiet mountain spring.",
            imagePrompt: "Pixel art of a small spring with clear water bubbling from rocks",
            backgroundColor: "#F0F8FF",
            textColor: "#4682B4"
          },
          {
            text: "It flows peacefully through meadows, reflecting the sky above.",
            imagePrompt: "Pixel art of a calm stream reflecting clouds and blue sky",
            backgroundColor: "#E6F3E6",
            textColor: "#2F4F2F"
          },
          {
            text: "The stream reminds us that life flows best when we move with gentle purpose.",
            imagePrompt: "Pixel art of the stream joining a peaceful lake surrounded by trees",
            backgroundColor: "#F5F5DC",
            textColor: "#8B7D6B"
          }
        ]
      }
    };

    return fallbackStories[mood] || fallbackStories.calm;
  }

  isAvailable(): boolean {
    return this.model !== null;
  }
}

export const geminiService = new GeminiService();