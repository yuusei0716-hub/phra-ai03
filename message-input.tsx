import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface MessageInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  hasReachedLimit?: boolean;
}

export default function MessageInput({ onSendMessage, isLoading, hasReachedLimit = false }: MessageInputProps) {
  const [message, setMessage] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isLoading && !hasReachedLimit) {
      onSendMessage(message.trim());
      setMessage("");
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 128) + 'px';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex space-x-2">
      <div className="flex-1 relative">
        <Textarea
          ref={textareaRef}
          value={message}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={hasReachedLimit ? "กรุณาสมัครสมาชิกเพื่อถามคำถามต่อ..." : "พิมพ์ข้อความหรือคำถามของท่าน..."}
          className="w-full p-3 rounded-lg focus:outline-none resize-none min-h-[48px] max-h-32 placeholder-gray-500 text-sm transition-all duration-300"
          style={{
            background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 248, 220, 0.8) 100%)',
            border: '2px solid rgba(139, 69, 19, 0.3)',
            boxShadow: 'inset 2px 2px 4px rgba(139, 69, 19, 0.1), 0 2px 8px rgba(0, 0, 0, 0.1)'
          }}
          onFocus={(e) => {
            e.target.style.border = '2px solid #CD853F';
            e.target.style.boxShadow = 'inset 2px 2px 4px rgba(139, 69, 19, 0.15), 0 4px 12px rgba(205, 133, 63, 0.3)';
          }}
          onBlur={(e) => {
            e.target.style.border = '2px solid rgba(139, 69, 19, 0.3)';
            e.target.style.boxShadow = 'inset 2px 2px 4px rgba(139, 69, 19, 0.1), 0 2px 8px rgba(0, 0, 0, 0.1)';
          }}
          rows={1}
          disabled={isLoading || hasReachedLimit}
        />
      </div>
      
      <Button
        type="submit"
        disabled={!message.trim() || isLoading || hasReachedLimit}
        className="text-white p-3 rounded-lg shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-xl"
        style={{
          background: hasReachedLimit 
            ? 'linear-gradient(145deg, #8B4513 0%, #A0522D 100%)'
            : 'linear-gradient(145deg, #CD853F 0%, #D2691E 50%, #A0522D 100%)',
          boxShadow: '0 4px 12px rgba(139, 69, 19, 0.3), inset 0 1px 2px rgba(255, 255, 255, 0.2)'
        }}
        onMouseEnter={(e) => {
          if (!hasReachedLimit && !isLoading && message.trim()) {
            e.currentTarget.style.transform = 'translateY(-1px)';
            e.currentTarget.style.boxShadow = '0 6px 16px rgba(139, 69, 19, 0.4), inset 0 1px 2px rgba(255, 255, 255, 0.3)';
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(139, 69, 19, 0.3), inset 0 1px 2px rgba(255, 255, 255, 0.2)';
        }}
      >
        {hasReachedLimit ? (
          <span className="text-xs">จำกัด</span>
        ) : (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
          </svg>
        )}
      </Button>
    </form>
  );
}
