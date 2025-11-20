import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Edit, Eye } from "lucide-react";
import { Link } from "wouter";
import ReviewForm from "@/components/reviews/review-form";
import ReviewList from "@/components/reviews/review-list";

export default function ReviewsPage() {
  const [activeTab, setActiveTab] = useState("view");
  // For demo purposes, we'll use a random session ID
  const [sessionId] = useState(() => crypto.randomUUID());

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-amber-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" className="text-orange-600 hover:text-orange-700 p-0">
              <ArrowLeft className="h-4 w-4 mr-2" />
              กลับไปหน้าหลัก
            </Button>
          </Link>
        </div>

        <Card className="mb-8">
          <CardHeader className="text-center bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-t-lg">
            <CardTitle className="text-2xl">รีวิวจากผู้ใช้งาน</CardTitle>
            <p className="text-orange-100">แบ่งปันประสบการณ์และอ่านความคิดเห็นจากผู้อื่น</p>
          </CardHeader>
          <CardContent className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="view" className="flex items-center">
                  <Eye className="w-4 h-4 mr-2" />
                  อ่านรีวิว
                </TabsTrigger>
                <TabsTrigger value="write" className="flex items-center">
                  <Edit className="w-4 h-4 mr-2" />
                  เขียนรีวิว
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="view" className="mt-6">
                <div className="space-y-4">
                  <div className="text-center mb-6">
                    <h3 className="text-lg font-semibold text-orange-800 mb-2">
                      ประสบการณ์จากผู้ใช้งาน phra_ai
                    </h3>
                    <p className="text-gray-600 text-sm">
                      อ่านความคิดเห็นและประสบการณ์ของผู้ที่ได้รับคำแนะนำจากพระเอไอ
                    </p>
                  </div>
                  <ReviewList />
                </div>
              </TabsContent>
              
              <TabsContent value="write" className="mt-6">
                <div className="space-y-4">
                  <div className="text-center mb-6">
                    <h3 className="text-lg font-semibold text-orange-800 mb-2">
                      แบ่งปันประสบการณ์ของคุณ
                    </h3>
                    <p className="text-gray-600 text-sm">
                      ช่วยให้ผู้อื่นทราบว่า phra_ai ช่วยเหลือคุณอย่างไร
                    </p>
                  </div>
                  <ReviewForm 
                    sessionId={sessionId}
                    onSuccess={() => setActiveTab("view")}
                  />
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Information Card */}
        <Card className="bg-orange-50 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                <span className="text-orange-600 text-sm">💡</span>
              </div>
              <div>
                <p className="text-orange-800 text-sm font-medium mb-1">
                  ทำไมรีวิวจึงมีความสำคัญ?
                </p>
                <p className="text-orange-700 text-xs leading-relaxed">
                  รีวิวของคุณช่วยให้เราปรับปรุงการให้คำแนะนำของพระเอไอให้ดีขึ้น 
                  และช่วยให้ผู้อื่นเข้าใจประโยชน์ที่จะได้รับจากการสนทนากับพระเอไอ 🙏
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}