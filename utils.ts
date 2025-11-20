import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getUserId(): string | null {
  return localStorage.getItem("phra_ai_user_id");
}

// Local Storage Keys
const STORAGE_KEYS = {
  subscription: "phra_subscription",
  chatHistory: "phra_ประวัติ",
  travelLogs: "phra_การเดินทาง", 
  reviews: "phra_รีวิว"
} as const;

// Type definitions for stored data
export interface StoredSubscription {
  status: "free" | "unlimited";
  expiryDate?: string;
  startDate?: string;
}

export interface StoredChatMessage {
  id: string;
  content: string;
  isAi: boolean;
  sessionId: string;
  timestamp: string;
}

export interface StoredChatSession {
  sessionId: string;
  title: string;
  summary?: string;
  messageCount: number;
  lastMessage?: string;
  createdAt: string;
  updatedAt: string;
  messages: StoredChatMessage[];
}

export interface StoredTravelLog {
  id: string;
  sessionId: string;
  type: "meditation" | "reflection" | "teaching" | "practice";
  title: string;
  description?: string;
  duration?: number;
  mood?: "peaceful" | "focused" | "grateful" | "contemplative" | "joyful" | "struggling";
  insights?: string;
  createdAt: string;
}

export interface StoredReview {
  id: string;
  sessionId: string;
  rating: number;
  reviewText: string;
  reviewerName?: string;
  isAnonymous: boolean;
  isPublic: boolean;
  createdAt: string;
}

// Subscription Storage Functions
export function getStoredSubscription(): StoredSubscription {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.subscription);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error("Error loading subscription data:", error);
  }
  return { status: "free" }; // Default value
}

export function setStoredSubscription(subscription: StoredSubscription): void {
  try {
    localStorage.setItem(STORAGE_KEYS.subscription, JSON.stringify(subscription));
  } catch (error) {
    console.error("Error saving subscription data:", error);
  }
}

// Chat History Storage Functions
export function getStoredChatHistory(): StoredChatSession[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.chatHistory);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error("Error loading chat history:", error);
  }
  return []; // Default empty array
}

export function setStoredChatHistory(sessions: StoredChatSession[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.chatHistory, JSON.stringify(sessions));
  } catch (error) {
    console.error("Error saving chat history:", error);
  }
}

export function addChatSession(session: StoredChatSession): void {
  const history = getStoredChatHistory();
  const existingIndex = history.findIndex(s => s.sessionId === session.sessionId);
  
  if (existingIndex >= 0) {
    history[existingIndex] = session;
  } else {
    history.unshift(session); // Add newest at the beginning
  }
  
  // Keep only the most recent 50 sessions
  const trimmedHistory = history.slice(0, 50);
  setStoredChatHistory(trimmedHistory);
}

export function getChatSession(sessionId: string): StoredChatSession | undefined {
  const history = getStoredChatHistory();
  return history.find(session => session.sessionId === sessionId);
}

export function addMessageToSession(sessionId: string, message: StoredChatMessage): void {
  let session = getChatSession(sessionId);
  
  if (!session) {
    session = {
      sessionId,
      title: message.content.slice(0, 50) + "...",
      messageCount: 0,
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }
  
  session.messages.push(message);
  session.messageCount = session.messages.length;
  session.lastMessage = message.content;
  session.updatedAt = new Date().toISOString();
  
  // Generate summary from the first user message and AI response
  if (session.messages.length >= 2 && !session.summary) {
    const firstUserMsg = session.messages.find(m => !m.isAi);
    const firstAiMsg = session.messages.find(m => m.isAi);
    if (firstUserMsg && firstAiMsg) {
      session.summary = `${firstUserMsg.content.slice(0, 50)}... → ${firstAiMsg.content.slice(0, 100)}...`;
    }
  }
  
  addChatSession(session);
}

// Travel Logs Storage Functions
export function getStoredTravelLogs(): StoredTravelLog[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.travelLogs);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error("Error loading travel logs:", error);
  }
  return []; // Default empty array
}

export function setStoredTravelLogs(logs: StoredTravelLog[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.travelLogs, JSON.stringify(logs));
  } catch (error) {
    console.error("Error saving travel logs:", error);
  }
}

export function addTravelLog(log: StoredTravelLog): void {
  const logs = getStoredTravelLogs();
  logs.unshift(log); // Add newest at the beginning
  
  // Keep only the most recent 100 logs
  const trimmedLogs = logs.slice(0, 100);
  setStoredTravelLogs(trimmedLogs);
}

// Reviews Storage Functions
export function getStoredReviews(): StoredReview[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.reviews);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error("Error loading reviews:", error);
  }
  return []; // Default empty array
}

export function setStoredReviews(reviews: StoredReview[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews));
  } catch (error) {
    console.error("Error saving reviews:", error);
  }
}

export function addReview(review: StoredReview): void {
  const reviews = getStoredReviews();
  reviews.unshift(review); // Add newest at the beginning
  
  // Keep only the most recent 200 reviews
  const trimmedReviews = reviews.slice(0, 200);
  setStoredReviews(trimmedReviews);
}

// Utility function to clear all stored data (for testing or reset)
export function clearAllStoredData(): void {
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
}

// Initialize data on first load
export function initializeStoredData(): void {
  // This function can be called on app startup to ensure all data is properly initialized
  getStoredSubscription();
  getStoredChatHistory();
  getStoredTravelLogs();
  getStoredReviews();
}
