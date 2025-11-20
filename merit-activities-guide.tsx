import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Heart, MessageCircle, BookOpen, Gift, Calendar, Star } from "lucide-react";

export function MeritActivitiesGuide() {
  const activities = [
    {
      name: "เข้าสู่วัดธรรมปัญญา",
      description: "รับบุญทุกครั้งที่เข้ามาเยี่ยมวัด (วันละ 1 ครั้ง)",
      merit: 10,
      icon: <Heart className="w-4 h-4" />,
      frequency: "ทุกวัน",
      color: "bg-green-100 text-green-800"
    },
    {
      name: "ถามคำถามธรรม",
      description: "ได้รับบุญจากการแสวงหาความรู้ทางธรรม",
      merit: 1,
      icon: <MessageCircle className="w-4 h-4" />,
      frequency: "ทุกคำถาม",
      color: "bg-blue-100 text-blue-800"
    },
    {
      name: "รับฟังคำสอน",
      description: "ได้รับบุญจากการรับฟังธรรมคำสอนของพระ",
      merit: 2,
      icon: <BookOpen className="w-4 h-4" />,
      frequency: "ทุกคำตอบ",
      color: "bg-orange-100 text-orange-800"
    },
    {
      name: "ทำบุญสนับสนุน",
      description: "ได้รับบุญมากมายจากการสนับสนุนวัดธรรมปัญญา",
      merit: 100,
      icon: <Gift className="w-4 h-4" />,
      frequency: "การสมัคร",
      color: "bg-amber-100 text-amber-800"
    },
    {
      name: "เขียนรีวิว",
      description: "ได้รับบุญจากการแบ่งปันประสบการณ์กับผู้อื่น",
      merit: 20,
      icon: <Star className="w-4 h-4" />,
      frequency: "ทุกรีวิว",
      color: "bg-purple-100 text-purple-800"
    },

  ];

  const levels = [
    { level: 1, name: "ศิษย์ใหม่", merit: 0, color: "text-gray-600" },
    { level: 2, name: "ผู้ปฏิบัติดี", merit: 100, color: "text-green-600" },
    { level: 3, name: "ผู้มีปัญญา", merit: 300, color: "text-blue-600" },
    { level: 4, name: "ผู้เข้าใจธรรม", merit: 600, color: "text-orange-600" },
    { level: 5, name: "ผู้มีสติ", merit: 1000, color: "text-purple-600" },
    { level: 6, name: "ผู้มีเมตตา", merit: 1500, color: "text-pink-600" },
    { level: 7, name: "ผู้ปลอดวิตก", merit: 2200, color: "text-indigo-600" },
    { level: 8, name: "ผู้หลุดพ้น", merit: 3000, color: "text-amber-600" }
  ];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-orange-600 hover:bg-orange-50">
          <Star className="w-4 h-4 mr-1" />
          วิธีทำบุญ
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-orange-800">🪷 วิธีการสั่งสมบุญ</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Activities Section */}
          <div>
            <h3 className="text-lg font-semibold text-orange-800 mb-3">กิจกรรมที่ช่วยสั่งสมบุญ</h3>
            <div className="space-y-3">
              {activities.map((activity, index) => (
                <Card key={index} className="border-orange-200">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3 flex-1">
                        <div className="text-orange-600 mt-0.5">
                          {activity.icon}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{activity.name}</h4>
                          <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                          <div className="flex items-center space-x-2 mt-2">
                            <Badge variant="secondary" className={activity.color}>
                              +{activity.merit} บุญ
                            </Badge>
                            <span className="text-xs text-gray-500">{activity.frequency}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Levels Section */}
          <div>
            <h3 className="text-lg font-semibold text-orange-800 mb-3">ระดับทางจิตวิญญาณ</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {levels.map((level, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-orange-200 flex items-center justify-center text-orange-800 text-sm font-bold">
                      {level.level}
                    </div>
                    <div>
                      <p className={`font-medium ${level.color}`}>{level.name}</p>
                      <p className="text-xs text-gray-500">{level.merit.toLocaleString()} บุญ</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tips Section */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <h4 className="font-medium text-amber-800 mb-2">💡 เคล็ดลับการสั่งสมบุญ</h4>
            <ul className="text-sm text-amber-700 space-y-1">
              <li>• เข้ามาเยี่ยมวัดทุกวันเพื่อรับบุญประจำวัน</li>
              <li>• ถามคำถามที่มีความหมายเพื่อเรียนรู้ธรรม</li>
              <li>• ตั้งใจฟังคำสอนของพระอย่างใส่ใจ</li>

              <li>• พิจารณาทำบุญสนับสนุนวัดเพื่อบุญใหญ่</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}