import { Link } from "wouter";
import { Button } from "@/components/ui/button";

interface QuestionReminderProps {
  questionsRemaining: number;
}

export default function QuestionReminder({ questionsRemaining }: QuestionReminderProps) {
  // Only show reminder when all free questions are exhausted
  if (questionsRemaining !== 0) return null;

  return (
    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mx-4 mb-4 shadow-sm">
      <div className="flex items-start space-x-3">
        <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0 mt-1">
          <span className="text-orange-600 text-sm">🙏</span>
        </div>
        <div className="flex-1">
          <p className="text-orange-800 text-sm leading-relaxed font-medium mb-2">
            คุณใช้ครบ 4 คำถามฟรีแล้วครับ
          </p>
          <p className="text-orange-700 text-xs leading-relaxed mb-3">
            ฉันหวังว่าคำตอบของฉันจะช่วยคุณได้ไม่มากก็น้อย
          </p>

          <p className="text-orange-700 text-xs leading-relaxed mb-2">
            สามารถสมัครสมาชิกเพื่อรับคำตอบแบบไม่จำกัด เพียง 180 บาทต่อเดือน
          </p>
          <p className="text-orange-600 text-xs leading-relaxed mb-2">
            หรือจะรอพรุ่งนี้ก็ได้ครับ จะมีคำถามฟรี 4 ข้อใหม่ให้ใช้อีก
          </p>
          <p className="text-orange-600 text-xs leading-relaxed font-medium mb-3">
            ขอให้คุณมีความสงบในใจเสมอ
          </p>
          
          <div className="flex flex-col gap-2">
            <Link href="/subscribe">
              <Button className="w-full bg-orange-600 hover:bg-orange-700 text-white text-xs px-4 py-2 h-8">
                สมัครสมาชิก 180 บาท/เดือน (ไม่จำกัด)
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}