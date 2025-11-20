import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Heart, Lightbulb, Clock, Award, BookOpen } from "lucide-react";
import JourneyEntryForm from "./journey-entry-form";
import MilestoneForm from "./milestone-form";
import ReflectionForm from "./reflection-form";
import { useJourneyData } from "@/hooks/use-journey";
import { getStoredTravelLogs, type StoredTravelLog } from "@/lib/utils";

interface SpiritualJourneyProps {
  sessionId: string;
}

export default function SpiritualJourney({ sessionId }: SpiritualJourneyProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [showEntryForm, setShowEntryForm] = useState(false);
  const [showMilestoneForm, setShowMilestoneForm] = useState(false);
  const [showReflectionForm, setShowReflectionForm] = useState(false);
  const [localTravelLogs, setLocalTravelLogs] = useState<StoredTravelLog[]>([]);

  const { 
    journeyEntries, 
    milestones, 
    reflections, 
    isLoading 
  } = useJourneyData(sessionId);

  // Load travel logs from localStorage
  useEffect(() => {
    const stored = getStoredTravelLogs();
    setLocalTravelLogs(stored);
  }, [showEntryForm]); // Refresh when form is submitted

  const getMoodIcon = (mood: string | null) => {
    switch (mood) {
      case 'peaceful': return '🕊️';
      case 'focused': return '🎯';
      case 'grateful': return '🙏';
      case 'contemplative': return '🤔';
      case 'joyful': return '😊';
      case 'struggling': return '💪';
      default: return '🧘';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'meditation': return '🧘';
      case 'wisdom': return '📚';
      case 'compassion': return '❤️';
      case 'mindfulness': return '🌸';
      case 'detachment': return '🍃';
      default: return '✨';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin w-8 h-8 border-4 border-orange-400 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-orange-800 mb-2">การเดินทางทางจิตวิญญาณ</h1>
        <p className="text-orange-600">ติดตามความก้าวหน้าในการปฏิบัติธรรมของท่าน</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">ภาพรวม</TabsTrigger>
          <TabsTrigger value="entries">บันทึกการปฏิบัติ</TabsTrigger>
          <TabsTrigger value="milestones">ความสำเร็จ</TabsTrigger>
          <TabsTrigger value="reflections">การสะท้อนใจ</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">บันทึกการปฏิบัติ</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{journeyEntries?.length || 0}</div>
                <p className="text-xs text-muted-foreground">รายการทั้งหมด</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">ความสำเร็จ</CardTitle>
                <Award className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{milestones?.length || 0}</div>
                <p className="text-xs text-muted-foreground">เป้าหมายที่บรรลุ</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">การสะท้อนใจ</CardTitle>
                <Heart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{reflections?.length || 0}</div>
                <p className="text-xs text-muted-foreground">วันที่บันทึก</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>การปฏิบัติล่าสุด</CardTitle>
            </CardHeader>
            <CardContent>
              {journeyEntries && journeyEntries.length > 0 ? (
                <div className="space-y-3">
                  {journeyEntries.slice(0, 3).map((entry) => (
                    <div key={entry.id} className="flex items-center space-x-3 p-3 bg-orange-50 rounded-lg">
                      <div className="text-2xl">{getMoodIcon(entry.mood)}</div>
                      <div className="flex-1">
                        <h4 className="font-medium text-orange-800">{entry.title}</h4>
                        <p className="text-sm text-orange-600">{entry.type}</p>
                      </div>
                      {entry.duration && (
                        <Badge variant="secondary" className="text-xs">
                          {entry.duration} นาที
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">ยังไม่มีการบันทึกการปฏิบัติ</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="entries" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-orange-800">บันทึกการปฏิบัติธรรม</h2>
            <Button onClick={() => setShowEntryForm(true)} className="bg-orange-600 hover:bg-orange-700">
              เพิ่มบันทึกใหม่
            </Button>
          </div>

          {showEntryForm && (
            <JourneyEntryForm 
              sessionId={sessionId}
              onClose={() => setShowEntryForm(false)}
              onSuccess={() => {
                setShowEntryForm(false);
                // Refresh data would happen via react-query
              }}
            />
          )}

          <div className="space-y-4">
            {journeyEntries && journeyEntries.length > 0 ? (
              journeyEntries.map((entry) => (
                <Card key={entry.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center space-x-2">
                        <span className="text-2xl">{getMoodIcon(entry.mood)}</span>
                        <span>{entry.title}</span>
                      </CardTitle>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline">{entry.type}</Badge>
                        {entry.duration && (
                          <Badge variant="secondary">
                            <Clock className="w-3 h-3 mr-1" />
                            {entry.duration} นาที
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {entry.description && (
                      <p className="text-gray-700 mb-3">{entry.description}</p>
                    )}
                    {entry.insights && (
                      <div className="bg-orange-50 p-3 rounded-lg">
                        <div className="flex items-center space-x-2 mb-2">
                          <Lightbulb className="w-4 h-4 text-orange-600" />
                          <span className="font-medium text-orange-800">ข้อความรู้</span>
                        </div>
                        <p className="text-orange-700">{entry.insights}</p>
                      </div>
                    )}
                    <div className="mt-3 text-sm text-gray-500 flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(entry.createdAt).toLocaleDateString('th-TH')}</span>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-gray-500 mb-4">ยังไม่มีบันทึกการปฏิบัติ</p>
                  <Button onClick={() => setShowEntryForm(true)} className="bg-orange-600 hover:bg-orange-700">
                    เริ่มบันทึกการปฏิบัติแรก
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="milestones" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-orange-800">ความสำเร็จทางจิตวิญญาณ</h2>
            <Button onClick={() => setShowMilestoneForm(true)} className="bg-orange-600 hover:bg-orange-700">
              เพิ่มความสำเร็จ
            </Button>
          </div>

          {showMilestoneForm && (
            <MilestoneForm 
              sessionId={sessionId}
              onClose={() => setShowMilestoneForm(false)}
              onSuccess={() => setShowMilestoneForm(false)}
            />
          )}

          <div className="space-y-4">
            {milestones && milestones.length > 0 ? (
              milestones.map((milestone) => (
                <Card key={milestone.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center space-x-2">
                        <span className="text-2xl">{getCategoryIcon(milestone.category)}</span>
                        <span>{milestone.title}</span>
                      </CardTitle>
                      <Badge variant="outline">{milestone.category}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {milestone.description && (
                      <p className="text-gray-700 mb-3">{milestone.description}</p>
                    )}
                    <div className="text-sm text-gray-500 flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>บรรลุเมื่อ {new Date(milestone.achievedAt).toLocaleDateString('th-TH')}</span>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-gray-500 mb-4">ยังไม่มีความสำเร็จที่บันทึก</p>
                  <Button onClick={() => setShowMilestoneForm(true)} className="bg-orange-600 hover:bg-orange-700">
                    บันทึกความสำเร็จแรก
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="reflections" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-orange-800">การสะท้อนใจประจำวัน</h2>
            <Button onClick={() => setShowReflectionForm(true)} className="bg-orange-600 hover:bg-orange-700">
              เพิ่มการสะท้อนใจ
            </Button>
          </div>

          {showReflectionForm && (
            <ReflectionForm 
              sessionId={sessionId}
              onClose={() => setShowReflectionForm(false)}
              onSuccess={() => setShowReflectionForm(false)}
            />
          )}

          <div className="space-y-4">
            {reflections && reflections.length > 0 ? (
              reflections.map((reflection) => (
                <Card key={reflection.id}>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      การสะท้อนใจ - {new Date(reflection.date).toLocaleDateString('th-TH')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {reflection.gratitude && (
                      <div>
                        <h4 className="font-medium text-orange-800 mb-2">🙏 สิ่งที่รู้สึกขอบคุณ</h4>
                        <p className="text-gray-700">{reflection.gratitude}</p>
                      </div>
                    )}
                    {reflection.challenges && (
                      <div>
                        <h4 className="font-medium text-orange-800 mb-2">💪 ความท้าทาย</h4>
                        <p className="text-gray-700">{reflection.challenges}</p>
                      </div>
                    )}
                    {reflection.lessons && (
                      <div>
                        <h4 className="font-medium text-orange-800 mb-2">📚 บทเรียนที่ได้</h4>
                        <p className="text-gray-700">{reflection.lessons}</p>
                      </div>
                    )}
                    {reflection.intentions && (
                      <div>
                        <h4 className="font-medium text-orange-800 mb-2">🎯 เจตนาสำหรับวันต่อไป</h4>
                        <p className="text-gray-700">{reflection.intentions}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-gray-500 mb-4">ยังไม่มีการสะท้อนใจ</p>
                  <Button onClick={() => setShowReflectionForm(true)} className="bg-orange-600 hover:bg-orange-700">
                    เริ่มการสะท้อนใจแรก
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}