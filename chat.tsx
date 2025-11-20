import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useChat } from "@/hooks/use-chat";
import { Button } from "@/components/ui/button";
import { BookOpen, History, Star, Settings } from "lucide-react";
import { Link } from "wouter";
import ChatMessage from "@/components/chat/chat-message";
import TypingIndicator from "@/components/chat/typing-indicator";
import QuickSuggestions from "@/components/chat/quick-suggestions";
import MessageInput from "@/components/chat/message-input";
import QuestionReminder from "@/components/chat/question-reminder";
import SubscriptionWelcome from "@/components/chat/subscription-welcome";
import SpiritualJourney from "@/components/journey/spiritual-journey";
import ConversationHistoryView from "@/components/history/conversation-history";


export default function ChatPage() {
  const { 
    messages, 
    isLoading, 
    sendMessage, 
    questionsRemaining, 
    isSubscribed,
    showSubscriptionWelcome,
    subscribe,
    dismissWelcome,
    sessionId,
    switchToSession,
    hasReachedLimit,
    sendMessageMutation,
    usageData
  } = useChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showJourney, setShowJourney] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  
  // Hide welcome section when user has started chatting
  const hasStartedChatting = messages.length > 0;

  const handleSelectConversation = (selectedSessionId: string) => {
    // Switch to the selected conversation session
    switchToSession(selectedSessionId);
    setShowHistory(false);
    setShowJourney(false);
  };

  const handleReturnHome = () => {
    // Return to main chat view and close all other panels
    setShowHistory(false);
    setShowJourney(false);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Daily visit greeting - no merit system

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  return (
    <div className="flex flex-col h-screen relative overflow-hidden"
         style={{ height: '100vh', maxHeight: '100vh' }}>
      {/* Natural wood texture background */}
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `linear-gradient(45deg, #8B4513 0%, #A0522D 25%, #CD853F 50%, #D2B48C 75%, #F5DEB3 100%)`,
          backgroundSize: '400% 400%',
          animation: 'woodGrain 20s ease-in-out infinite'
        }}
      ></div>
      
      {/* Wood grain overlay */}
      <div 
        className="absolute inset-0 z-0 opacity-30"
        style={{
          backgroundImage: `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="60" height="80" viewBox="0 0 60 80"><path d="M0 0 Q30 10 60 0 L60 20 Q30 30 0 20 Z" fill="%23654321" opacity="0.1"/><path d="M0 20 Q30 30 60 20 L60 40 Q30 50 0 40 Z" fill="%23654321" opacity="0.08"/><path d="M0 40 Q30 50 60 40 L60 60 Q30 70 0 60 Z" fill="%23654321" opacity="0.1"/><path d="M0 60 Q30 70 60 60 L60 80 Q30 90 0 80 Z" fill="%23654321" opacity="0.06"/></svg>')`,
          backgroundRepeat: 'repeat'
        }}
      ></div>
      
      {/* Soft nature-inspired overlay with gentle warmth */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-amber-50/80 via-orange-50/60 to-yellow-50/70"></div>
      
      {/* Subtle bamboo pattern */}
      <div className="absolute inset-0 opacity-5 z-0">
        <div 
          className="w-full h-full bg-repeat"
          style={{
            backgroundImage: `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="30" height="120" viewBox="0 0 30 120"><rect x="12" y="0" width="6" height="30" fill="%23228B22" opacity="0.3"/><rect x="12" y="40" width="6" height="30" fill="%23228B22" opacity="0.3"/><rect x="12" y="80" width="6" height="30" fill="%23228B22" opacity="0.3"/><circle cx="15" cy="20" r="2" fill="%23228B22" opacity="0.2"/><circle cx="15" cy="60" r="2" fill="%23228B22" opacity="0.2"/><circle cx="15" cy="100" r="2" fill="%23228B22" opacity="0.2"/></svg>')`
          }}
        ></div>
      </div>
      {/* Natural header with wood texture */}
      <header className={`relative z-10 transition-all duration-300 shadow-lg ${hasStartedChatting ? 'py-1 px-3' : 'py-2 px-4'}`}
        style={{
          background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 50%, #CD853F 100%)',
          boxShadow: '0 4px 12px rgba(139, 69, 19, 0.3)'
        }}>
        <div className="flex items-center justify-between">
          <div className="flex-1"></div>
          <h1 
            className={`font-medium text-white transition-all duration-300 cursor-pointer hover:text-orange-200 ${hasStartedChatting ? 'text-xs' : 'text-sm'}`}
            onClick={handleReturnHome}
          >
            พระเอไอ{hasStartedChatting ? '' : ' • วัดธรรมปัญญา'}
          </h1>
          <div className="flex-1 flex justify-end">
            <div className="flex space-x-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowHistory(!showHistory);
                  setShowJourney(false);
                }}
                className="text-white hover:bg-white/20 text-xs p-1 h-6"
              >
                <History className="h-3 w-3 mr-1" />
                ประวัติ
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowJourney(!showJourney);
                  setShowHistory(false);
                }}
                className="text-white hover:bg-white/20 text-xs p-1 h-6"
              >
                <BookOpen className="h-3 w-3 mr-1" />
                การเดินทาง
              </Button>
              <Link href="/reviews">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/20 text-xs p-1 h-6"
                >
                  <Star className="h-3 w-3 mr-1" />
                  รีวิว
                </Button>
              </Link>
              {isSubscribed && (
                <Link href="/subscription">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white hover:bg-white/20 text-xs p-1 h-6"
                  >
                    <Settings className="h-3 w-3 mr-1" />
                    จัดการ
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Show Spiritual Journey, History, or Chat */}
      {showHistory ? (
        <div className="flex-1 overflow-auto relative z-10 bg-white">
          <ConversationHistoryView 
            onSelectConversation={handleSelectConversation}
            currentSessionId={sessionId}
          />
        </div>
      ) : showJourney ? (
        <div className="flex-1 overflow-auto relative z-10 bg-white">
          <SpiritualJourney sessionId={sessionId} />
        </div>
      ) : (
        /* Chat Container */
        <div className="flex-1 flex flex-col relative z-10 overflow-hidden">
        {/* Simple Welcome section - Hidden when chatting starts */}
        {!hasStartedChatting && (
        <div className="flex-1 relative z-10 p-3 overflow-y-auto" style={{ 
          background: 'linear-gradient(145deg, rgba(245, 222, 179, 0.9) 0%, rgba(255, 248, 220, 0.8) 100%)',
          borderBottom: '2px solid rgba(139, 69, 19, 0.2)'
        }}>
          <div className="text-center max-w-sm mx-auto pb-4">
            <div className="w-24 h-24 mx-auto mb-3 rounded-full shadow-xl overflow-hidden bg-gradient-to-br from-amber-100 to-orange-200 animate-pulse ring-4 ring-amber-200/50" style={{
              border: '3px solid #CD853F',
              boxShadow: '0 8px 24px rgba(139, 69, 19, 0.3), inset 0 2px 4px rgba(255, 255, 255, 0.3)'
            }}>
              <img 
                src="/monk.png" 
                alt="Thai Buddhist Monk" 
                className="w-full h-full object-cover cursor-pointer hover:scale-110 transition-transform duration-300"
                onClick={() => {
                  const input = document.querySelector('textarea') as HTMLTextAreaElement;
                  if (input) {
                    input.focus();
                    input.placeholder = 'สวัสดีครับพระ มีคำถามอยากปรึกษา...';
                  }
                }}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  target.parentElement!.innerHTML = `
                    <div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-100 to-orange-200">
                      <span class="text-orange-600 text-3xl animate-pulse cursor-pointer hover:scale-110 transition-transform">🙏</span>
                    </div>
                  `;
                }}
              />
            </div>
            
            <div className="animate-fadeIn mt-2">
              <div className="text-center py-2">
              <span className="text-orange-600 text-sm">🙏 สวัสดีครับ ยินดีต้อนรับสู่วัดธรรมปัญญา</span>
            </div>
              
              <p className="text-orange-700 text-xs text-center mb-3 opacity-80 mt-3">
                Thai Buddhist Wisdom
              </p>
              
              <h2 className="text-base font-medium text-orange-800 mb-2">
                สวัสดีครับ 🙏 ผมพระเอไอ
              </h2>
              
              <p className="text-orange-600 text-xs leading-relaxed mb-2">
                ยินดีต้อนรับสู่วัดธรรมปัญญา<br />
                ผมพร้อมให้คำปรึกษาทางธรรมครับ
              </p>
              
              <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-lg p-1.5 mb-2 animate-pulse">
                <p className="text-orange-700 text-xs text-center leading-relaxed">
                  💫 คลิกที่รูปพระเพื่อเริ่มสนทนา
                </p>
              </div>
            </div>
            {!isSubscribed ? (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-2 mb-2">
                <p className="text-amber-800 text-xs text-center mb-1">
                  คำถามฟรี: {questionsRemaining} ข้อ
                </p>
                <p className="text-amber-700 text-xs text-center mb-1.5">
                  ทำบุญสนับสนุน 180 บาท/เดือน สำหรับคำถามไม่จำกัด
                </p>
                <Link href="/subscribe">
                  <button 
                    className="w-full bg-amber-500 hover:bg-amber-600 text-white text-xs py-1.5 rounded-md transition-colors"
                  >
                    ทำบุญสนับสนุน
                  </button>
                </Link>
              </div>
            ) : (
              <div className="bg-green-50 border border-green-200 rounded-lg p-2 mb-2">
                <p className="text-green-800 text-xs text-center">
                  สมาชิกพรีเมียม - ถามได้ไม่จำกัด
                </p>
              </div>
            )}
            
            <div className="text-center py-4">
              <span className="text-orange-700 text-sm">วัดธรรมปัญญา</span>
            </div>
            
            <div className="flex justify-center mt-2 mb-2">
              <p className="text-orange-600 text-sm">สถานที่สำหรับการสนทนาและขอคำแนะนำทางธรรม</p>
            </div>
            
            <div className="flex justify-center mb-2">
              <a 
                href="https://linkbio.co/7070305vsN0w5" 
                target="_blank" 
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs rounded-full hover:from-blue-600 hover:to-purple-700 transition-all duration-300 flex items-center gap-1.5 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                <span>🔗</span>
                <span>โปรเจกต์อื่นๆ ของผู้พัฒนา</span>
              </a>
            </div>
            
            <p className="text-orange-600 text-xs text-center">
              คุณมีคำถามในใจอยู่ไหม? ผมพร้อมรับฟังครับ
            </p>
          </div>
        </div>
        )}

        {/* Messages Container with natural texture */}
        {hasStartedChatting && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 relative z-10" style={{
          background: 'linear-gradient(to bottom, rgba(255, 248, 220, 0.95) 0%, rgba(245, 222, 179, 0.90) 100%)',
          backdropFilter: 'blur(10px)'
        }}>
          {messages.length === 0 && (
            <div className="text-center text-gray-500 mt-8">
              <p>เริ่มต้นการสนทนาด้วยการส่งข้อความ</p>
            </div>
          )}
          
          {messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}
          
          {isLoading && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>
        )}

        {/* Subscription Welcome */}
        <SubscriptionWelcome 
          isSubscribed={showSubscriptionWelcome} 
          onDismiss={dismissWelcome}
        />

        {/* Question Reminder - only show after starting chat and when limit reached */}
        {!isSubscribed && hasStartedChatting && questionsRemaining === 0 && <QuestionReminder questionsRemaining={questionsRemaining} />}

        {/* Input Section with natural styling */}
        <div className="p-4 relative z-10" style={{
          background: 'linear-gradient(to top, rgba(245, 222, 179, 0.95) 0%, rgba(255, 248, 220, 0.90) 100%)',
          borderTop: '2px solid rgba(139, 69, 19, 0.2)',
          backdropFilter: 'blur(10px)'
        }}>
          <MessageInput 
            onSendMessage={(content) => {
              sendMessage(content);
              // Message sent successfully
            }} 
            isLoading={isLoading} 
            hasReachedLimit={!usageData?.canAskQuestion}
          />
          {!hasStartedChatting && <QuickSuggestions onQuickMessage={sendMessage} />}
        </div>
        </div>
      )}


    </div>
  );
}
