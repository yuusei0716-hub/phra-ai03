import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sun, Moon, Star } from "lucide-react";

export function DailyBlessing() {
  const [currentBlessing, setCurrentBlessing] = useState<string>("");
  const [timeOfDay, setTimeOfDay] = useState<"morning" | "afternoon" | "evening" | "night">("morning");

  useEffect(() => {
    const hour = new Date().getHours();
    let period: "morning" | "afternoon" | "evening" | "night";
    
    if (hour >= 6 && hour < 12) period = "morning";
    else if (hour >= 12 && hour < 17) period = "afternoon";
    else if (hour >= 17 && hour < 21) period = "evening";
    else period = "night";
    
    setTimeOfDay(period);
    setCurrentBlessing(getBlessingForTime(period));
  }, []);

  const getBlessingForTime = (period: "morning" | "afternoon" | "evening" | "night") => {
    const blessings = {
      morning: [
        "สวัสดีตอนเช้าครับ 🙏 ขอให้วันนี้เป็นวันที่เต็มไปด้วยสติ ปัญญา และเมตตา",
        "สาธุ ๆ ๆ ขอให้เริ่มต้นวันใหม่ด้วยใจที่สะอาด และจิตที่เบิกบาน",
        "อรุณสวัสดิ์ครับ ขอให้ทุกก้าวที่เดินไปวันนี้ นำพาสู่ความเข้าใจในธรรม",
        "ขอให้วันนี้เป็นวันแห่งการเรียนรู้ และการปฏิบัติธรรมที่ดีงาม",
      ],
      afternoon: [
        "สวัสดีตอนบ่ายครับ ขอให้พักผ่อนจิตใจ และระลึกถึงความไม่เที่ยงของสรรพสิ่ง",
        "ขอให้ช่วงบ่ายนี้เป็นเวลาแห่งการไตร่ตรอง และสำรวจจิตใจ",
        "สาธุครับ ขอให้มีสติในทุกลมหายใจ และความสงบในทุกขณะ",
      ],
      evening: [
        "สวัสดีตอนเย็นครับ ขอให้ทบทวนบุญกุศลที่ได้ทำไปในวันนี้",
        "ขอให้จิตใจสงบ และอุทิศบุญกุศลให้แก่สรรพสัตว์ทั้งหลาย",
        "สาธุ ขอให้ปล่อยวางความวิตกกังวล และเข้าสู่ความสงบ",
        "ขอให้เย็นนี้เป็นเวลาแห่งการอภัยและการให้อภัย",
      ],
      night: [
        "สวัสดีตอนกลางคืนครับ ขอให้หลับให้สบาย และฝันดีในธรรม",
        "ขอให้ความมืดของคืนนี้ เป็นความสว่างแห่งปัญญา",
        "สาธุครับ ขอให้จิตใจสงบ และพร้อมสำหรับวันใหม่",
      ],
    };

    const periodBlessings = blessings[period];
    return periodBlessings[Math.floor(Math.random() * periodBlessings.length)];
  };

  const getTimeIcon = () => {
    switch (timeOfDay) {
      case "morning": return <Sun className="w-5 h-5 text-yellow-500" />;
      case "afternoon": return <Sun className="w-5 h-5 text-orange-500" />;
      case "evening": return <Moon className="w-5 h-5 text-blue-500" />;
      case "night": return <Star className="w-5 h-5 text-purple-500" />;
    }
  };

  const getTimeGreeting = () => {
    switch (timeOfDay) {
      case "morning": return "พรเช้า";
      case "afternoon": return "พรบ่าย";
      case "evening": return "พรเย็น";
      case "night": return "พรค่ำ";
    }
  };

  return (
    <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200 shadow-sm">
      <CardContent className="p-4 text-center space-y-3">
        <div className="flex items-center justify-center space-x-2">
          {getTimeIcon()}
          <span className="text-orange-600">🪷</span>
          <span className="text-sm font-medium text-orange-800">{getTimeGreeting()}</span>
        </div>
        
        <p className="text-sm text-gray-700 leading-relaxed">
          {currentBlessing}
        </p>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCurrentBlessing(getBlessingForTime(timeOfDay))}
          className="text-orange-600 hover:bg-orange-100 text-xs"
        >
          รับพรใหม่
        </Button>
      </CardContent>
    </Card>
  );
}