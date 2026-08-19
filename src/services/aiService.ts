import { VideoMetadata, ThumbnailConcept, AlternativeTitles } from '../types';

export interface GenerateMetadataParams {
  fileName: string;
  fileDescription?: string;
  category?: string;
  tone?: string;
  targetAudience?: string;
  channelTheme?: string;
  customPrompt?: string;
  includeTimestamps?: boolean;
  customCta?: string;
}

export const aiService = {
  async generateMetadata(params: GenerateMetadataParams): Promise<VideoMetadata> {
    try {
      const response = await fetch('/api/ai/generate-metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}`);
      }

      const result = await response.json();
      if (!result.success || !result.data) {
        throw new Error(result.error || 'Invalid AI response');
      }

      const data = result.data;
      return {
        primaryTitle: data.primaryTitle || this.cleanFileName(params.fileName),
        alternativeTitles: data.alternativeTitles || {
          catchy: `Why You Need to Know About ${this.cleanFileName(params.fileName)}`,
          educational: `Complete Step-by-Step Guide: ${this.cleanFileName(params.fileName)}`,
          question: `Is This The Best Way to Handle ${this.cleanFileName(params.fileName)}?`,
          short: this.cleanFileName(params.fileName).substring(0, 40),
        },
        description: data.description || '',
        shortCaption: data.shortCaption || '',
        videoSummary: Array.isArray(data.videoSummary) ? data.videoSummary : [],
        keywords: Array.isArray(data.keywords) ? data.keywords : [],
        hashtags: Array.isArray(data.hashtags) ? data.hashtags : [],
        callToAction: data.callToAction || params.customCta || 'Like, comment and subscribe for more videos!',
        category: params.category || 'Science & Technology',
        categoryId: '28',
        tags: Array.isArray(data.keywords) ? data.keywords.slice(0, 10) : [],
        privacyStatus: 'public',
        madeForKids: false,
        language: 'en',
        thumbnailConcept: data.thumbnailConcept || {
          visualDescription: 'Vibrant high-contrast frame highlighting the core theme.',
          overlayText: 'MUST WATCH!',
          colorScheme: 'Electric Blue & Amber Neon',
        },
        aiGeneratedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.warn('AI Server API failed, using intelligent offline fallback generator:', error);
      return this.generateFallbackMetadata(params);
    }
  },

  async regenerateTitles(currentTitle: string, fileName: string, tone = 'High-CTR'): Promise<string[]> {
    try {
      const response = await fetch('/api/ai/regenerate-titles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentTitle, fileName, tone }),
      });
      const data = await response.json();
      if (data.success && Array.isArray(data.titles) && data.titles.length > 0) {
        return data.titles;
      }
      throw new Error('No titles returned');
    } catch {
      const clean = this.cleanFileName(fileName || currentTitle);
      return [
        `The Ultimate Guide to ${clean} in 2026`,
        `How to Master ${clean} (Fast & Easy)`,
        `Why Everyone is Talking About ${clean}`,
        `10 Secret Hacks for ${clean} You Didn't Know`,
        `Never Do This With ${clean}!`,
        `${clean}: Full Breakdown & Review`,
      ];
    }
  },

  async getThumbnailIdeas(title: string, summary?: string, category?: string): Promise<Array<{
    style: string;
    focalElement: string;
    background: string;
    headlineText: string;
    emotion: string;
    prompt: string;
  }>> {
    try {
      const response = await fetch('/api/ai/thumbnail-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, summary, category }),
      });
      const data = await response.json();
      if (data.success && Array.isArray(data.concepts)) {
        return data.concepts;
      }
      throw new Error('Failed');
    } catch {
      return [
        {
          style: 'High-Impact Contrast',
          focalElement: 'Expressive creator face with neon glow outline',
          background: 'Dark gradient with tech particle trail',
          headlineText: 'INSANE TRICK!',
          emotion: 'Shock / Excitement',
          prompt: `Cinematic YouTube thumbnail for "${title}", ultra-sharp focus, vivid lighting, 8k resolution`,
        },
        {
          style: 'Minimalist Infographic',
          focalElement: 'Before vs After comparative graph',
          background: 'Sleek matte obsidian surface',
          headlineText: '10X FASTER',
          emotion: 'Curiosity / Clarity',
          prompt: `Clean graphic design thumbnail for "${title}", bright yellow and deep slate colors, bold typography`,
        },
        {
          style: 'Direct Problem Solver',
          focalElement: 'Red warning badge next to solved green checkmark',
          background: 'Modern studio background',
          headlineText: 'STOP DOING THIS!',
          emotion: 'Urgency',
          prompt: `High-retention thumbnail for "${title}", contrasting color palette, clean studio lighting`,
        },
      ];
    }
  },

  cleanFileName(fileName: string): string {
    return fileName
      .replace(/\.[^/.]+$/, '') // remove extension
      .replace(/[_-]+/g, ' ') // replace underscores and dashes with space
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  },

  generateFallbackMetadata(params: GenerateMetadataParams): VideoMetadata {
    const clean = this.cleanFileName(params.fileName);
    const category = params.category || 'Science & Technology';
    const cta = params.customCta || 'Like, comment and subscribe for more videos!';

    return {
      primaryTitle: `${clean} — Complete Breakdown & Strategy Guide`,
      alternativeTitles: {
        catchy: `Why ${clean} Is Changing the Game Forever!`,
        educational: `How to Use ${clean}: Step-by-Step Tutorial`,
        question: `Is ${clean} Really Worth It in 2026?`,
        short: `${clean} Explained Simply`,
      },
      description: `In this video, we explore everything you need to know about ${clean}.\n\n⏱️ Video Chapters:\n00:00 Introduction & Overview\n01:30 Key Insights & Strategies\n04:15 Practical Step-by-Step Walkthrough\n07:00 Final Takeaways & Next Steps\n\n📌 Important Topics Covered:\n- Fundamentals of ${clean}\n- Best practices, tips, and common pitfalls\n- Maximizing efficiency and results\n\n🔔 ${cta}`,
      shortCaption: `Discover our full breakdown of ${clean}. Watch the full video to level up your knowledge!`,
      videoSummary: [
        `Core principles and fundamentals of ${clean}`,
        `Actionable step-by-step implementation guide`,
        `Key takeaways for immediate results`,
      ],
      keywords: [
        clean.toLowerCase(),
        `${clean.toLowerCase()} tutorial`,
        `${clean.toLowerCase()} guide`,
        'automation',
        'youtube strategy',
        'tech tutorial',
        'productivity',
      ],
      hashtags: [`#${clean.replace(/\s+/g, '')}`, '#Tutorial', '#Automation', '#Tech2026'],
      callToAction: cta,
      category,
      categoryId: '28',
      tags: [clean.toLowerCase(), 'tutorial', 'best practices', 'guide'],
      privacyStatus: 'public',
      madeForKids: false,
      language: 'en',
      thumbnailConcept: {
        visualDescription: `High contrast scene with bold focal icons representing ${clean}`,
        overlayText: 'FULL GUIDE',
        colorScheme: 'Electric Coral & Deep Slate',
      },
      aiGeneratedAt: new Date().toISOString(),
    };
  },
};
