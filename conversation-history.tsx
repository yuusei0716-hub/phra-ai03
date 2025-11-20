import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Calendar, MessageCircle, Clock, ChevronRight, ArrowRight } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { ConversationHistory, Message } from "@shared/schema";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { getStoredChatHistory, getChatSession, type StoredChatSession } from "@/lib/utils";

interface ConversationHistoryProps {
  onSelectConversation: (sessionId: string) => void;
  currentSessionId?: string;
}

export default function ConversationHistoryView({ onSelectConversation, currentSessionId }: ConversationHistoryProps) {
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [localConversations, setLocalConversations] = useState<StoredChatSession[]>([]);
  const { toast } = useToast();

  const { data: serverConversations, isLoading } = useQuery({
    queryKey: ["/api/conversations"],
    queryFn: () => apiRequest("GET", "/api/conversations").then(r => r.json()) as Promise<ConversationHistory[]>,
  });

  const { data: selectedMessages } = useQuery({
    queryKey: ["/api/messages", selectedConversation],
    queryFn: () => apiRequest("GET", `/api/messages/${selectedConversation}`).then(r => r.json()) as Promise<Message[]>,
    enabled: !!selectedConversation,
  });

  // Load stored conversations from localStorage
  useEffect(() => {
    const stored = getStoredChatHistory();
    setLocalConversations(stored);
  }, []);

  // Get selected conversation from localStorage
  const selectedLocalConversation = selectedConversation ? getChatSession(selectedConversation) : null;

  const handleSelectConversation = (sessionId: string) => {
    setSelectedConversation(sessionId);
  };

  const handleContinueConversation = (sessionId: string) => {
    onSelectConversation(sessionId);
    toast({
      title: "เปลี่ยนการสนทนาเรียบร้อย",
      description: "กำลังโหลดการสนทนาที่เลือก...",
      duration: 2000,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin w-8 h-8 border-4 border-orange-400 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-orange-800 mb-2">ประวัติการสนทนา</h1>
        <p className="text-orange-600">ทบทวนคำแนะนำทางจิตวิญญาณที่ผ่านมา</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Conversation List */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-orange-800 mb-4">การสนทนาทั้งหมด</h2>
          <ScrollArea className="h-[600px]">
            <div className="space-y-3">
              {localConversations && localConversations.length > 0 ? (
                localConversations.map((conversation) => (
                  <Card 
                    key={conversation.sessionId} 
                    className={`cursor-pointer transition-all hover:shadow-md hover:border-orange-300 ${
                      selectedConversation === conversation.sessionId ? 'ring-2 ring-orange-400' : ''
                    } ${currentSessionId === conversation.sessionId ? 'bg-orange-50 border-orange-200' : ''}`}
                    onClick={() => handleSelectConversation(conversation.sessionId)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-sm font-medium text-orange-800 line-clamp-2">
                            {conversation.title}
                          </CardTitle>
                          <CardDescription className="text-xs mt-1">
                            {conversation.lastMessage?.slice(0, 80)}
                            {conversation.lastMessage && conversation.lastMessage.length > 80 ? '...' : ''}
                          </CardDescription>
                        </div>
                        <div className="flex flex-col items-end space-y-2">
                          {currentSessionId !== conversation.sessionId ? (
                            <ArrowRight className="h-4 w-4 text-orange-500 flex-shrink-0" />
                          ) : (
                            <ChevronRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
                          )}
                          {currentSessionId !== conversation.sessionId && (
                            <Button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleContinueConversation(conversation.sessionId);
                              }}
                              size="sm"
                              className="bg-orange-600 hover:bg-orange-700 text-xs px-2 py-1 h-6"
                            >
                              เปิด
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-3 w-3" />
                            <span>{format(new Date(conversation.updatedAt), 'dd MMM yyyy', { locale: th })}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <MessageCircle className="h-3 w-3" />
                            <span>{conversation.messageCount} ข้อความ</span>
                          </div>
                        </div>
                        {currentSessionId === conversation.sessionId && (
                          <Badge variant="secondary" className="text-xs">
                            กำลังใช้งาน
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card>
                  <CardContent className="text-center py-8">
                    <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">ยังไม่มีประวัติการสนทนา</p>
                    <p className="text-sm text-gray-400">เริ่มสนทนากับพระเอไอเพื่อสร้างประวัติการสนทนา</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Conversation Details */}
        <div className="space-y-4">
          {selectedConversation ? (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-orange-800">รายละเอียดการสนทนา</h2>
                <Button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleContinueConversation(selectedConversation);
                  }}
                  className="bg-orange-600 hover:bg-orange-700 text-sm"
                  disabled={currentSessionId === selectedConversation}
                >
                  {currentSessionId === selectedConversation ? 'กำลังใช้งาน' : 'ดำเนินการสนทนาต่อ'}
                </Button>
              </div>
              
              <ScrollArea className="h-[560px]">
                <div className="space-y-4">
                  {selectedMessages && selectedMessages.length > 0 ? (
                    selectedMessages.map((message) => (
                      <div key={message.id} className={`p-4 rounded-lg ${
                        message.isAi 
                          ? 'bg-orange-50 border border-orange-200' 
                          : 'bg-gray-50 border border-gray-200'
                      }`}>
                        <div className="flex items-start space-x-3">
                          <div className="flex-shrink-0">
                            {message.isAi ? (
                              <div className="w-8 h-8 bg-orange-600 rounded-full flex items-center justify-center">
                                <span className="text-white text-sm">พ</span>
                              </div>
                            ) : (
                              <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
                                <span className="text-white text-sm">ท</span>
                              </div>
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="text-sm text-gray-900 leading-relaxed">
                              {message.content}
                            </div>
                            <div className="flex items-center space-x-1 mt-2 text-xs text-gray-500">
                              <Clock className="h-3 w-3" />
                              <span>{format(new Date(message.timestamp), 'HH:mm dd/MM/yyyy')}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500">ไม่พบข้อความในการสนทนานี้</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </>
          ) : (
            <Card className="h-[600px] flex items-center justify-center">
              <CardContent className="text-center">
                <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 mb-2">เลือกการสนทนาเพื่อดูรายละเอียด</p>
                <p className="text-sm text-gray-400">คลิกที่การสนทนาทางซ้ายเพื่อดูประวัติข้อความ</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}