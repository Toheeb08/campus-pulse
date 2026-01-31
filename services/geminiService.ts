
import { GoogleGenAI, Type } from "@google/genai";
import { NewsItem, VerificationReport, StoryDetails } from "../types";
import { storageService } from "./storageService";

let lastQuotaErrorTimestamp = 0;
const COOLDOWN_PERIOD = 60000;

const FALLBACK_NEWS: NewsItem[] = [
  {
    id: "fallback-1",
    title: "JAMB 2025: Board Sets New Guidelines for Institutional Cut-off Marks",
    summary: "The Joint Admissions and Landmark announced a harmonized framework for 2025/2026 admissions, emphasizing institutional autonomy in selecting cut-off points.",
    timestamp: Date.now() - 3600000,
    date: new Date().toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }),
    institution: "JAMB",
    imageUrl: "https://images.unsplash.com/photo-1523050335392-93851179ae22?auto=format&fit=crop&q=80&w=800",
    sources: [{ title: "Official Bulletin", uri: "https://jamb.gov.ng" }]
  }
];

const CAMPUS_IMAGES = [
  "https://images.unsplash.com/photo-1541339907198-e08756ebafe1",
  "https://images.unsplash.com/photo-1523050335392-93851179ae22",
  "https://images.unsplash.com/photo-1498243639359-2cee3e35d300",
  "https://images.unsplash.com/photo-1562774053-701939374585",
  "https://images.unsplash.com/photo-1519452575417-564c1401ecc0",
  "https://images.unsplash.com/photo-1524178232363-1fb28f74b553",
  "https://images.unsplash.com/photo-1592280771190-3e2e4d571952",
];

const getFallbackImageUrl = (institution: string, index: number = 0) => {
  const seed = (institution.length + index) % CAMPUS_IMAGES.length;
  return `${CAMPUS_IMAGES[seed]}?auto=format&fit=crop&q=80&w=800`;
};

async function callWithRetry<T>(apiCall: () => Promise<T>, maxRetries: number = 2): Promise<T> {
  const now = Date.now();
  if (now - lastQuotaErrorTimestamp < COOLDOWN_PERIOD) throw new Error(`Quota Cooldown`);
  
  let lastError: any;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await apiCall();
    } catch (error: any) {
      lastError = error;
      if (error.status === 429) lastQuotaErrorTimestamp = Date.now();
      if (attempt < maxRetries) {
        await new Promise(r => setTimeout(r, 2000 * Math.pow(2, attempt)));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

export const fetchCampusNews = async (query: string = "", excludeTitles: string[] = []): Promise<NewsItem[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const isRefresh = excludeTitles.length === 0;
  
  const prompt = `
    Find 20 HIGH-IMPACT, VERIFIED news items from ALL Nigerian higher education institutions. 
    This includes:
    1. ALL UNIVERSITIES (Federal, State, and Private) across the 36 states and FCT.
    2. ALL POLYTECHNICS and Colleges of Technology.
    3. ALL COLLEGES OF EDUCATION.
    4. Major regulatory bodies: JAMB, ASUU, NUC, NBTE, and TETFund.

    TIMEFRAME: Latest relevant news from the current academic session (late 2024 - 2025).
    
    SEARCH FOCUS:
    - 2025/2026 Admission updates, post-UTME dates, and merit lists.
    - Resumption dates, academic calendars, and matriculation/convocation news.
    - Strike updates (ASUU, NASU, SSANU, COEASU) and negotiations.
    - Scholarship announcements, bursary awards, and student loan scheme updates.
    - New campus infrastructure, changes in management, or significant academic achievements.
    
    EXCLUDE THESE TITLES: ${excludeTitles.slice(0, 10).join(', ')}
    
    STRICT REQUIREMENTS:
    - Only use official university portals (.edu.ng), government portals (.gov.ng), or highly reputable Nigerian news outlets.
    - You MUST find the original publication date/timestamp for each item.
    
    RETURN AS JSON: [{title, summary, institution, originalUrl, imageUrl, publishedAt}].
    publishedAt must be in ISO format (YYYY-MM-DDTHH:mm:ssZ) reflecting the actual release date of the news.
  `;

  try {
    const response = await callWithRetry(async () => {
      return await ai.models.generateContent({
        model: 'gemini-3-pro-preview', // Upgraded for more complex search grounding
        contents: prompt,
        config: { tools: [{ googleSearch: {} }], responseMimeType: "application/json" }
      });
    });

    const discoveredNews: any[] = JSON.parse(response.text || "[]");
    const newItems = discoveredNews.map((item, idx) => {
      const pubDate = item.publishedAt ? new Date(item.publishedAt) : new Date();
      const timestamp = pubDate.getTime();
      
      return {
        id: `news-${item.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${timestamp}`,
        title: item.title,
        summary: item.summary,
        timestamp: timestamp,
        date: pubDate.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }),
        institution: item.institution || "Campus Update",
        imageUrl: item.imageUrl && item.imageUrl.startsWith('http') ? item.imageUrl : getFallbackImageUrl(item.institution || "", idx),
        sources: [{ title: "Source Bulletin", uri: item.originalUrl || "#" }],
      };
    });

    if (newItems.length > 0) {
      await storageService.saveNewsItems(newItems);
    }
    
    return newItems;
  } catch (error: any) {
    console.error("Discovery error:", error);
    return [];
  }
};

export const verifyNewsItem = async (newsItem: NewsItem): Promise<VerificationReport> => {
  const cachedReport = await storageService.getStory(newsItem.id);
  if (cachedReport) return cachedReport;

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    Journalistic Fact-Check and In-depth Article for: "${newsItem.title}".
    This news was published on ${newsItem.date}.
    Write a 600-word, high-quality article for Nigerian students. 
    Focus on impact, dates, and requirements.
    Include Markdown headers (# Article Title).
    Return JSON: {content, reasoning, factChecks: [{claim, status, evidence}]}
  `;
  
  try {
    const response = await callWithRetry(async () => {
      return await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: { tools: [{ googleSearch: {} }], responseMimeType: "application/json" }
      });
    });

    const report: VerificationReport = JSON.parse(response.text || "{}");
    await storageService.saveStory(newsItem, report);
    return report;
  } catch (error: any) {
    return { 
      content: "Verification system busy. Please check the official source directly via the link below.", 
      reasoning: "Quota stabilization active.", 
      factChecks: [] 
    };
  }
};

export const generateStoriesBatch = async (items: {id: string, title: string, rawHtml: string, url: string, website: string}[]): Promise<any[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Batch process these ${items.length} news leads into full student articles. JSON format required.`;

  try {
    const response = await callWithRetry(async () => {
      return await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });
    });
    return JSON.parse(response.text || "[]");
  } catch (error: any) {
    return [];
  }
};
