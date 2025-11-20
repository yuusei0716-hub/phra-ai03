import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Heart, Star, Gift, Calendar, Users } from "lucide-react";
// import { MeritDedicationDialog } from "./merit-dedication-dialog";

interface MeritData {
  currentMerit: number;
  totalMeritEarned: number;
  meritStreak: number;
  recentActions: Array<{
    actionType: string;
    meritPoints: number;
    description: string;
    createdAt: string;
  }>;
  todayEvents: Array<{
    name: string;
    eventType: string;
    meritMultiplier: number;
  }>;
  meritLevel: {
    level: number;
    name: string;
    nextLevelAt: number;
    progress: number;
  };
  canAffordConversation: boolean;
  conversationCost: number;
}

export function MeritDisplay() {
  const [showDedication, setShowDedication] = useState(false);
  const [showMeritHistory, setShowMeritHistory] = useState(false);

  const { data: meritData, isLoading } = useQuery<MeritData>({
    queryKey: ["/api/merit/status"],
    refetchInterval: 5000, // Refresh every 5 seconds to catch merit updates
    staleTime: 0, // Always consider data stale to ensure fresh updates
  });

  const getMeritLevelInfo = (totalMerit: number) => {
    const levels = [
      { level: 1, name: "ศิษย์ใหม่", threshold: 0 },
      { level: 2, name: "ผู้ปฏิบัติดี", threshold: 100 },
      { level: 3, name: "ผู้มีปัญญา", threshold: 300 },
      { level: 4, name: "ผู้เข้าใจธรรม", threshold: 600 },
      { level: 5, name: "ผู้มีสติ", threshold: 1000 },
      { level: 6, name: "ผู้มีเมตตา", threshold: 1500 },
      { level: 7, name: "ผู้ปลอดวิตก", threshold: 2200 },
      { level: 8, name: "ผู้หลุดพ้น", threshold: 3000 },
    ];

    let currentLevel = levels[0];
    for (let i = levels.length - 1; i >= 0; i--) {
      if (totalMerit >= levels[i].threshold) {
        currentLevel = levels[i];
        break;
      }
    }

    const nextLevel = levels.find(l => l.threshold > totalMerit);
    const progress = nextLevel 
      ? ((totalMerit - currentLevel.threshold) / (nextLevel.threshold - currentLevel.threshold)) * 100
      : 100;

    return {
      level: currentLevel.level,
      name: currentLevel.name,
      nextLevelAt: nextLevel?.threshold || currentLevel.threshold,
      progress: Math.min(progress, 100),
    };
  };

  if (isLoading) {
    return (
      <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
        <CardContent className="p-4 text-center">
          <div className="animate-pulse space-y-2">
            <div className="h-4 bg-amber-200 rounded w-3/4 mx-auto"></div>
            <div className="h-8 bg-amber-200 rounded w-1/2 mx-auto"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const levelInfo = meritData ? getMeritLevelInfo(meritData.totalMeritEarned) : null;
  const todayIsSpecial = meritData?.todayEvents && meritData.todayEvents.length > 0;

  return (
    <>
      <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200 shadow-lg">
        <CardContent className="p-4 space-y-3">
          {/* Special Buddhist Day Banner */}
          {todayIsSpecial && (
            <div className="bg-gradient-to-r from-orange-600 to-amber-600 text-white p-3 rounded-lg text-center mb-3">
              <Calendar className="w-4 h-4 inline mr-2" />
              <span className="text-sm font-medium">
                วันพระ - บุญจะได้เท่าตัว! 🙏
              </span>
            </div>
          )}

          {/* Merit Points Display */}
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center space-x-2">
              <span className="text-orange-600">🪷</span>
              <span className="text-2xl font-bold text-orange-800">
                {meritData?.currentMerit.toLocaleString() || 0}
              </span>
              <span className="text-sm text-orange-600">บุญ</span>
            </div>
            
            {/* Merit Level */}
            {levelInfo && (
              <div className="space-y-1">
                <Badge variant="outline" className="border-orange-300 text-orange-700">
                  {levelInfo.name} (ระดับ {levelInfo.level})
                </Badge>
                <Progress value={levelInfo.progress} className="h-2" />
                <p className="text-xs text-gray-600">
                  อีก {(levelInfo.nextLevelAt - (meritData?.totalMeritEarned || 0)).toLocaleString()} บุญ เพื่อขึ้นระดับ
                </p>
              </div>
            )}

            {/* Conversation Options Info */}
            {meritData && (
              <div className="bg-orange-100 p-2 rounded-lg text-center">
                <div className="text-xs text-orange-700 mb-1">วิธีการสนทนา</div>
                <div className="text-xs text-gray-600 space-y-1">
                  <div>🎁 คำถามฟรี 4 ข้อต่อวัน</div>
                  <div className="flex items-center justify-center space-x-2">
                    <span>หรือใช้ {meritData.conversationCost} บุญ</span>
                    <div className={`w-2 h-2 rounded-full ${meritData.canAffordConversation ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  </div>
                  {!meritData.canAffordConversation && (
                    <div className="text-xs text-gray-500">
                      ต้องการอีก {meritData.conversationCost - meritData.currentMerit} บุญ
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Merit Streak */}
            {meritData && meritData.meritStreak > 0 && (
              <div className="flex items-center justify-center space-x-1 text-orange-600">
                <Star className="w-4 h-4" />
                <span className="text-sm">
                  ปฏิบัติต่อเนื่อง {meritData.meritStreak} วัน
                </span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDedication(true)}
              className="text-orange-700 border-orange-300 hover:bg-orange-50"
            >
              <Heart className="w-4 h-4 mr-1" />
              อุทิศบุญ
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowMeritHistory(true)}
              className="text-orange-700 border-orange-300 hover:bg-orange-50"
            >
              <Gift className="w-4 h-4 mr-1" />
              ประวัติบุญ
            </Button>
          </div>

          {/* Recent Merit Actions */}
          {meritData?.recentActions && meritData.recentActions.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs font-medium text-orange-800">การทำบุญล่าสุด:</p>
              {meritData.recentActions.slice(0, 2).map((action, index) => (
                <div key={index} className="flex justify-between items-center text-xs bg-white/50 p-2 rounded">
                  <span className="text-gray-700">{action.description}</span>
                  <Badge variant="secondary" className="text-orange-700">
                    +{action.meritPoints} บุญ
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Merit Dedication Dialog */}
      {showDedication && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-bold text-orange-800 mb-4">อุทิศบุญ</h3>
            <p className="text-sm text-gray-600 mb-4">ฟีเจอร์นี้จะเปิดให้ใช้งานเร็วๆ นี้</p>
            <Button onClick={() => setShowDedication(false)} className="w-full">
              ปิด
            </Button>
          </div>
        </div>
      )}

      {/* Merit History Dialog */}
      <Dialog open={showMeritHistory} onOpenChange={setShowMeritHistory}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>ประวัติการทำบุญ</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {meritData?.recentActions?.map((action, index) => (
              <div key={index} className="flex justify-between items-start p-3 bg-amber-50 rounded">
                <div className="flex-1">
                  <p className="text-sm font-medium">{action.description}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(action.createdAt).toLocaleDateString('th-TH')}
                  </p>
                </div>
                <Badge variant="secondary" className="text-orange-700">
                  +{action.meritPoints} บุญ
                </Badge>
              </div>
            )) || (
              <p className="text-center text-gray-500 py-4">ยังไม่มีประวัติการทำบุญ</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}