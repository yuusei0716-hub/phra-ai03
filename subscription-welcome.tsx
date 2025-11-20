interface SubscriptionWelcomeProps {
  isSubscribed: boolean;
  onDismiss?: () => void;
}

export default function SubscriptionWelcome({ isSubscribed, onDismiss }: SubscriptionWelcomeProps) {
  if (!isSubscribed) return null;

  return (
    <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-5 mx-4 mb-4 shadow-sm animate-fade-in">
      <div className="flex items-start space-x-3">
        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-1">
          <span className="text-green-600 text-sm">💛</span>
        </div>
        <div className="flex-1">
          <p className="text-green-800 text-sm leading-relaxed font-medium mb-2">
            ขอบคุณจากใจที่สนับสนุน phra_ai ครับ 💛
          </p>
          <p className="text-green-700 text-xs leading-relaxed mb-2">
            จากนี้คุณสามารถถามคำถามได้ไม่จำกัด 🙏<br />
            ขอให้ฉันได้เป็นผู้ช่วยทางธรรมของคุณเสมอเมื่อคุณต้องการ
          </p>
          <p className="text-green-600 text-xs leading-relaxed font-medium">
            พร้อมแล้ว เริ่มถามได้เลยครับ 🍃
          </p>
        </div>
        {onDismiss && (
          <button 
            onClick={onDismiss}
            className="text-green-400 hover:text-green-600 text-xs ml-2"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}