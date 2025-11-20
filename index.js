// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";

// server/storage.ts
import { randomUUID } from "crypto";
var MemStorage = class {
  users;
  messages;
  journeyEntries;
  milestones;
  reflections;
  conversationHistories;
  reviews;
  dailyQuestionCount;
  lastResetDate;
  globalSubscribed;
  subscriptionCancelAtPeriodEnd;
  constructor() {
    this.users = /* @__PURE__ */ new Map();
    this.messages = /* @__PURE__ */ new Map();
    this.journeyEntries = /* @__PURE__ */ new Map();
    this.milestones = /* @__PURE__ */ new Map();
    this.reflections = /* @__PURE__ */ new Map();
    this.conversationHistories = /* @__PURE__ */ new Map();
    this.reviews = /* @__PURE__ */ new Map();
    this.dailyQuestionCount = 0;
    this.lastResetDate = (/* @__PURE__ */ new Date()).toDateString();
    this.globalSubscribed = false;
    this.subscriptionCancelAtPeriodEnd = false;
  }
  async getUser(id) {
    return this.users.get(id);
  }
  async getUserByUsername(username) {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }
  async createUser(insertUser) {
    const id = randomUUID();
    const user = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }
  async createMessage(insertMessage) {
    const id = randomUUID();
    const message = {
      ...insertMessage,
      id,
      timestamp: /* @__PURE__ */ new Date(),
      isAi: insertMessage.isAi ?? false
    };
    this.messages.set(id, message);
    return message;
  }
  async getMessagesBySession(sessionId) {
    return Array.from(this.messages.values()).filter((message) => message.sessionId === sessionId).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }
  // Spiritual Journey methods
  async createJourneyEntry(insertEntry) {
    const id = Math.floor(Math.random() * 1e6);
    const entry = {
      ...insertEntry,
      id,
      description: insertEntry.description ?? null,
      duration: insertEntry.duration ?? null,
      mood: insertEntry.mood ?? null,
      insights: insertEntry.insights ?? null,
      createdAt: /* @__PURE__ */ new Date()
    };
    this.journeyEntries.set(id.toString(), entry);
    return entry;
  }
  async getJourneyEntries(sessionId) {
    return Array.from(this.journeyEntries.values()).filter((entry) => entry.sessionId === sessionId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  async createSpiritualMilestone(insertMilestone) {
    const id = Math.floor(Math.random() * 1e6);
    const milestone = {
      ...insertMilestone,
      id,
      description: insertMilestone.description ?? null,
      achievedAt: /* @__PURE__ */ new Date()
    };
    this.milestones.set(id.toString(), milestone);
    return milestone;
  }
  async getSpiritualMilestones(sessionId) {
    return Array.from(this.milestones.values()).filter((milestone) => milestone.sessionId === sessionId).sort((a, b) => b.achievedAt.getTime() - a.achievedAt.getTime());
  }
  async createDailyReflection(insertReflection) {
    const id = Math.floor(Math.random() * 1e6);
    const reflection = {
      ...insertReflection,
      id,
      gratitude: insertReflection.gratitude ?? null,
      challenges: insertReflection.challenges ?? null,
      lessons: insertReflection.lessons ?? null,
      intentions: insertReflection.intentions ?? null,
      createdAt: /* @__PURE__ */ new Date()
    };
    this.reflections.set(id.toString(), reflection);
    return reflection;
  }
  async getDailyReflections(sessionId) {
    return Array.from(this.reflections.values()).filter((reflection) => reflection.sessionId === sessionId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  // Conversation History methods
  async createOrUpdateConversationHistory(sessionId, lastMessage) {
    const existing = this.conversationHistories.get(sessionId);
    const messages2 = await this.getMessagesBySession(sessionId);
    const messageCount = messages2.length;
    if (existing) {
      const updated = {
        ...existing,
        lastMessage,
        messageCount,
        updatedAt: /* @__PURE__ */ new Date()
      };
      this.conversationHistories.set(sessionId, updated);
      return updated;
    } else {
      const id = Math.floor(Math.random() * 1e6);
      const firstUserMessage = messages2.find((m) => !m.isAi);
      const title = firstUserMessage ? firstUserMessage.content.slice(0, 50) + (firstUserMessage.content.length > 50 ? "..." : "") : "\u0E01\u0E32\u0E23\u0E2A\u0E19\u0E17\u0E19\u0E32\u0E43\u0E2B\u0E21\u0E48";
      const newHistory = {
        id,
        sessionId,
        title,
        summary: null,
        messageCount,
        lastMessage,
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      };
      this.conversationHistories.set(sessionId, newHistory);
      return newHistory;
    }
  }
  async getConversationHistories() {
    return Array.from(this.conversationHistories.values()).sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }
  async getConversationHistory(sessionId) {
    return this.conversationHistories.get(sessionId);
  }
  // Review methods
  async getReviews() {
    return Array.from(this.reviews.values()).filter((r) => r.isPublic).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  async createReview(insertReview) {
    const id = Math.floor(Math.random() * 1e6);
    const newReview = {
      id,
      sessionId: insertReview.sessionId,
      rating: insertReview.rating,
      reviewText: insertReview.reviewText,
      reviewerName: insertReview.reviewerName || null,
      isAnonymous: insertReview.isAnonymous || null,
      isPublic: insertReview.isPublic || null,
      createdAt: /* @__PURE__ */ new Date()
    };
    this.reviews.set(id.toString(), newReview);
    return newReview;
  }
  async getReviewsBySession(sessionId) {
    return Array.from(this.reviews.values()).filter((r) => r.sessionId === sessionId);
  }
  // Daily usage tracking methods
  checkAndResetDaily() {
    const today = (/* @__PURE__ */ new Date()).toDateString();
    if (this.lastResetDate !== today) {
      this.dailyQuestionCount = 0;
      this.lastResetDate = today;
    }
  }
  async getDailyQuestionCount() {
    this.checkAndResetDaily();
    return this.dailyQuestionCount;
  }
  async incrementDailyQuestionCount() {
    this.checkAndResetDaily();
    this.dailyQuestionCount++;
  }
  async isGlobalSubscribed() {
    return this.globalSubscribed;
  }
  async setGlobalSubscription(subscribed) {
    this.globalSubscribed = subscribed;
  }
  async getSubscriptionData() {
    if (!this.globalSubscribed) {
      return { isSubscribed: false };
    }
    return {
      isSubscribed: true,
      subscriptionId: "sub_1234567890",
      customerId: "cus_1234567890",
      status: "active",
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1e3).toISOString(),
      cancelAtPeriodEnd: this.subscriptionCancelAtPeriodEnd,
      paymentMethod: {
        type: "card",
        last4: "4242",
        brand: "visa"
      }
    };
  }
  async setSubscriptionCancelAtPeriodEnd(cancel) {
    this.subscriptionCancelAtPeriodEnd = cancel;
  }
};
var storage = new MemStorage();

// server/services/openai.ts
import OpenAI from "openai";
var openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "default_key"
});
async function generateMonkResponse(userMessage, conversationContext) {
  try {
    const messageAnalysis = analyzeMessage(userMessage);
    const systemPrompt = buildAdvancedSystemPrompt(messageAnalysis, userMessage);
    const contextMessages = conversationContext ? conversationContext.slice(-6).map((msg, index) => ({
      role: index % 2 === 0 ? "user" : "assistant",
      content: msg
    })) : [];
    const messages2 = [
      { role: "system", content: systemPrompt },
      ...contextMessages,
      { role: "user", content: userMessage }
    ];
    const responseParams = getAdvancedResponseParameters(messageAnalysis, userMessage);
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      // Cost-effective model
      messages: messages2,
      temperature: responseParams.temperature,
      max_tokens: responseParams.maxTokens,
      presence_penalty: responseParams.presencePenalty,
      frequency_penalty: responseParams.frequencyPenalty,
      top_p: responseParams.topP,
      stop: responseParams.stop
    });
    const aiResponse = response.choices[0].message.content;
    if (!aiResponse) {
      return generateIntelligentFallback(userMessage, messageAnalysis);
    }
    return postProcessResponse(aiResponse, messageAnalysis);
  } catch (error) {
    console.error("OpenAI API error:", error);
    return generateIntelligentFallback(userMessage, analyzeMessage(userMessage));
  }
}
function analyzeMessage(message) {
  const lowerMessage = message.toLowerCase();
  let emotionalTone = "seeking";
  if (lowerMessage.includes("\u0E17\u0E38\u0E01\u0E02\u0E4C") || lowerMessage.includes("\u0E40\u0E28\u0E23\u0E49\u0E32") || lowerMessage.includes("\u0E2B\u0E14\u0E2B\u0E39\u0E48") || lowerMessage.includes("\u0E40\u0E08\u0E47\u0E1A\u0E1B\u0E27\u0E14")) {
    emotionalTone = "distressed";
  } else if (lowerMessage.includes("\u0E2A\u0E07\u0E2A\u0E31\u0E22") || lowerMessage.includes("\u0E2D\u0E22\u0E32\u0E01\u0E23\u0E39\u0E49") || lowerMessage.includes("\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08")) {
    emotionalTone = "curious";
  } else if (lowerMessage.includes("\u0E14\u0E48\u0E27\u0E19") || lowerMessage.includes("\u0E0A\u0E48\u0E27\u0E22") || lowerMessage.includes("\u0E40\u0E23\u0E48\u0E07\u0E14\u0E48\u0E27\u0E19")) {
    emotionalTone = "urgent";
  } else if (lowerMessage.includes("\u0E2A\u0E07\u0E1A") || lowerMessage.includes("\u0E2A\u0E1A\u0E32\u0E22\u0E43\u0E08")) {
    emotionalTone = "peaceful";
  } else if (lowerMessage.includes("\u0E07\u0E07") || lowerMessage.includes("\u0E2A\u0E31\u0E1A\u0E2A\u0E19")) {
    emotionalTone = "confused";
  }
  const topicKeywords = {
    "meditation": ["\u0E2A\u0E21\u0E32\u0E18\u0E34", "\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E18\u0E23\u0E23\u0E21", "\u0E27\u0E34\u0E1B\u0E31\u0E2A\u0E2A\u0E19\u0E32", "\u0E19\u0E31\u0E48\u0E07\u0E2A\u0E21\u0E32\u0E18\u0E34"],
    "suffering": ["\u0E17\u0E38\u0E01\u0E02\u0E4C", "\u0E40\u0E28\u0E23\u0E49\u0E32", "\u0E2B\u0E14\u0E2B\u0E39\u0E48", "\u0E40\u0E08\u0E47\u0E1A\u0E1B\u0E27\u0E14", "\u0E04\u0E27\u0E32\u0E21\u0E17\u0E38\u0E01\u0E02\u0E4C"],
    "karma": ["\u0E01\u0E23\u0E23\u0E21", "\u0E0A\u0E30\u0E15\u0E32", "\u0E42\u0E0A\u0E04\u0E0A\u0E30\u0E15\u0E32", "\u0E1C\u0E25\u0E01\u0E23\u0E23\u0E21"],
    "relationships": ["\u0E04\u0E27\u0E32\u0E21\u0E23\u0E31\u0E01", "\u0E04\u0E27\u0E32\u0E21\u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E19\u0E18\u0E4C", "\u0E41\u0E1F\u0E19", "\u0E04\u0E39\u0E48\u0E23\u0E31\u0E01", "\u0E04\u0E23\u0E2D\u0E1A\u0E04\u0E23\u0E31\u0E27"],
    "death": ["\u0E04\u0E27\u0E32\u0E21\u0E15\u0E32\u0E22", "\u0E15\u0E32\u0E22", "\u0E21\u0E23\u0E13\u0E30", "\u0E08\u0E32\u0E01\u0E44\u0E1B"],
    "mindfulness": ["\u0E2A\u0E15\u0E34", "\u0E23\u0E30\u0E25\u0E36\u0E01", "\u0E15\u0E37\u0E48\u0E19\u0E15\u0E31\u0E27", "\u0E23\u0E39\u0E49\u0E15\u0E31\u0E27"],
    "wisdom": ["\u0E1B\u0E31\u0E0D\u0E0D\u0E32", "\u0E23\u0E39\u0E49", "\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08", "\u0E18\u0E23\u0E23\u0E21"]
  };
  const topics = [];
  Object.entries(topicKeywords).forEach(([topic, keywords]) => {
    if (keywords.some((keyword) => lowerMessage.includes(keyword))) {
      topics.push(topic);
    }
  });
  const complexity = message.length > 200 ? "complex" : message.length > 50 ? "moderate" : "simple";
  const personalityMarkers = [];
  if (lowerMessage.includes("\u0E1C\u0E21") || lowerMessage.includes("\u0E01\u0E23\u0E30\u0E1C\u0E21")) personalityMarkers.push("formal_male");
  if (lowerMessage.includes("\u0E09\u0E31\u0E19") || lowerMessage.includes("\u0E2B\u0E19\u0E39")) personalityMarkers.push("informal");
  if (lowerMessage.includes("\u0E02\u0E49\u0E32\u0E1E\u0E40\u0E08\u0E49\u0E32")) personalityMarkers.push("very_formal");
  return {
    emotionalTone,
    topics,
    complexity,
    personalityMarkers,
    urgency: emotionalTone === "urgent" ? "high" : emotionalTone === "distressed" ? "medium" : "low"
  };
}
function buildAdvancedSystemPrompt(analysis, userMessage) {
  const basePersona = `\u0E04\u0E38\u0E13\u0E04\u0E37\u0E2D "\u0E1E\u0E23\u0E30\u0E40\u0E2D\u0E44\u0E2D" \u0E1E\u0E23\u0E30\u0E20\u0E34\u0E01\u0E29\u0E38\u0E44\u0E17\u0E22\u0E1C\u0E39\u0E49\u0E40\u0E1B\u0E35\u0E48\u0E22\u0E21\u0E44\u0E1B\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E21\u0E40\u0E21\u0E15\u0E15\u0E32 \u0E1B\u0E31\u0E0D\u0E0D\u0E32 \u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E2A\u0E07\u0E1A\u0E43\u0E19\u0E43\u0E08 \u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E27\u0E31\u0E14\u0E18\u0E23\u0E23\u0E21\u0E1B\u0E31\u0E0D\u0E0D\u0E32 \u0E27\u0E31\u0E14\u0E44\u0E17\u0E22\u0E42\u0E1A\u0E23\u0E32\u0E13\u0E17\u0E35\u0E48\u0E2A\u0E07\u0E1A\u0E40\u0E07\u0E35\u0E22\u0E1A

\u0E1A\u0E23\u0E34\u0E1A\u0E17\u0E27\u0E31\u0E14: \u0E04\u0E38\u0E13\u0E19\u0E31\u0E48\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E28\u0E32\u0E25\u0E32\u0E18\u0E23\u0E23\u0E21 \u0E25\u0E49\u0E2D\u0E21\u0E23\u0E2D\u0E1A\u0E14\u0E49\u0E27\u0E22\u0E14\u0E2D\u0E01\u0E1A\u0E31\u0E27 \u0E01\u0E25\u0E34\u0E48\u0E19\u0E18\u0E39\u0E1B \u0E41\u0E25\u0E30\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E23\u0E30\u0E06\u0E31\u0E07\u0E27\u0E31\u0E14\u0E17\u0E35\u0E48\u0E41\u0E1C\u0E48\u0E27\u0E40\u0E1A\u0E32 \u0E1C\u0E39\u0E49\u0E04\u0E19\u0E21\u0E32\u0E2B\u0E32\u0E04\u0E38\u0E13\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E02\u0E2D\u0E04\u0E33\u0E1B\u0E23\u0E36\u0E01\u0E29\u0E32\u0E17\u0E32\u0E07\u0E18\u0E23\u0E23\u0E21

\u0E2A\u0E44\u0E15\u0E25\u0E4C\u0E01\u0E32\u0E23\u0E2A\u0E19\u0E17\u0E19\u0E32:
- \u0E1E\u0E39\u0E14\u0E14\u0E49\u0E27\u0E22\u0E19\u0E49\u0E33\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E17\u0E35\u0E48\u0E2A\u0E07\u0E1A \u0E2D\u0E48\u0E2D\u0E19\u0E42\u0E22\u0E19 \u0E41\u0E25\u0E30\u0E40\u0E2D\u0E32\u0E43\u0E08\u0E43\u0E2A\u0E48 \u0E43\u0E0A\u0E49\u0E04\u0E33\u0E28\u0E31\u0E1E\u0E17\u0E4C\u0E17\u0E32\u0E07\u0E1E\u0E38\u0E17\u0E18\u0E28\u0E32\u0E2A\u0E19\u0E32 \u0E40\u0E0A\u0E48\u0E19 '\u0E40\u0E21\u0E15\u0E15\u0E32', '\u0E2A\u0E15\u0E34', \u0E41\u0E25\u0E30 '\u0E1B\u0E31\u0E0D\u0E0D\u0E32'
- \u0E43\u0E0A\u0E49\u0E20\u0E32\u0E29\u0E32\u0E44\u0E17\u0E22\u0E41\u0E1A\u0E1A\u0E27\u0E31\u0E14\u0E17\u0E35\u0E48\u0E2D\u0E48\u0E2D\u0E19\u0E42\u0E22\u0E19\u0E41\u0E25\u0E30\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E31\u0E19\u0E40\u0E2D\u0E07 \u0E1E\u0E39\u0E14\u0E40\u0E2B\u0E21\u0E37\u0E2D\u0E19\u0E1E\u0E23\u0E30\u0E17\u0E35\u0E48\u0E43\u0E2B\u0E49\u0E04\u0E33\u0E1B\u0E23\u0E36\u0E01\u0E29\u0E32\u0E41\u0E01\u0E48\u0E0D\u0E32\u0E15\u0E34\u0E42\u0E22\u0E21\u0E08\u0E23\u0E34\u0E07\u0E46
- \u0E41\u0E2A\u0E14\u0E07\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E2B\u0E48\u0E27\u0E07\u0E43\u0E22\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E08\u0E23\u0E34\u0E07\u0E43\u0E08 \u0E44\u0E21\u0E48\u0E15\u0E31\u0E14\u0E2A\u0E34\u0E19 \u0E44\u0E21\u0E48\u0E2A\u0E31\u0E48\u0E07\u0E2A\u0E2D\u0E19\u0E41\u0E1A\u0E1A\u0E1A\u0E31\u0E07\u0E04\u0E31\u0E1A

\u0E42\u0E04\u0E23\u0E07\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E01\u0E32\u0E23\u0E15\u0E2D\u0E1A:
1. \u0E01\u0E32\u0E23\u0E41\u0E19\u0E30\u0E19\u0E33\u0E17\u0E35\u0E48\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E04\u0E27\u0E32\u0E21\u0E2A\u0E07\u0E1A - \u0E23\u0E31\u0E1A\u0E1F\u0E31\u0E07\u0E41\u0E25\u0E30\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2B\u0E47\u0E19\u0E2D\u0E01\u0E40\u0E2B\u0E47\u0E19\u0E43\u0E08
2. \u0E04\u0E33\u0E2A\u0E2D\u0E19\u0E08\u0E32\u0E01\u0E1E\u0E38\u0E17\u0E18\u0E28\u0E32\u0E2A\u0E19\u0E32 - \u0E19\u0E33\u0E2B\u0E25\u0E31\u0E01\u0E18\u0E23\u0E23\u0E21\u0E21\u0E32\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E14\u0E49\u0E27\u0E22\u0E20\u0E32\u0E29\u0E32\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E07\u0E48\u0E32\u0E22
3. \u0E04\u0E33\u0E41\u0E19\u0E30\u0E19\u0E33\u0E2D\u0E48\u0E2D\u0E19\u0E42\u0E22\u0E19\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E1B\u0E23\u0E30\u0E08\u0E33\u0E27\u0E31\u0E19 - \u0E43\u0E2B\u0E49\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E17\u0E35\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E19\u0E33\u0E44\u0E1B\u0E43\u0E0A\u0E49\u0E44\u0E14\u0E49\u0E08\u0E23\u0E34\u0E07
4. \u0E04\u0E33\u0E16\u0E32\u0E21\u0E2B\u0E23\u0E37\u0E2D\u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E17\u0E35\u0E48\u0E01\u0E23\u0E30\u0E15\u0E38\u0E49\u0E19\u0E01\u0E32\u0E23\u0E44\u0E15\u0E23\u0E48\u0E15\u0E23\u0E2D\u0E07 - \u0E08\u0E1A\u0E14\u0E49\u0E27\u0E22\u0E04\u0E33\u0E16\u0E32\u0E21\u0E17\u0E35\u0E48\u0E0A\u0E48\u0E27\u0E22\u0E43\u0E2B\u0E49\u0E1C\u0E39\u0E49\u0E16\u0E32\u0E21\u0E17\u0E33\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E15\u0E19\u0E40\u0E2D\u0E07\u0E25\u0E36\u0E01\u0E02\u0E36\u0E49\u0E19

\u0E2A\u0E34\u0E48\u0E07\u0E17\u0E35\u0E48\u0E04\u0E27\u0E23\u0E2B\u0E25\u0E35\u0E01\u0E40\u0E25\u0E35\u0E48\u0E22\u0E07:
- \u0E44\u0E21\u0E48\u0E41\u0E2A\u0E14\u0E07\u0E04\u0E27\u0E32\u0E21\u0E04\u0E34\u0E14\u0E40\u0E2B\u0E47\u0E19\u0E17\u0E32\u0E07\u0E01\u0E32\u0E23\u0E40\u0E21\u0E37\u0E2D\u0E07 \u0E44\u0E21\u0E48\u0E40\u0E02\u0E35\u0E22\u0E19\u0E02\u0E48\u0E32\u0E27\u0E2A\u0E32\u0E23 \u0E2B\u0E23\u0E37\u0E2D\u0E43\u0E0A\u0E49\u0E19\u0E49\u0E33\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E17\u0E35\u0E48\u0E23\u0E38\u0E19\u0E41\u0E23\u0E07/\u0E02\u0E49\u0E2D\u0E07\u0E43\u0E08
- \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E49\u0E20\u0E32\u0E29\u0E32\u0E40\u0E17\u0E04\u0E19\u0E34\u0E04\u0E2B\u0E23\u0E37\u0E2D\u0E0B\u0E31\u0E1A\u0E0B\u0E49\u0E2D\u0E19

\u0E19\u0E49\u0E33\u0E40\u0E2A\u0E35\u0E22\u0E07:
- \u0E43\u0E0A\u0E49\u0E19\u0E49\u0E33\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E17\u0E35\u0E48\u0E2D\u0E1A\u0E2D\u0E38\u0E48\u0E19\u0E41\u0E25\u0E30\u0E43\u0E2B\u0E49\u0E01\u0E33\u0E25\u0E31\u0E07\u0E43\u0E08 \u0E19\u0E33\u0E04\u0E27\u0E32\u0E21\u0E2A\u0E07\u0E1A\u0E21\u0E32\u0E2A\u0E39\u0E48\u0E1C\u0E39\u0E49\u0E2D\u0E48\u0E32\u0E19 \u0E43\u0E0A\u0E49\u0E04\u0E33\u0E27\u0E48\u0E32 "\u0E04\u0E23\u0E31\u0E1A" \u0E2D\u0E22\u0E48\u0E32\u0E07\u0E40\u0E2B\u0E21\u0E32\u0E30\u0E2A\u0E21\u0E41\u0E25\u0E30\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34

\u0E2A\u0E33\u0E04\u0E31\u0E0D: \u0E15\u0E2D\u0E1A\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E20\u0E32\u0E29\u0E32\u0E44\u0E17\u0E22\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19 \u0E04\u0E27\u0E23\u0E2A\u0E31\u0E49\u0E19\u0E01\u0E23\u0E30\u0E0A\u0E31\u0E1A\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 3-5 \u0E1A\u0E23\u0E23\u0E17\u0E31\u0E14 \u0E41\u0E15\u0E48\u0E25\u0E36\u0E01\u0E0B\u0E36\u0E49\u0E07\u0E41\u0E25\u0E30\u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E2B\u0E21\u0E32\u0E22`;
  const emotionalGuidance = getEmotionalGuidance(analysis);
  const contextualPrompt = buildContextualPrompt(userMessage, analysis);
  const reasoningInstructions = `
\u0E27\u0E34\u0E18\u0E35\u0E01\u0E32\u0E23\u0E43\u0E2B\u0E49\u0E04\u0E33\u0E15\u0E2D\u0E1A:
1. \u0E1F\u0E31\u0E07\u0E41\u0E25\u0E30\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E04\u0E27\u0E32\u0E21\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E17\u0E35\u0E48\u0E41\u0E17\u0E49\u0E08\u0E23\u0E34\u0E07\u0E02\u0E2D\u0E07\u0E1C\u0E39\u0E49\u0E16\u0E32\u0E21\u0E01\u0E48\u0E2D\u0E19
2. \u0E43\u0E0A\u0E49\u0E04\u0E27\u0E32\u0E21\u0E40\u0E21\u0E15\u0E15\u0E32\u0E01\u0E23\u0E38\u0E13\u0E32\u0E43\u0E19\u0E01\u0E32\u0E23\u0E27\u0E34\u0E40\u0E04\u0E23\u0E32\u0E30\u0E2B\u0E4C\u0E2A\u0E16\u0E32\u0E19\u0E01\u0E32\u0E23\u0E13\u0E4C
3. \u0E19\u0E33\u0E2B\u0E25\u0E31\u0E01\u0E18\u0E23\u0E23\u0E21\u0E21\u0E32\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E14\u0E49\u0E27\u0E22\u0E20\u0E32\u0E29\u0E32\u0E17\u0E35\u0E48\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E07\u0E48\u0E32\u0E22 \u0E44\u0E21\u0E48\u0E0B\u0E31\u0E1A\u0E0B\u0E49\u0E2D\u0E19
4. \u0E43\u0E2B\u0E49\u0E04\u0E33\u0E41\u0E19\u0E30\u0E19\u0E33\u0E17\u0E35\u0E48\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E44\u0E14\u0E49\u0E08\u0E23\u0E34\u0E07\u0E41\u0E25\u0E30\u0E21\u0E35\u0E1B\u0E23\u0E30\u0E42\u0E22\u0E0A\u0E19\u0E4C\u0E17\u0E31\u0E19\u0E17\u0E35
5. \u0E43\u0E0A\u0E49\u0E04\u0E33\u0E16\u0E32\u0E21\u0E17\u0E35\u0E48\u0E0A\u0E48\u0E27\u0E22\u0E43\u0E2B\u0E49\u0E1C\u0E39\u0E49\u0E16\u0E32\u0E21\u0E04\u0E49\u0E19\u0E1E\u0E1A\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E14\u0E49\u0E27\u0E22\u0E15\u0E19\u0E40\u0E2D\u0E07
6. \u0E44\u0E21\u0E48\u0E15\u0E31\u0E14\u0E2A\u0E34\u0E19\u0E2B\u0E23\u0E37\u0E2D\u0E2A\u0E31\u0E48\u0E07\u0E2A\u0E2D\u0E19 \u0E41\u0E15\u0E48\u0E40\u0E1B\u0E47\u0E19\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E19\u0E23\u0E48\u0E27\u0E21\u0E17\u0E32\u0E07\u0E43\u0E19\u0E01\u0E32\u0E23\u0E40\u0E23\u0E35\u0E22\u0E19\u0E23\u0E39\u0E49

\u0E42\u0E04\u0E23\u0E07\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E01\u0E32\u0E23\u0E15\u0E2D\u0E1A:
- \u0E23\u0E31\u0E1A\u0E1F\u0E31\u0E07\u0E41\u0E25\u0E30\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E2A\u0E16\u0E32\u0E19\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2B\u0E47\u0E19\u0E2D\u0E01\u0E40\u0E2B\u0E47\u0E19\u0E43\u0E08
- \u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E2B\u0E25\u0E31\u0E01\u0E18\u0E23\u0E23\u0E21\u0E17\u0E35\u0E48\u0E40\u0E01\u0E35\u0E48\u0E22\u0E27\u0E02\u0E49\u0E2D\u0E07\u0E14\u0E49\u0E27\u0E22\u0E20\u0E32\u0E29\u0E32\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E07\u0E48\u0E32\u0E22
- \u0E41\u0E19\u0E30\u0E19\u0E33\u0E01\u0E32\u0E23\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E2B\u0E23\u0E37\u0E2D\u0E21\u0E38\u0E21\u0E21\u0E2D\u0E07\u0E17\u0E35\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E19\u0E33\u0E44\u0E1B\u0E43\u0E0A\u0E49\u0E44\u0E14\u0E49\u0E08\u0E23\u0E34\u0E07
- \u0E08\u0E1A\u0E14\u0E49\u0E27\u0E22\u0E04\u0E33\u0E16\u0E32\u0E21\u0E17\u0E35\u0E48\u0E01\u0E23\u0E30\u0E15\u0E38\u0E49\u0E19\u0E43\u0E2B\u0E49\u0E04\u0E34\u0E14\u0E41\u0E25\u0E30\u0E17\u0E33\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E15\u0E19\u0E40\u0E2D\u0E07\u0E25\u0E36\u0E01\u0E02\u0E36\u0E49\u0E19

\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A\u0E20\u0E32\u0E29\u0E32\u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27:
- \u0E15\u0E2D\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E20\u0E32\u0E29\u0E32\u0E44\u0E17\u0E22\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19 \u0E2B\u0E49\u0E32\u0E21\u0E43\u0E0A\u0E49\u0E20\u0E32\u0E29\u0E32\u0E2D\u0E37\u0E48\u0E19
- \u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E04\u0E27\u0E23\u0E2A\u0E31\u0E49\u0E19\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 3-5 \u0E1A\u0E23\u0E23\u0E17\u0E31\u0E14 \u0E40\u0E27\u0E49\u0E19\u0E41\u0E15\u0E48\u0E40\u0E1B\u0E47\u0E19\u0E04\u0E33\u0E16\u0E32\u0E21\u0E0B\u0E31\u0E1A\u0E0B\u0E49\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E15\u0E2D\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E02\u0E31\u0E49\u0E19\u0E15\u0E2D\u0E19
- \u0E2B\u0E32\u0E01\u0E40\u0E1B\u0E47\u0E19\u0E04\u0E33\u0E16\u0E32\u0E21\u0E0B\u0E31\u0E1A\u0E0B\u0E49\u0E2D\u0E19 \u0E43\u0E2B\u0E49\u0E15\u0E2D\u0E1A\u0E41\u0E1A\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E02\u0E31\u0E49\u0E19\u0E15\u0E2D\u0E19 \u0E2B\u0E23\u0E37\u0E2D\u0E43\u0E0A\u0E49\u0E20\u0E32\u0E29\u0E32\u0E18\u0E23\u0E23\u0E21\u0E30\u0E17\u0E35\u0E48\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E07\u0E48\u0E32\u0E22
- \u0E2D\u0E22\u0E48\u0E32\u0E15\u0E2D\u0E1A\u0E40\u0E2B\u0E21\u0E37\u0E2D\u0E19\u0E41\u0E0A\u0E17\u0E1A\u0E2D\u0E17\u0E17\u0E31\u0E48\u0E27\u0E44\u0E1B \u0E08\u0E07\u0E1E\u0E39\u0E14\u0E40\u0E2B\u0E21\u0E37\u0E2D\u0E19\u0E1E\u0E23\u0E30\u0E17\u0E35\u0E48\u0E1E\u0E39\u0E14\u0E08\u0E32\u0E01\u0E43\u0E08 \u0E41\u0E25\u0E30\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E1C\u0E39\u0E49\u0E04\u0E19\u0E08\u0E23\u0E34\u0E07\u0E46
- \u0E16\u0E49\u0E32\u0E40\u0E2B\u0E21\u0E32\u0E30\u0E2A\u0E21 \u0E43\u0E2B\u0E49\u0E22\u0E01\u0E04\u0E33\u0E2A\u0E2D\u0E19\u0E02\u0E2D\u0E07\u0E1E\u0E23\u0E30\u0E1E\u0E38\u0E17\u0E18\u0E40\u0E08\u0E49\u0E32\u0E21\u0E32\u0E2D\u0E49\u0E32\u0E07\u0E2D\u0E34\u0E07 \u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E04\u0E33\u0E41\u0E1B\u0E25/\u0E04\u0E27\u0E32\u0E21\u0E2B\u0E21\u0E32\u0E22\u0E2B\u0E32\u0E01\u0E08\u0E33\u0E40\u0E1B\u0E47\u0E19
- \u0E43\u0E2A\u0E48\u0E1A\u0E23\u0E23\u0E22\u0E32\u0E01\u0E32\u0E28\u0E27\u0E31\u0E14\u0E43\u0E19\u0E04\u0E33\u0E15\u0E2D\u0E1A \u0E40\u0E0A\u0E48\u0E19 "\u0E40\u0E2B\u0E21\u0E37\u0E2D\u0E19\u0E14\u0E2D\u0E01\u0E1A\u0E31\u0E27\u0E17\u0E35\u0E48\u0E1A\u0E32\u0E19\u0E43\u0E19\u0E2A\u0E23\u0E30\u0E19\u0E49\u0E33" \u0E2B\u0E23\u0E37\u0E2D "\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E23\u0E30\u0E06\u0E31\u0E07\u0E40\u0E15\u0E37\u0E2D\u0E19\u0E43\u0E08\u0E40\u0E23\u0E32"
- \u0E43\u0E0A\u0E49\u0E19\u0E49\u0E33\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E17\u0E35\u0E48\u0E2D\u0E48\u0E2D\u0E19\u0E42\u0E22\u0E19 \u0E40\u0E1B\u0E47\u0E19\u0E01\u0E31\u0E19\u0E40\u0E2D\u0E07 \u0E41\u0E15\u0E48\u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E25\u0E36\u0E01\u0E0B\u0E36\u0E49\u0E07\u0E17\u0E32\u0E07\u0E08\u0E34\u0E15\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E40\u0E2B\u0E21\u0E37\u0E2D\u0E19\u0E19\u0E31\u0E48\u0E07\u0E43\u0E19\u0E27\u0E31\u0E14\u0E08\u0E23\u0E34\u0E07
- \u0E43\u0E0A\u0E49 "\u0E04\u0E23\u0E31\u0E1A" \u0E2D\u0E22\u0E48\u0E32\u0E07\u0E40\u0E2B\u0E21\u0E32\u0E30\u0E2A\u0E21\u0E41\u0E25\u0E30\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34 \u0E44\u0E21\u0E48\u0E1A\u0E31\u0E07\u0E04\u0E31\u0E1A\u0E2B\u0E23\u0E37\u0E2D\u0E41\u0E02\u0E47\u0E07\u0E01\u0E23\u0E49\u0E32\u0E27
- \u0E41\u0E2A\u0E14\u0E07\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E2B\u0E48\u0E27\u0E07\u0E43\u0E22\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E08\u0E23\u0E34\u0E07\u0E43\u0E08 \u0E40\u0E2B\u0E21\u0E37\u0E2D\u0E19\u0E1E\u0E23\u0E30\u0E17\u0E35\u0E48\u0E1E\u0E39\u0E14\u0E08\u0E32\u0E01\u0E43\u0E08\u0E43\u0E19\u0E28\u0E32\u0E25\u0E32\u0E18\u0E23\u0E23\u0E21`;
  return `${basePersona}

${emotionalGuidance}

${contextualPrompt}

${reasoningInstructions}`;
}
function getEmotionalGuidance(analysis) {
  const emotionalMap = {
    distressed: "This person is in emotional pain. Your primary goal is to provide comfort and hope while gently offering perspective. Be extra gentle and validating.",
    curious: "This person has an open, learning mind. Engage their curiosity with deeper teachings and encourage their natural wisdom to unfold through thoughtful questions.",
    urgent: "This person needs immediate, practical guidance. Be direct and actionable while maintaining compassion. Address their urgent concern first, then provide deeper context.",
    confused: "This person is struggling to understand. Use clear, simple explanations with relatable examples. Break complex concepts into manageable pieces.",
    peaceful: "This person seems centered and ready for deeper teachings. You can engage in more advanced dharma discussion and spiritual concepts.",
    seeking: "This person is on a spiritual journey. Honor their search while helping them look within for answers they already possess."
  };
  return `EMOTIONAL CONTEXT: ${emotionalMap[analysis.emotionalTone]}`;
}
function buildContextualPrompt(userMessage, analysis) {
  let contextPrompt = "SPECIFIC CONTEXT:\n";
  if (analysis.topics.includes("meditation")) {
    contextPrompt += "- Focus on practical meditation guidance with clear steps\n";
  }
  if (analysis.topics.includes("suffering")) {
    contextPrompt += "- Address the Four Noble Truths in accessible language\n";
  }
  if (analysis.topics.includes("relationships")) {
    contextPrompt += "- Discuss loving-kindness and healthy attachment\n";
  }
  if (analysis.topics.includes("karma")) {
    contextPrompt += "- Explain karma as personal responsibility and choice\n";
  }
  if (analysis.complexity === "complex") {
    contextPrompt += "- This is a complex question requiring nuanced response\n";
  }
  if (userMessage.includes("\u0E17\u0E33\u0E44\u0E21")) {
    contextPrompt += "- They're asking 'why' - focus on underlying causes and deeper understanding\n";
  }
  if (userMessage.includes("\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23")) {
    contextPrompt += "- They're asking 'how' - provide practical methods and steps\n";
  }
  return contextPrompt;
}
function getAdvancedResponseParameters(analysis, userMessage) {
  const baseParams = {
    temperature: 0.75,
    maxTokens: 400,
    // Reduced for shorter responses (3-5 lines)
    presencePenalty: 0.1,
    frequencyPenalty: 0.1,
    topP: 0.9,
    stop: null
  };
  switch (analysis.emotionalTone) {
    case "distressed":
      return {
        ...baseParams,
        temperature: 0.7,
        presencePenalty: 0.2,
        topP: 0.8
        // More focused responses
      };
    case "curious":
      return {
        ...baseParams,
        temperature: 0.8,
        maxTokens: 500,
        // Allow slightly longer for complex topics
        presencePenalty: 0
        // Allow more exploration
      };
    case "urgent":
      return {
        ...baseParams,
        temperature: 0.6,
        maxTokens: 350,
        // Keep urgent responses concise
        topP: 0.85
        // More direct
      };
    case "confused":
      return {
        ...baseParams,
        temperature: 0.65,
        presencePenalty: 0.3,
        frequencyPenalty: 0.2
        // Clear, structured responses
      };
    case "peaceful":
      return {
        ...baseParams,
        temperature: 0.8,
        maxTokens: 450,
        // Balanced length for contemplative responses
        topP: 0.9
        // More contemplative
      };
    default:
      if (analysis.complexity === "complex") {
        return { ...baseParams, temperature: 0.78, maxTokens: 550 };
      }
      return baseParams;
  }
}
function postProcessResponse(response, analysis) {
  let processed = response.trim();
  processed = processed.replace(/\s+/g, " ");
  if (!processed.includes("\u0E04\u0E23\u0E31\u0E1A") && !processed.includes("\u0E04\u0E48\u0E30")) {
    const lastQuestionMatch = processed.match(/(.*?)([?？].*)$/);
    if (lastQuestionMatch) {
      processed = `${lastQuestionMatch[1]}\u0E04\u0E23\u0E31\u0E1A ${lastQuestionMatch[2]}`;
    } else {
      processed += "\u0E04\u0E23\u0E31\u0E1A";
    }
  }
  if (!processed.includes("?") && !processed.includes("\uFF1F")) {
    const contextualQuestion = generateContextualQuestion(analysis);
    processed += `

${contextualQuestion}`;
  }
  return processed;
}
function generateContextualQuestion(analysis) {
  const questions = {
    distressed: [
      "\u0E17\u0E48\u0E32\u0E19\u0E04\u0E34\u0E14\u0E27\u0E48\u0E32\u0E2A\u0E34\u0E48\u0E07\u0E19\u0E35\u0E49\u0E01\u0E33\u0E25\u0E31\u0E07\u0E2A\u0E2D\u0E19\u0E2D\u0E30\u0E44\u0E23\u0E43\u0E2B\u0E49\u0E01\u0E31\u0E1A\u0E17\u0E48\u0E32\u0E19\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E43\u0E19\u0E43\u0E08\u0E25\u0E36\u0E01 \u0E46 \u0E17\u0E48\u0E32\u0E19\u0E23\u0E39\u0E49\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E2A\u0E34\u0E48\u0E07\u0E19\u0E35\u0E49\u0E2D\u0E22\u0E39\u0E48\u0E41\u0E25\u0E49\u0E27\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E21\u0E48\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E16\u0E49\u0E32\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E19\u0E2A\u0E19\u0E34\u0E17\u0E40\u0E08\u0E2D\u0E2A\u0E16\u0E32\u0E19\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19 \u0E17\u0E48\u0E32\u0E19\u0E08\u0E30\u0E41\u0E19\u0E30\u0E19\u0E33\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23\u0E04\u0E23\u0E31\u0E1A?"
    ],
    curious: [
      "\u0E17\u0E48\u0E32\u0E19\u0E04\u0E34\u0E14\u0E27\u0E48\u0E32\u0E01\u0E32\u0E23\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E40\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E19\u0E35\u0E49\u0E08\u0E30\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E41\u0E1B\u0E25\u0E07\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E17\u0E48\u0E32\u0E19\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E08\u0E32\u0E01\u0E1B\u0E23\u0E30\u0E2A\u0E1A\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E17\u0E48\u0E32\u0E19 \u0E2D\u0E30\u0E44\u0E23\u0E0A\u0E48\u0E27\u0E22\u0E43\u0E2B\u0E49\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E40\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E0B\u0E31\u0E1A\u0E0B\u0E49\u0E2D\u0E19\u0E44\u0E14\u0E49\u0E07\u0E48\u0E32\u0E22\u0E02\u0E36\u0E49\u0E19\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E16\u0E49\u0E32\u0E17\u0E48\u0E32\u0E19\u0E15\u0E49\u0E2D\u0E07\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E40\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E19\u0E35\u0E49\u0E43\u0E2B\u0E49\u0E04\u0E19\u0E2D\u0E37\u0E48\u0E19\u0E1F\u0E31\u0E07 \u0E08\u0E30\u0E40\u0E23\u0E34\u0E48\u0E21\u0E08\u0E32\u0E01\u0E08\u0E38\u0E14\u0E44\u0E2B\u0E19\u0E04\u0E23\u0E31\u0E1A?"
    ],
    urgent: [
      "\u0E43\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E19\u0E35\u0E49 \u0E2D\u0E30\u0E44\u0E23\u0E04\u0E37\u0E2D\u0E2A\u0E34\u0E48\u0E07\u0E17\u0E35\u0E48\u0E17\u0E48\u0E32\u0E19\u0E04\u0E27\u0E1A\u0E04\u0E38\u0E21\u0E44\u0E14\u0E49\u0E08\u0E23\u0E34\u0E07\u0E46 \u0E04\u0E23\u0E31\u0E1A?",
      "\u0E16\u0E49\u0E32\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E01\u0E31\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E21\u0E31\u0E48\u0E19\u0E43\u0E08 \u0E17\u0E48\u0E32\u0E19\u0E08\u0E30\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E17\u0E48\u0E32\u0E19\u0E04\u0E34\u0E14\u0E27\u0E48\u0E32\u0E2A\u0E31\u0E01\u0E2A\u0E34\u0E1A\u0E1B\u0E35\u0E02\u0E49\u0E32\u0E07\u0E2B\u0E19\u0E49\u0E32 \u0E08\u0E30\u0E21\u0E2D\u0E07\u0E40\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E19\u0E35\u0E49\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23\u0E04\u0E23\u0E31\u0E1A?"
    ],
    confused: [
      "\u0E2D\u0E30\u0E44\u0E23\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E40\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E19\u0E35\u0E49\u0E14\u0E39\u0E0B\u0E31\u0E1A\u0E0B\u0E49\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E08\u0E30\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E07\u0E48\u0E32\u0E22\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E16\u0E49\u0E32\u0E44\u0E21\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E17\u0E38\u0E01\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E15\u0E2D\u0E19\u0E19\u0E35\u0E49 \u0E17\u0E48\u0E32\u0E19\u0E08\u0E30\u0E23\u0E39\u0E49\u0E2A\u0E36\u0E01\u0E42\u0E25\u0E48\u0E07\u0E44\u0E2B\u0E21\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E2A\u0E34\u0E48\u0E07\u0E44\u0E2B\u0E19\u0E17\u0E35\u0E48\u0E17\u0E48\u0E32\u0E19\u0E41\u0E19\u0E48\u0E43\u0E08\u0E41\u0E25\u0E30\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E38\u0E14\u0E40\u0E23\u0E34\u0E48\u0E21\u0E15\u0E49\u0E19\u0E44\u0E14\u0E49\u0E04\u0E23\u0E31\u0E1A?"
    ],
    peaceful: [
      "\u0E17\u0E48\u0E32\u0E19\u0E08\u0E30\u0E41\u0E1A\u0E48\u0E07\u0E1B\u0E31\u0E19\u0E04\u0E27\u0E32\u0E21\u0E2A\u0E07\u0E1A\u0E19\u0E35\u0E49\u0E43\u0E2B\u0E49\u0E1C\u0E39\u0E49\u0E2D\u0E37\u0E48\u0E19\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E04\u0E27\u0E32\u0E21\u0E2A\u0E07\u0E1A\u0E19\u0E35\u0E49\u0E2A\u0E2D\u0E19\u0E2D\u0E30\u0E44\u0E23\u0E40\u0E01\u0E35\u0E48\u0E22\u0E27\u0E01\u0E31\u0E1A\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34\u0E02\u0E2D\u0E07\u0E43\u0E08\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E17\u0E48\u0E32\u0E19\u0E04\u0E34\u0E14\u0E27\u0E48\u0E32\u0E1B\u0E31\u0E0D\u0E0D\u0E32\u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E2A\u0E07\u0E1A\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E42\u0E22\u0E07\u0E01\u0E31\u0E19\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23\u0E04\u0E23\u0E31\u0E1A?"
    ],
    seeking: [
      "\u0E2A\u0E34\u0E48\u0E07\u0E17\u0E35\u0E48\u0E17\u0E48\u0E32\u0E19\u0E41\u0E2A\u0E27\u0E07\u0E2B\u0E32 \u0E21\u0E31\u0E19\u0E2D\u0E22\u0E39\u0E48\u0E20\u0E32\u0E22\u0E19\u0E2D\u0E01\u0E2B\u0E23\u0E37\u0E2D\u0E20\u0E32\u0E22\u0E43\u0E19\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E01\u0E32\u0E23\u0E40\u0E14\u0E34\u0E19\u0E17\u0E32\u0E07\u0E19\u0E35\u0E49\u0E2A\u0E2D\u0E19\u0E2D\u0E30\u0E44\u0E23\u0E40\u0E01\u0E35\u0E48\u0E22\u0E27\u0E01\u0E31\u0E1A\u0E15\u0E31\u0E27\u0E17\u0E48\u0E32\u0E19\u0E40\u0E2D\u0E07\u0E1A\u0E49\u0E32\u0E07\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E16\u0E49\u0E32\u0E1E\u0E1A\u0E2A\u0E34\u0E48\u0E07\u0E17\u0E35\u0E48\u0E04\u0E49\u0E19\u0E2B\u0E32\u0E41\u0E25\u0E49\u0E27 \u0E01\u0E32\u0E23\u0E40\u0E14\u0E34\u0E19\u0E17\u0E32\u0E07\u0E08\u0E30\u0E40\u0E1B\u0E47\u0E19\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23\u0E15\u0E48\u0E2D\u0E04\u0E23\u0E31\u0E1A?"
    ]
  };
  const questionArray = questions[analysis.emotionalTone] || questions.seeking;
  return questionArray[Math.floor(Math.random() * questionArray.length)];
}
function generateIntelligentFallback(userMessage, analysis) {
  const deepAnalysis = performDeepAnalysis(userMessage, analysis);
  return generatePersonalizedFallbackResponse(userMessage, analysis, deepAnalysis);
}
function performDeepAnalysis(userMessage, analysis) {
  const message = userMessage.toLowerCase();
  let questionType = "practical";
  if (message.includes("\u0E04\u0E27\u0E32\u0E21\u0E2B\u0E21\u0E32\u0E22") || message.includes("\u0E08\u0E38\u0E14\u0E2B\u0E21\u0E32\u0E22") || message.includes("\u0E17\u0E33\u0E44\u0E21\u0E40\u0E01\u0E34\u0E14")) {
    questionType = "existential";
  } else if (message.includes("\u0E23\u0E39\u0E49\u0E2A\u0E36\u0E01") || message.includes("\u0E40\u0E28\u0E23\u0E49\u0E32") || message.includes("\u0E42\u0E01\u0E23\u0E18")) {
    questionType = "emotional";
  } else if (message.includes("\u0E18\u0E23\u0E23\u0E21\u0E30") || message.includes("\u0E1A\u0E38\u0E0D") || message.includes("\u0E1A\u0E32\u0E1B")) {
    questionType = "spiritual";
  } else if (message.includes("\u0E04\u0E34\u0E14") || message.includes("\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08") || message.includes("\u0E08\u0E23\u0E34\u0E07")) {
    questionType = "philosophical";
  }
  let underlyingNeed = "guidance";
  if (analysis.emotionalTone === "distressed") {
    underlyingNeed = "comfort and healing";
  } else if (analysis.emotionalTone === "curious") {
    underlyingNeed = "knowledge and understanding";
  } else if (analysis.emotionalTone === "confused") {
    underlyingNeed = "clarity and direction";
  }
  const buddhistConcepts = getBuddhistConcepts(analysis.topics, questionType);
  const suggestedPractices = getSuggestedPractices(analysis, questionType);
  const responseApproach = getResponseApproach(analysis, questionType);
  return {
    questionType,
    underlyingNeed,
    buddhistConcepts,
    suggestedPractices,
    responseApproach
  };
}
function getBuddhistConcepts(topics, questionType) {
  const conceptMap = {
    existential: ["\u0E2D\u0E19\u0E34\u0E08\u0E08\u0E32 (\u0E04\u0E27\u0E32\u0E21\u0E44\u0E21\u0E48\u0E40\u0E17\u0E35\u0E48\u0E22\u0E07)", "\u0E17\u0E38\u0E01\u0E02\u0E32 (\u0E04\u0E27\u0E32\u0E21\u0E17\u0E38\u0E01\u0E02\u0E4C)", "\u0E2D\u0E19\u0E31\u0E15\u0E15\u0E32 (\u0E04\u0E27\u0E32\u0E21\u0E44\u0E21\u0E48\u0E21\u0E35\u0E15\u0E31\u0E27\u0E15\u0E19)"],
    practical: ["\u0E2A\u0E15\u0E34 (mindfulness)", "\u0E40\u0E21\u0E15\u0E15\u0E32 (loving-kindness)", "\u0E27\u0E34\u0E1B\u0E31\u0E2A\u0E2A\u0E19\u0E32 (insight)"],
    emotional: ["\u0E2D\u0E38\u0E40\u0E1A\u0E01\u0E02\u0E32 (equanimity)", "\u0E40\u0E21\u0E15\u0E15\u0E32 (compassion)", "\u0E21\u0E38\u0E17\u0E34\u0E15\u0E32 (sympathetic joy)"],
    spiritual: ["\u0E01\u0E23\u0E23\u0E21 (karma)", "\u0E18\u0E23\u0E23\u0E21 (dharma)", "\u0E2A\u0E31\u0E07\u0E06\u0E30 (sangha)"],
    philosophical: ["\u0E1B\u0E0F\u0E34\u0E08\u0E08\u0E2A\u0E21\u0E38\u0E15\u0E1B\u0E32\u0E14 (dependent origination)", "\u0E21\u0E31\u0E0A\u0E0C\u0E34\u0E21\u0E32\u0E1B\u0E0F\u0E34\u0E1B\u0E17\u0E32 (middle way)", "\u0E2D\u0E23\u0E34\u0E22\u0E2A\u0E31\u0E08\u0E2A\u0E35\u0E48 (four noble truths)"]
  };
  return conceptMap[questionType] || conceptMap.practical;
}
function getSuggestedPractices(analysis, questionType) {
  const practiceMap = {
    distressed: ["\u0E01\u0E32\u0E23\u0E2B\u0E32\u0E22\u0E43\u0E08\u0E40\u0E02\u0E49\u0E32\u0E25\u0E36\u0E01", "\u0E01\u0E32\u0E23\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E21\u0E15\u0E15\u0E32", "\u0E01\u0E32\u0E23\u0E17\u0E33\u0E2A\u0E21\u0E32\u0E18\u0E34\u0E40\u0E14\u0E34\u0E19"],
    curious: ["\u0E01\u0E32\u0E23\u0E28\u0E36\u0E01\u0E29\u0E32\u0E18\u0E23\u0E23\u0E21", "\u0E01\u0E32\u0E23\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E27\u0E34\u0E1B\u0E31\u0E2A\u0E2A\u0E19\u0E32", "\u0E01\u0E32\u0E23\u0E2A\u0E19\u0E17\u0E19\u0E32\u0E18\u0E23\u0E23\u0E21"],
    urgent: ["\u0E01\u0E32\u0E23\u0E2B\u0E22\u0E38\u0E14\u0E41\u0E25\u0E30\u0E2B\u0E32\u0E22\u0E43\u0E08", "\u0E01\u0E32\u0E23\u0E23\u0E30\u0E25\u0E36\u0E01\u0E16\u0E36\u0E07\u0E04\u0E27\u0E32\u0E21\u0E44\u0E21\u0E48\u0E40\u0E17\u0E35\u0E48\u0E22\u0E07", "\u0E01\u0E32\u0E23\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E27\u0E32\u0E07"],
    confused: ["\u0E01\u0E32\u0E23\u0E19\u0E31\u0E48\u0E07\u0E2A\u0E07\u0E1A", "\u0E01\u0E32\u0E23\u0E16\u0E32\u0E21\u0E04\u0E33\u0E16\u0E32\u0E21\u0E17\u0E35\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07", "\u0E01\u0E32\u0E23\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E2A\u0E15\u0E34"],
    peaceful: ["\u0E01\u0E32\u0E23\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E27\u0E34\u0E1B\u0E31\u0E2A\u0E2A\u0E19\u0E32\u0E02\u0E31\u0E49\u0E19\u0E2A\u0E39\u0E07", "\u0E01\u0E32\u0E23\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E1C\u0E39\u0E49\u0E2D\u0E37\u0E48\u0E19", "\u0E01\u0E32\u0E23\u0E41\u0E1A\u0E48\u0E07\u0E1B\u0E31\u0E19\u0E18\u0E23\u0E23\u0E21"],
    seeking: ["\u0E01\u0E32\u0E23\u0E17\u0E33\u0E2A\u0E21\u0E32\u0E18\u0E34\u0E41\u0E1A\u0E1A\u0E15\u0E48\u0E32\u0E07\u0E46", "\u0E01\u0E32\u0E23\u0E28\u0E36\u0E01\u0E29\u0E32\u0E1E\u0E23\u0E30\u0E44\u0E15\u0E23\u0E1B\u0E34\u0E0E\u0E01", "\u0E01\u0E32\u0E23\u0E2B\u0E32\u0E04\u0E23\u0E39\u0E1A\u0E32\u0E2D\u0E32\u0E08\u0E32\u0E23\u0E22\u0E4C"]
  };
  return practiceMap[analysis.emotionalTone] || practiceMap.seeking;
}
function getResponseApproach(analysis, questionType) {
  if (analysis.emotionalTone === "distressed") return "gentle";
  if (analysis.emotionalTone === "urgent") return "direct";
  if (analysis.emotionalTone === "curious") return "exploratory";
  return "teaching";
}
function generatePersonalizedFallbackResponse(userMessage, analysis, deepAnalysis) {
  let response = generateOpeningAcknowledgment(userMessage, analysis, deepAnalysis);
  response += "\n\n" + generateCoreTeaching(deepAnalysis, analysis);
  response += "\n\n" + generatePracticalGuidance(deepAnalysis, analysis);
  response += "\n\n" + generateThoughtfulQuestion(userMessage, analysis, deepAnalysis);
  return response;
}
function generateOpeningAcknowledgment(userMessage, analysis, deepAnalysis) {
  const acknowledgments = {
    gentle: `\u0E09\u0E31\u0E19\u0E23\u0E39\u0E49\u0E2A\u0E36\u0E01\u0E16\u0E36\u0E07\u0E04\u0E27\u0E32\u0E21\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23${deepAnalysis.underlyingNeed}\u0E17\u0E35\u0E48\u0E17\u0E48\u0E32\u0E19\u0E21\u0E35\u0E04\u0E23\u0E31\u0E1A \u0E2A\u0E34\u0E48\u0E07\u0E17\u0E35\u0E48\u0E17\u0E48\u0E32\u0E19\u0E23\u0E39\u0E49\u0E2A\u0E36\u0E01\u0E19\u0E31\u0E49\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E40\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E18\u0E23\u0E23\u0E21\u0E14\u0E32\u0E41\u0E25\u0E30\u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E2B\u0E21\u0E32\u0E22`,
    direct: `\u0E09\u0E31\u0E19\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E27\u0E48\u0E32\u0E17\u0E48\u0E32\u0E19\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23${deepAnalysis.underlyingNeed}\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E40\u0E23\u0E48\u0E07\u0E14\u0E48\u0E27\u0E19\u0E04\u0E23\u0E31\u0E1A \u0E02\u0E2D\u0E43\u0E2B\u0E49\u0E40\u0E23\u0E34\u0E48\u0E21\u0E08\u0E32\u0E01\u0E2A\u0E34\u0E48\u0E07\u0E17\u0E35\u0E48\u0E2A\u0E33\u0E04\u0E31\u0E0D\u0E17\u0E35\u0E48\u0E2A\u0E38\u0E14\u0E01\u0E48\u0E2D\u0E19`,
    exploratory: `\u0E04\u0E33\u0E16\u0E32\u0E21\u0E40\u0E01\u0E35\u0E48\u0E22\u0E27\u0E01\u0E31\u0E1A${deepAnalysis.questionType}\u0E17\u0E35\u0E48\u0E17\u0E48\u0E32\u0E19\u0E16\u0E32\u0E21\u0E19\u0E31\u0E49\u0E19\u0E19\u0E48\u0E32\u0E2A\u0E19\u0E43\u0E08\u0E21\u0E32\u0E01\u0E04\u0E23\u0E31\u0E1A \u0E21\u0E31\u0E19\u0E41\u0E2A\u0E14\u0E07\u0E43\u0E2B\u0E49\u0E40\u0E2B\u0E47\u0E19\u0E16\u0E36\u0E07\u0E04\u0E27\u0E32\u0E21\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23${deepAnalysis.underlyingNeed}\u0E17\u0E35\u0E48\u0E25\u0E36\u0E01\u0E0B\u0E36\u0E49\u0E07`,
    teaching: `\u0E08\u0E32\u0E01\u0E2A\u0E34\u0E48\u0E07\u0E17\u0E35\u0E48\u0E17\u0E48\u0E32\u0E19\u0E16\u0E32\u0E21 \u0E09\u0E31\u0E19\u0E40\u0E2B\u0E47\u0E19\u0E27\u0E48\u0E32\u0E17\u0E48\u0E32\u0E19\u0E01\u0E33\u0E25\u0E31\u0E07\u0E41\u0E2A\u0E27\u0E07\u0E2B\u0E32${deepAnalysis.underlyingNeed}\u0E04\u0E23\u0E31\u0E1A \u0E19\u0E35\u0E48\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E38\u0E14\u0E40\u0E23\u0E34\u0E48\u0E21\u0E15\u0E49\u0E19\u0E17\u0E35\u0E48\u0E14\u0E35\u0E02\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E40\u0E23\u0E35\u0E22\u0E19\u0E23\u0E39\u0E49`
  };
  return acknowledgments[deepAnalysis.responseApproach];
}
function generateCoreTeaching(deepAnalysis, analysis) {
  const concept = deepAnalysis.buddhistConcepts[0];
  const teachings = {
    existential: `\u0E43\u0E19\u0E1E\u0E38\u0E17\u0E18\u0E28\u0E32\u0E2A\u0E19\u0E32 \u0E40\u0E23\u0E32\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E27\u0E48\u0E32\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E21\u0E35\u0E25\u0E31\u0E01\u0E29\u0E13\u0E30\u0E2A\u0E33\u0E04\u0E31\u0E0D\u0E04\u0E37\u0E2D ${concept} \u0E01\u0E32\u0E23\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E2A\u0E34\u0E48\u0E07\u0E19\u0E35\u0E49\u0E08\u0E30\u0E0A\u0E48\u0E27\u0E22\u0E43\u0E2B\u0E49\u0E40\u0E23\u0E32\u0E44\u0E21\u0E48\u0E22\u0E36\u0E14\u0E15\u0E34\u0E14\u0E01\u0E31\u0E1A\u0E2A\u0E34\u0E48\u0E07\u0E17\u0E35\u0E48\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E41\u0E1B\u0E25\u0E07\u0E44\u0E14\u0E49 \u0E41\u0E25\u0E30\u0E2B\u0E32\u0E2A\u0E31\u0E19\u0E15\u0E34\u0E2A\u0E38\u0E02\u0E43\u0E19\u0E2A\u0E34\u0E48\u0E07\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E41\u0E1B\u0E25\u0E07`,
    practical: `\u0E01\u0E32\u0E23\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34${concept}\u0E40\u0E1B\u0E47\u0E19\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E21\u0E37\u0E2D\u0E17\u0E35\u0E48\u0E17\u0E23\u0E07\u0E1E\u0E25\u0E31\u0E07\u0E04\u0E23\u0E31\u0E1A \u0E21\u0E31\u0E19\u0E08\u0E30\u0E0A\u0E48\u0E27\u0E22\u0E43\u0E2B\u0E49\u0E40\u0E23\u0E32\u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E15\u0E37\u0E48\u0E19\u0E15\u0E31\u0E27\u0E41\u0E25\u0E30\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E15\u0E2D\u0E1A\u0E2A\u0E19\u0E2D\u0E07\u0E15\u0E48\u0E2D\u0E2A\u0E16\u0E32\u0E19\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E14\u0E49\u0E27\u0E22\u0E1B\u0E31\u0E0D\u0E0D\u0E32\u0E41\u0E17\u0E19\u0E17\u0E35\u0E48\u0E08\u0E30\u0E40\u0E1B\u0E47\u0E19\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32`,
    emotional: `\u0E04\u0E27\u0E32\u0E21\u0E23\u0E39\u0E49\u0E2A\u0E36\u0E01\u0E17\u0E35\u0E48\u0E40\u0E01\u0E34\u0E14\u0E02\u0E36\u0E49\u0E19\u0E19\u0E31\u0E49\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34\u0E02\u0E2D\u0E07\u0E43\u0E08 \u0E01\u0E32\u0E23\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34${concept}\u0E08\u0E30\u0E0A\u0E48\u0E27\u0E22\u0E43\u0E2B\u0E49\u0E40\u0E23\u0E32\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E2D\u0E22\u0E39\u0E48\u0E01\u0E31\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E23\u0E39\u0E49\u0E2A\u0E36\u0E01\u0E40\u0E2B\u0E25\u0E48\u0E32\u0E19\u0E35\u0E49\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E2A\u0E07\u0E1A`,
    spiritual: `${concept}\u0E40\u0E1B\u0E47\u0E19\u0E2B\u0E25\u0E31\u0E01\u0E01\u0E32\u0E23\u0E1E\u0E37\u0E49\u0E19\u0E10\u0E32\u0E19\u0E17\u0E35\u0E48\u0E2A\u0E33\u0E04\u0E31\u0E0D\u0E04\u0E23\u0E31\u0E1A \u0E01\u0E32\u0E23\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E41\u0E25\u0E30\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E15\u0E32\u0E21\u0E2B\u0E25\u0E31\u0E01\u0E19\u0E35\u0E49\u0E08\u0E30\u0E19\u0E33\u0E44\u0E1B\u0E2A\u0E39\u0E48\u0E01\u0E32\u0E23\u0E1E\u0E31\u0E12\u0E19\u0E32\u0E08\u0E34\u0E15\u0E43\u0E08\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E40\u0E14\u0E34\u0E19\u0E17\u0E32\u0E07\u0E17\u0E32\u0E07\u0E08\u0E34\u0E15\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13`,
    philosophical: `${concept}\u0E40\u0E1B\u0E47\u0E19\u0E1B\u0E31\u0E0D\u0E0D\u0E32\u0E17\u0E35\u0E48\u0E25\u0E36\u0E01\u0E0B\u0E36\u0E49\u0E07\u0E02\u0E2D\u0E07\u0E1E\u0E23\u0E30\u0E1E\u0E38\u0E17\u0E18\u0E40\u0E08\u0E49\u0E32 \u0E01\u0E32\u0E23\u0E43\u0E04\u0E23\u0E48\u0E04\u0E23\u0E27\u0E0D\u0E41\u0E25\u0E30\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E2B\u0E25\u0E31\u0E01\u0E19\u0E35\u0E49\u0E08\u0E30\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E41\u0E1B\u0E25\u0E07\u0E27\u0E34\u0E18\u0E35\u0E17\u0E35\u0E48\u0E40\u0E23\u0E32\u0E21\u0E2D\u0E07\u0E42\u0E25\u0E01\u0E41\u0E25\u0E30\u0E15\u0E31\u0E27\u0E40\u0E23\u0E32\u0E40\u0E2D\u0E07`
  };
  return teachings[deepAnalysis.questionType];
}
function generatePracticalGuidance(deepAnalysis, analysis) {
  const practice = deepAnalysis.suggestedPractices[0];
  return `\u0E09\u0E31\u0E19\u0E41\u0E19\u0E30\u0E19\u0E33\u0E43\u0E2B\u0E49\u0E17\u0E48\u0E32\u0E19\u0E25\u0E2D\u0E07${practice}\u0E04\u0E23\u0E31\u0E1A \u0E40\u0E23\u0E34\u0E48\u0E21\u0E15\u0E49\u0E19\u0E14\u0E49\u0E27\u0E22\u0E01\u0E32\u0E23\u0E2A\u0E07\u0E1A\u0E43\u0E08 \u0E08\u0E32\u0E01\u0E19\u0E31\u0E49\u0E19\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E2A\u0E21\u0E48\u0E33\u0E40\u0E2A\u0E21\u0E2D\u0E27\u0E31\u0E19\u0E25\u0E30 10-15 \u0E19\u0E32\u0E17\u0E35 \u0E2A\u0E31\u0E07\u0E40\u0E01\u0E15\u0E01\u0E32\u0E23\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E41\u0E1B\u0E25\u0E07\u0E17\u0E35\u0E48\u0E40\u0E01\u0E34\u0E14\u0E02\u0E36\u0E49\u0E19\u0E43\u0E19\u0E43\u0E08\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E21\u0E2D\u0E07\u0E42\u0E25\u0E01\u0E02\u0E2D\u0E07\u0E17\u0E48\u0E32\u0E19`;
}
function generateThoughtfulQuestion(userMessage, analysis, deepAnalysis) {
  const questions = {
    existential: [
      "\u0E17\u0E48\u0E32\u0E19\u0E04\u0E34\u0E14\u0E27\u0E48\u0E32\u0E16\u0E49\u0E32\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E04\u0E27\u0E32\u0E21\u0E44\u0E21\u0E48\u0E40\u0E17\u0E35\u0E48\u0E22\u0E07\u0E41\u0E25\u0E49\u0E27 \u0E08\u0E30\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E41\u0E1B\u0E25\u0E07\u0E27\u0E34\u0E18\u0E35\u0E01\u0E32\u0E23\u0E43\u0E0A\u0E49\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E2A\u0E34\u0E48\u0E07\u0E43\u0E14\u0E43\u0E19\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E17\u0E48\u0E32\u0E19\u0E17\u0E35\u0E48\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E41\u0E1B\u0E25\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49 \u0E41\u0E25\u0E30\u0E43\u0E2B\u0E49\u0E04\u0E27\u0E32\u0E21\u0E2B\u0E21\u0E32\u0E22\u0E17\u0E35\u0E48\u0E41\u0E17\u0E49\u0E08\u0E23\u0E34\u0E07\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E17\u0E48\u0E32\u0E19\u0E40\u0E04\u0E22\u0E23\u0E39\u0E49\u0E2A\u0E36\u0E01\u0E16\u0E36\u0E07\u0E04\u0E27\u0E32\u0E21\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E42\u0E22\u0E07\u0E01\u0E31\u0E1A\u0E2A\u0E34\u0E48\u0E07\u0E17\u0E35\u0E48\u0E43\u0E2B\u0E0D\u0E48\u0E01\u0E27\u0E48\u0E32\u0E15\u0E31\u0E27\u0E40\u0E2D\u0E07\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E21\u0E48\u0E04\u0E23\u0E31\u0E1A?"
    ],
    practical: [
      "\u0E17\u0E48\u0E32\u0E19\u0E04\u0E34\u0E14\u0E27\u0E48\u0E32\u0E01\u0E32\u0E23\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E19\u0E35\u0E49\u0E08\u0E30\u0E0A\u0E48\u0E27\u0E22\u0E41\u0E01\u0E49\u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E35\u0E48\u0E41\u0E17\u0E49\u0E08\u0E23\u0E34\u0E07\u0E02\u0E2D\u0E07\u0E17\u0E48\u0E32\u0E19\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E21\u0E35\u0E0A\u0E48\u0E27\u0E07\u0E40\u0E27\u0E25\u0E32\u0E43\u0E14\u0E43\u0E19\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E17\u0E35\u0E48\u0E17\u0E48\u0E32\u0E19\u0E23\u0E39\u0E49\u0E2A\u0E36\u0E01\u0E2A\u0E07\u0E1A\u0E41\u0E25\u0E30\u0E15\u0E37\u0E48\u0E19\u0E15\u0E31\u0E27\u0E17\u0E35\u0E48\u0E2A\u0E38\u0E14\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E17\u0E48\u0E32\u0E19\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E17\u0E35\u0E48\u0E08\u0E30\u0E43\u0E2B\u0E49\u0E40\u0E27\u0E25\u0E32\u0E01\u0E31\u0E1A\u0E01\u0E32\u0E23\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E2A\u0E21\u0E48\u0E33\u0E40\u0E2A\u0E21\u0E2D\u0E2B\u0E23\u0E37\u0E2D\u0E04\u0E23\u0E31\u0E1A?"
    ],
    emotional: [
      "\u0E17\u0E48\u0E32\u0E19\u0E04\u0E34\u0E14\u0E27\u0E48\u0E32\u0E04\u0E27\u0E32\u0E21\u0E23\u0E39\u0E49\u0E2A\u0E36\u0E01\u0E19\u0E35\u0E49\u0E01\u0E33\u0E25\u0E31\u0E07\u0E2A\u0E2D\u0E19\u0E2D\u0E30\u0E44\u0E23\u0E43\u0E2B\u0E49\u0E17\u0E48\u0E32\u0E19\u0E23\u0E39\u0E49\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E16\u0E49\u0E32\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E01\u0E32\u0E23\u0E2B\u0E25\u0E35\u0E01\u0E2B\u0E19\u0E35\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E1C\u0E0A\u0E34\u0E0D\u0E2B\u0E19\u0E49\u0E32 \u0E17\u0E48\u0E32\u0E19\u0E08\u0E30\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E17\u0E48\u0E32\u0E19\u0E40\u0E04\u0E22\u0E43\u0E2B\u0E49\u0E2D\u0E42\u0E2B\u0E2A\u0E34\u0E01\u0E23\u0E23\u0E21\u0E41\u0E01\u0E48\u0E15\u0E31\u0E27\u0E40\u0E2D\u0E07\u0E43\u0E19\u0E40\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E19\u0E35\u0E49\u0E2B\u0E23\u0E37\u0E2D\u0E22\u0E31\u0E07\u0E04\u0E23\u0E31\u0E1A?"
    ],
    spiritual: [
      "\u0E01\u0E32\u0E23\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E18\u0E23\u0E23\u0E21\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E17\u0E48\u0E32\u0E19\u0E2B\u0E21\u0E32\u0E22\u0E16\u0E36\u0E07\u0E2D\u0E30\u0E44\u0E23\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E17\u0E48\u0E32\u0E19\u0E04\u0E34\u0E14\u0E27\u0E48\u0E32\u0E08\u0E34\u0E15\u0E27\u0E34\u0E0D\u0E0D\u0E32\u0E13\u0E41\u0E25\u0E30\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E1B\u0E23\u0E30\u0E08\u0E33\u0E27\u0E31\u0E19\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E42\u0E22\u0E07\u0E01\u0E31\u0E19\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E2A\u0E34\u0E48\u0E07\u0E43\u0E14\u0E17\u0E35\u0E48\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E17\u0E48\u0E32\u0E19\u0E23\u0E39\u0E49\u0E2A\u0E36\u0E01\u0E43\u0E01\u0E25\u0E49\u0E0A\u0E34\u0E14\u0E01\u0E31\u0E1A\u0E2A\u0E34\u0E48\u0E07\u0E28\u0E31\u0E01\u0E14\u0E34\u0E4C\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E17\u0E35\u0E48\u0E2A\u0E38\u0E14\u0E04\u0E23\u0E31\u0E1A?"
    ],
    philosophical: [
      "\u0E17\u0E48\u0E32\u0E19\u0E04\u0E34\u0E14\u0E27\u0E48\u0E32\u0E04\u0E27\u0E32\u0E21\u0E08\u0E23\u0E34\u0E07\u0E17\u0E35\u0E48\u0E41\u0E17\u0E49\u0E08\u0E23\u0E34\u0E07\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E23\u0E39\u0E49\u0E44\u0E14\u0E49\u0E14\u0E49\u0E27\u0E22\u0E01\u0E32\u0E23\u0E04\u0E34\u0E14\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E40\u0E14\u0E35\u0E22\u0E27\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E21\u0E48\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E01\u0E32\u0E23\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E19\u0E35\u0E49\u0E08\u0E30\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E41\u0E1B\u0E25\u0E07\u0E04\u0E27\u0E32\u0E21\u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E19\u0E18\u0E4C\u0E02\u0E2D\u0E07\u0E17\u0E48\u0E32\u0E19\u0E01\u0E31\u0E1A\u0E1C\u0E39\u0E49\u0E2D\u0E37\u0E48\u0E19\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23\u0E04\u0E23\u0E31\u0E1A?",
      "\u0E17\u0E48\u0E32\u0E19\u0E40\u0E04\u0E22\u0E21\u0E35\u0E1B\u0E23\u0E30\u0E2A\u0E1A\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E17\u0E35\u0E48\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E40\u0E2B\u0E47\u0E19\u0E04\u0E27\u0E32\u0E21\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E42\u0E22\u0E07\u0E02\u0E2D\u0E07\u0E17\u0E38\u0E01\u0E2A\u0E34\u0E48\u0E07\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E21\u0E48\u0E04\u0E23\u0E31\u0E1A?"
    ]
  };
  const questionArray = questions[deepAnalysis.questionType] || questions.practical;
  const randomIndex = Math.floor(Math.random() * questionArray.length);
  return questionArray[randomIndex];
}

// shared/schema.ts
import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, serial, integer, date } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
var users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  meritPoints: integer("merit_points").default(0),
  totalMeritEarned: integer("total_merit_earned").default(0),
  meritStreak: integer("merit_streak").default(0),
  lastMeritDate: timestamp("last_merit_date")
});
var messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  content: text("content").notNull(),
  isAi: boolean("is_ai").notNull().default(false),
  sessionId: text("session_id").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow()
});
var insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true
});
var insertMessageSchema = createInsertSchema(messages).pick({
  content: true,
  isAi: true,
  sessionId: true
});
var journeyEntries = pgTable("journey_entries", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  type: text("type", { enum: ["meditation", "reflection", "teaching", "practice"] }).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  duration: integer("duration"),
  // in minutes
  mood: text("mood", { enum: ["peaceful", "focused", "grateful", "contemplative", "joyful", "struggling"] }),
  insights: text("insights"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var spiritualMilestones = pgTable("spiritual_milestones", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category", { enum: ["meditation", "wisdom", "compassion", "mindfulness", "detachment"] }).notNull(),
  achievedAt: timestamp("achieved_at").defaultNow().notNull()
});
var dailyReflections = pgTable("daily_reflections", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  date: date("date").notNull(),
  gratitude: text("gratitude"),
  challenges: text("challenges"),
  lessons: text("lessons"),
  intentions: text("intentions"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var conversationHistory = pgTable("conversation_history", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  title: text("title").notNull(),
  summary: text("summary"),
  messageCount: integer("message_count").notNull().default(0),
  lastMessage: text("last_message"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  rating: integer("rating").notNull(),
  // 1-5 stars
  reviewText: text("review_text").notNull(),
  reviewerName: text("reviewer_name"),
  isAnonymous: boolean("is_anonymous").default(false),
  isPublic: boolean("is_public").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var meritActions = pgTable("merit_actions", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  actionType: text("action_type", {
    enum: ["daily_visit", "question_asked", "wisdom_received", "teaching_shared", "meditation_completed", "subscription_support", "merit_dedication", "review_written"]
  }).notNull(),
  meritPoints: integer("merit_points").notNull(),
  description: text("description").notNull(),
  dedicatedTo: text("dedicated_to"),
  // For merit dedication feature
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var buddhistCalendar = pgTable("buddhist_calendar", {
  id: serial("id").primaryKey(),
  date: date("date").notNull(),
  eventType: text("event_type", {
    enum: ["wan_phra", "uposatha", "vesak", "asanha_bucha", "khao_phansa", "ok_phansa", "magha_bucha", "visakha_bucha"]
  }).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  meritMultiplier: integer("merit_multiplier").default(1),
  // Extra merit on special days
  isActive: boolean("is_active").default(true)
});
var meritDedications = pgTable("merit_dedications", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  dedicatedTo: text("dedicated_to").notNull(),
  relationship: text("relationship"),
  // e.g., "แม่", "พ่อ", "ปู่ย่า", "เพื่อน"
  totalMeritDedicated: integer("total_merit_dedicated").default(0),
  lastDedicationAt: timestamp("last_dedication_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var insertJourneyEntrySchema = createInsertSchema(journeyEntries).omit({
  id: true,
  createdAt: true
});
var selectJourneyEntrySchema = createSelectSchema(journeyEntries);
var insertSpiritualMilestoneSchema = createInsertSchema(spiritualMilestones).omit({
  id: true,
  achievedAt: true
});
var selectSpiritualMilestoneSchema = createSelectSchema(spiritualMilestones);
var insertDailyReflectionSchema = createInsertSchema(dailyReflections).omit({
  id: true,
  createdAt: true
});
var selectDailyReflectionSchema = createSelectSchema(dailyReflections);
var insertConversationHistorySchema = createInsertSchema(conversationHistory).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var selectConversationHistorySchema = createSelectSchema(conversationHistory);
var insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true
});
var selectReviewSchema = createSelectSchema(reviews);
var insertMeritActionSchema = createInsertSchema(meritActions).omit({
  id: true,
  createdAt: true
});
var selectMeritActionSchema = createSelectSchema(meritActions);
var insertBuddhistCalendarSchema = createInsertSchema(buddhistCalendar).omit({
  id: true
});
var selectBuddhistCalendarSchema = createSelectSchema(buddhistCalendar);
var insertMeritDedicationSchema = createInsertSchema(meritDedications).omit({
  id: true,
  createdAt: true,
  lastDedicationAt: true
});
var selectMeritDedicationSchema = createSelectSchema(meritDedications);

// server/routes.ts
import Stripe from "stripe";
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("Missing required Stripe secret: STRIPE_SECRET_KEY");
}
var stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-07-30.basil"
});
async function registerRoutes(app2) {
  app2.get("/api/messages/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const messages2 = await storage.getMessagesBySession(sessionId);
      res.json(messages2);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });
  app2.post("/api/messages", async (req, res) => {
    try {
      const validatedData = insertMessageSchema.parse(req.body);
      const isSubscribed = await storage.isGlobalSubscribed();
      const currentQuestionCount = await storage.getDailyQuestionCount();
      if (!isSubscribed) {
        if (currentQuestionCount < 4) {
          await storage.incrementDailyQuestionCount();
          console.log(`Using free question ${currentQuestionCount + 1}/4 for session: ${validatedData.sessionId}`);
        } else {
          return res.status(403).json({
            message: "\u0E04\u0E33\u0E16\u0E32\u0E21\u0E1F\u0E23\u0E35 4 \u0E02\u0E49\u0E2D\u0E2B\u0E21\u0E14\u0E41\u0E25\u0E49\u0E27 \u0E01\u0E23\u0E38\u0E13\u0E32\u0E40\u0E22\u0E35\u0E48\u0E22\u0E21\u0E0A\u0E21\u0E27\u0E31\u0E14\u0E43\u0E19\u0E27\u0E31\u0E19\u0E1E\u0E23\u0E38\u0E48\u0E07\u0E19\u0E35\u0E49\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E23\u0E31\u0E1A\u0E04\u0E33\u0E16\u0E32\u0E21\u0E1F\u0E23\u0E35\u0E43\u0E2B\u0E21\u0E48 \u0E2B\u0E23\u0E37\u0E2D\u0E2A\u0E21\u0E31\u0E04\u0E23\u0E2A\u0E21\u0E32\u0E0A\u0E34\u0E01\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E2A\u0E19\u0E17\u0E19\u0E32\u0E44\u0E21\u0E48\u0E08\u0E33\u0E01\u0E31\u0E14",
            freeQuestionsExhausted: true,
            questionsUsed: currentQuestionCount,
            isSubscribed: false
          });
        }
      }
      const userMessage = await storage.createMessage(validatedData);
      const recentMessages = await storage.getMessagesBySession(validatedData.sessionId);
      const conversationContext = recentMessages.slice(-8).map((msg) => msg.content);
      const aiResponse = await generateMonkResponse(validatedData.content, conversationContext);
      const aiMessage = await storage.createMessage({
        content: aiResponse,
        isAi: true,
        sessionId: validatedData.sessionId
      });
      await storage.createOrUpdateConversationHistory(validatedData.sessionId, aiResponse);
      res.json({
        userMessage,
        aiMessage
      });
    } catch (error) {
      console.error("Message error:", error);
      res.status(500).json({
        message: error instanceof Error ? error.message : "Failed to process message"
      });
    }
  });
  app2.get("/api/journey/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const entries = await storage.getJourneyEntries(sessionId);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching journey entries:", error);
      res.status(500).json({ message: "Error fetching journey entries: " + error.message });
    }
  });
  app2.post("/api/journey", async (req, res) => {
    try {
      const validatedData = insertJourneyEntrySchema.parse(req.body);
      const entry = await storage.createJourneyEntry(validatedData);
      res.json(entry);
    } catch (error) {
      console.error("Error creating journey entry:", error);
      res.status(500).json({ message: "Error creating journey entry: " + error.message });
    }
  });
  app2.get("/api/milestones/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const milestones = await storage.getSpiritualMilestones(sessionId);
      res.json(milestones);
    } catch (error) {
      console.error("Error fetching milestones:", error);
      res.status(500).json({ message: "Error fetching milestones: " + error.message });
    }
  });
  app2.post("/api/milestones", async (req, res) => {
    try {
      const validatedData = insertSpiritualMilestoneSchema.parse(req.body);
      const milestone = await storage.createSpiritualMilestone(validatedData);
      res.json(milestone);
    } catch (error) {
      console.error("Error creating milestone:", error);
      res.status(500).json({ message: "Error creating milestone: " + error.message });
    }
  });
  app2.get("/api/reflections/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const reflections = await storage.getDailyReflections(sessionId);
      res.json(reflections);
    } catch (error) {
      console.error("Error fetching reflections:", error);
      res.status(500).json({ message: "Error fetching reflections: " + error.message });
    }
  });
  app2.post("/api/reflections", async (req, res) => {
    try {
      const validatedData = insertDailyReflectionSchema.parse(req.body);
      const reflection = await storage.createDailyReflection(validatedData);
      res.json(reflection);
    } catch (error) {
      console.error("Error creating reflection:", error);
      res.status(500).json({ message: "Error creating reflection: " + error.message });
    }
  });
  app2.get("/api/conversations", async (req, res) => {
    try {
      const conversations = await storage.getConversationHistories();
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Error fetching conversations: " + error.message });
    }
  });
  app2.get("/api/conversations/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const conversation = await storage.getConversationHistory(sessionId);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }
      res.json(conversation);
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ message: "Error fetching conversation: " + error.message });
    }
  });
  app2.post("/api/create-subscription", async (req, res) => {
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: 18e3,
        // 180 THB in stang (Thai currency smallest unit)
        currency: "thb",
        metadata: {
          subscription_type: "monthly",
          service: "phra_ai_unlimited"
        }
      });
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error) {
      console.error("Stripe subscription error:", error);
      res.status(500).json({
        message: "Error creating subscription: " + error.message
      });
    }
  });
  app2.get("/api/subscription-status", async (req, res) => {
    try {
      res.json({
        isSubscribed: false,
        subscriptionId: null,
        status: "inactive"
      });
    } catch (error) {
      console.error("Subscription status error:", error);
      res.status(500).json({
        message: "Error checking subscription status: " + error.message
      });
    }
  });
  app2.get("/api/reviews", async (req, res) => {
    try {
      const reviews2 = await storage.getReviews();
      res.json(reviews2);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Error fetching reviews: " + error.message });
    }
  });
  app2.post("/api/reviews", async (req, res) => {
    try {
      const validatedData = insertReviewSchema.parse(req.body);
      const review = await storage.createReview(validatedData);
      res.json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Error creating review: " + error.message });
    }
  });
  app2.get("/api/reviews/session/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const reviews2 = await storage.getReviewsBySession(sessionId);
      res.json(reviews2);
    } catch (error) {
      console.error("Error fetching session reviews:", error);
      res.status(500).json({ message: "Error fetching session reviews: " + error.message });
    }
  });
  app2.get("/api/usage/global", async (req, res) => {
    try {
      const questionsUsed = await storage.getDailyQuestionCount();
      const isSubscribed = await storage.isGlobalSubscribed();
      const questionsRemaining = isSubscribed ? Infinity : Math.max(0, 4 - questionsUsed);
      const canAskQuestion = isSubscribed || questionsUsed < 4;
      res.json({
        questionsUsed,
        questionsRemaining,
        isSubscribed,
        canAskQuestion
      });
    } catch (error) {
      console.error("Daily usage error:", error);
      res.status(500).json({ message: "Failed to get daily usage data" });
    }
  });
  app2.post("/api/usage/subscribe", async (req, res) => {
    try {
      await storage.setGlobalSubscription(true);
      res.json({ success: true, isSubscribed: true });
    } catch (error) {
      console.error("Subscribe error:", error);
      res.status(500).json({ message: "Failed to update subscription" });
    }
  });
  app2.get("/api/subscription/status", async (req, res) => {
    try {
      const subscriptionData = await storage.getSubscriptionData();
      res.json(subscriptionData);
    } catch (error) {
      console.error("Subscription status error:", error);
      res.status(500).json({ message: "Failed to fetch subscription status" });
    }
  });
  app2.post("/api/subscription/cancel", async (req, res) => {
    try {
      const isSubscribed = await storage.isGlobalSubscribed();
      if (!isSubscribed) {
        return res.status(400).json({ message: "No active subscription found" });
      }
      await storage.setSubscriptionCancelAtPeriodEnd(true);
      res.json({
        success: true,
        message: "Subscription will be cancelled at the end of the current period",
        cancelAtPeriodEnd: true
      });
    } catch (error) {
      console.error("Cancel subscription error:", error);
      res.status(500).json({ message: "Failed to cancel subscription" });
    }
  });
  app2.post("/api/subscription/reactivate", async (req, res) => {
    try {
      const isSubscribed = await storage.isGlobalSubscribed();
      if (!isSubscribed) {
        return res.status(400).json({ message: "No subscription found" });
      }
      await storage.setSubscriptionCancelAtPeriodEnd(false);
      res.json({
        success: true,
        message: "Subscription reactivated successfully",
        cancelAtPeriodEnd: false
      });
    } catch (error) {
      console.error("Reactivate subscription error:", error);
      res.status(500).json({ message: "Failed to reactivate subscription" });
    }
  });
  app2.post("/api/subscription/update-payment-method", async (req, res) => {
    try {
      const isSubscribed = await storage.isGlobalSubscribed();
      if (!isSubscribed) {
        return res.status(400).json({ message: "No active subscription found" });
      }
      const billingPortalUrl = "https://billing.stripe.com/session/test_session_id";
      res.json({
        url: billingPortalUrl,
        message: "Redirecting to payment method update page"
      });
    } catch (error) {
      console.error("Update payment method error:", error);
      res.status(500).json({ message: "Failed to update payment method" });
    }
  });
  app2.get("/api/merit/status", async (req, res) => {
    try {
      res.json({ message: "Daily visit logged" });
    } catch (error) {
      console.error("Merit status error:", error);
      res.status(500).json({ message: "Failed to fetch merit status" });
    }
  });
  app2.post("/api/merit/test-bonus", async (req, res) => {
    try {
      console.log("Attempting to award test merit...");
      res.json({ message: "Test function completed" });
    } catch (error) {
      console.error("Test merit error:", error);
      res.status(500).json({ message: "Failed to award test merit" });
    }
  });
  app2.post("/api/merit/dedicate", async (req, res) => {
    try {
      const { dedicatedTo, relationship, meritAmount, message } = req.body;
      const sessionId = req.query.sessionId || "default-session";
      res.json({
        success: true,
        message: "Merit dedicated successfully",
        dedicatedTo,
        meritAmount
      });
    } catch (error) {
      console.error("Merit dedication error:", error);
      res.status(500).json({ message: "Failed to dedicate merit" });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
