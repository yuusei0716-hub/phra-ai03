import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { type Message } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { addMessageToSession, getChatSession, type StoredChatMessage, getStoredSubscription } from "@/lib/utils";

interface GlobalUsageData {
  questionsUsed: number;
  questionsRemaining: number;
  isSubscribed: boolean;
  canAskQuestion: boolean;
  canUseMerit?: boolean;
  currentMerit?: number;
  conversationCost?: number;
}

export function useChat(initialSessionId?: string) {
  const [sessionId, setSessionId] = useState(() => initialSessionId || crypto.randomUUID());
  const [showSubscriptionWelcome, setShowSubscriptionWelcome] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Get global usage state from server and merge with localStorage subscription
  const { data: usageData = { questionsUsed: 0, questionsRemaining: 4, isSubscribed: false, canAskQuestion: true, canUseMerit: false, currentMerit: 0, conversationCost: 10 } } = useQuery<GlobalUsageData>({
    queryKey: ["/api/usage/global"],
  });
  
  // Check localStorage subscription status
  const storedSubscription = getStoredSubscription();
  const isLocallySubscribed = storedSubscription.status === "unlimited";
  
  const questionsRemaining = isLocallySubscribed ? Infinity : usageData.questionsRemaining;
  const isSubscribed = isLocallySubscribed || usageData.isSubscribed;
  const hasReachedLimit = isLocallySubscribed ? false : !usageData.canAskQuestion;

  // Fetch messages for the session - first check localStorage, then server
  const { data: serverMessages = [], isLoading: messagesLoading } = useQuery<Message[]>({
    queryKey: ["/api/messages", sessionId],
    enabled: !!sessionId,
  });
  
  // Initialize messages from localStorage or server on session change
  useEffect(() => {
    const loadMessages = () => {
      const storedSession = getChatSession(sessionId);
      if (storedSession && storedSession.messages.length > 0) {
        // Convert stored messages to Message format
        const convertedMessages: Message[] = storedSession.messages.map(msg => ({
          id: msg.id,
          content: msg.content,
          isAi: msg.isAi,
          sessionId: msg.sessionId,
          timestamp: new Date(msg.timestamp)
        }));
        setMessages(convertedMessages);
      } else if (serverMessages.length > 0 && !messagesLoading) {
        setMessages(serverMessages);
      } else if (!messagesLoading) {
        setMessages([]);
      }
    };
    
    loadMessages();
  }, [sessionId, messagesLoading]); // Removed serverMessages from deps to prevent infinite loop

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await apiRequest("POST", "/api/messages", {
        content,
        isAi: false,
        sessionId,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to send message");
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      // Update the messages cache with both user and AI messages
      queryClient.setQueryData(["/api/messages", sessionId], (oldMessages: Message[] = []) => [
        ...oldMessages,
        data.userMessage,
        data.aiMessage,
      ]);
      
      // Save messages to localStorage
      const userStoredMessage: StoredChatMessage = {
        id: data.userMessage.id || crypto.randomUUID(),
        content: data.userMessage.content,
        isAi: false,
        sessionId: data.userMessage.sessionId,
        timestamp: new Date().toISOString()
      };
      
      const aiStoredMessage: StoredChatMessage = {
        id: data.aiMessage.id || crypto.randomUUID(),
        content: data.aiMessage.content,
        isAi: true,
        sessionId: data.aiMessage.sessionId,
        timestamp: new Date().toISOString()
      };
      
      addMessageToSession(sessionId, userStoredMessage);
      addMessageToSession(sessionId, aiStoredMessage);
      
      // Update local messages state
      setMessages(prev => [...prev, data.userMessage, data.aiMessage]);
      
      // Invalidate global usage query to refresh limits
      queryClient.invalidateQueries({ queryKey: ["/api/usage/global"] });
      queryClient.invalidateQueries({ queryKey: ["/api/merit/status"] });
    },
    onError: (error: Error) => {
      // Check if this is a merit-related error
      if (error.message.includes("คำถามฟรี 4 ข้อหมดแล้ว และไม่มีบุญเพียงพอ")) {
        toast({
          title: "คำถามฟรีหมดแล้ว",
          description: "ท่านใช้คำถามฟรี 4 ข้อหมดแล้ว และไม่มีบุญเพียงพอ กรุณาเยี่ยมชมวัดในวันพรุ่งนี้เพื่อรับบุญ หรือสมัครสมาชิก",
          variant: "destructive",
        });
      } else if (error.message.includes("ไม่มีบุญเพียงพอ")) {
        toast({
          title: "ต้องการบุญเพื่อสนทนา",
          description: "กรุณาเยี่ยมชมวัดในวันพรุ่งนี้เพื่อรับบุญ 10 คะแนน หรือสมัครสมาชิกเพื่อสนทนาไม่จำกัด",
          variant: "destructive",
        });
      } else if (error.message.includes("Question limit reached")) {
        toast({
          title: "หมดคำถามสำหรับวันนี้",
          description: "กรุณาสมัครสมาชิกเพื่อถามคำถามได้ไม่จำกัด",
          variant: "destructive",
        });
      } else {
        toast({
          title: "เกิดข้อผิดพลาด",
          description: error.message || "ไม่สามารถส่งข้อความได้ กรุณาลองใหม่อีกครั้ง",
          variant: "destructive",
        });
      }
      
      // Invalidate queries to refresh limits and merit status
      queryClient.invalidateQueries({ queryKey: ["/api/usage/global"] });
      queryClient.invalidateQueries({ queryKey: ["/api/merit/status"] });
    },
  });

  const sendMessage = (content: string) => {
    // Always allow sending messages - the backend will handle merit/subscription logic
    // This allows merit-based conversations to work seamlessly
    sendMessageMutation.mutate(content);
  };

  const subscribeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/usage/subscribe");
      return response.json();
    },
    onSuccess: () => {
      setShowSubscriptionWelcome(true);
      toast({
        title: "สมัครสมาชิกเรียบร้อย",
        description: "ขอบคุณที่สนับสนุน phra_ai ตอนนี้คุณสามารถถามคำถามได้ไม่จำกัด",
      });
      // Invalidate global usage query to refresh subscription status
      queryClient.invalidateQueries({ queryKey: ["/api/usage/global"] });
    },
  });

  const subscribe = () => {
    subscribeMutation.mutate();
  };

  const dismissWelcome = () => {
    setShowSubscriptionWelcome(false);
  };

  const switchToSession = (newSessionId: string) => {
    setSessionId(newSessionId);
    queryClient.invalidateQueries({ queryKey: ["/api/messages", newSessionId] });
  };

  return {
    messages,
    isLoading: sendMessageMutation.isPending,
    sendMessage,
    sessionId,
    questionsRemaining,
    hasReachedLimit,
    isSubscribed,
    showSubscriptionWelcome,
    subscribe,
    dismissWelcome,
    switchToSession,
    sendMessageMutation,
    usageData,
  };
}
