interface QuickSuggestionsProps {
  onQuickMessage: (message: string) => void;
}

export default function QuickSuggestions({ onQuickMessage }: QuickSuggestionsProps) {
  const buddhistTopics = [
    "🙏 ขอคำแนะนำเรื่องกรรม",
    "🌸 วิธีปฏิบัติธรรมในวัด", 
    "📿 หลักพุทธศาสนาที่พระสอน",
    "🕯️ การทำสมาธิเหมือนในวัด"
  ];

  const everydayConcerns = [
    "💰 เครียดเรื่องเงินทอง ขอคำแนะนำ",
    "💔 ปัญหาความรัก ต้องทำยังไง",
    "🇹🇭 กังวลเรื่องความตึงเครียดไทย-กัมพูชา",
    "😰 วิตกกังวลมาก หาความสงบใจ",
    "👨‍👩‍👧‍👦 ปัญหาครอบครัว ขอพระช่วย",
    "😔 เศร้าใจ อยากมีกำลังใจ",
    "🤔 สับสนในชีวิต ไม่รู้จะเลือกอะไร"
  ];

  return (
    <div className="mt-2 space-y-2">
      {/* First row: Buddhist topics */}
      <div className="flex flex-wrap gap-1.5">
        {buddhistTopics.map((suggestion) => (
          <button
            key={suggestion}
            onClick={() => onQuickMessage(suggestion)}
            className="px-2.5 py-1.5 bg-gradient-to-r from-orange-50 to-amber-50 text-orange-800 text-xs rounded-full border border-orange-300 hover:bg-gradient-to-r hover:from-orange-100 hover:to-amber-100 hover:border-orange-400 transition-all duration-200 shadow-sm"
          >
            {suggestion}
          </button>
        ))}
      </div>
      
      {/* Second row: Everyday concerns */}
      <div className="flex flex-wrap gap-1.5">
        {everydayConcerns.map((suggestion) => (
          <button
            key={suggestion}
            onClick={() => onQuickMessage(suggestion)}
            className="px-2.5 py-1.5 bg-white text-gray-700 text-xs rounded-full border border-gray-200 hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 shadow-sm"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
