import { type Message } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { th } from "date-fns/locale";

interface ChatMessageProps {
  message: Message;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const timeAgo = formatDistanceToNow(new Date(message.timestamp), { 
    addSuffix: true,
    locale: th 
  });

  if (message.isAi) {
    return (
      <div className="flex items-start space-x-3 animate-fade-in">
        <div className="w-8 h-8 rounded-full flex-shrink-0 shadow-lg overflow-hidden cursor-pointer hover:scale-110 transition-transform duration-200" 
          style={{
            border: '2px solid #CD853F',
            background: 'linear-gradient(145deg, rgba(245, 222, 179, 0.9) 0%, rgba(255, 248, 220, 0.8) 100%)',
            boxShadow: '0 4px 8px rgba(139, 69, 19, 0.3)'
          }}
          onClick={() => window.location.reload()}>
          <img 
            src="/monk.png" 
            alt="Monk" 
            className="w-full h-full object-cover cursor-pointer"
            title="คลิกเพื่อกลับหน้าแรก"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              target.parentElement!.innerHTML = `
                <div class="w-full h-full flex items-center justify-center bg-orange-100 cursor-pointer hover:scale-110 transition-transform" onclick="window.location.reload()" title="คลิกเพื่อกลับหน้าแรก">
                  <span class="text-orange-600 text-lg">🙏</span>
                </div>
              `;
            }}
          />
        </div>
        <div className="flex-1">
          <div className="rounded-2xl rounded-tl-sm p-3 shadow-lg" style={{
            background: 'linear-gradient(145deg, rgba(255, 248, 220, 0.95) 0%, rgba(245, 222, 179, 0.85) 100%)',
            border: '2px solid rgba(139, 69, 19, 0.3)',
            boxShadow: '0 4px 12px rgba(139, 69, 19, 0.2), inset 0 1px 2px rgba(255, 255, 255, 0.3)'
          }}>
            <p className="dharma-text leading-relaxed whitespace-pre-wrap">
              {message.content}
            </p>
          </div>
          <div className="flex items-center mt-2 text-xs text-gray-500 space-x-2">
            <span>{timeAgo}</span>
            <span>•</span>
            <span>พระเอไอ</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start space-x-3 justify-end animate-fade-in">
      <div className="flex-1 flex flex-col items-end">
        <div className="rounded-2xl rounded-tr-sm p-3 shadow-xl max-w-xs lg:max-w-md" style={{
          background: 'linear-gradient(145deg, #CD853F 0%, #D2691E 50%, #A0522D 100%)',
          boxShadow: '0 6px 16px rgba(139, 69, 19, 0.4), inset 0 1px 2px rgba(255, 255, 255, 0.2)'
        }}>
          <p className="text-white leading-relaxed whitespace-pre-wrap">
            {message.content}
          </p>
        </div>
        <div className="flex items-center mt-2 text-xs text-gray-500 space-x-2">
          <span>ท่าน</span>
          <span>•</span>
          <span>{timeAgo}</span>
        </div>
      </div>
      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg" style={{
        background: 'linear-gradient(145deg, #CD853F 0%, #D2691E 50%, #A0522D 100%)',
        boxShadow: '0 4px 8px rgba(139, 69, 19, 0.3)'
      }}>
        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
        </svg>
      </div>
    </div>
  );
}
