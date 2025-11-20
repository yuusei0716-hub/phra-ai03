import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Star, User, Calendar } from "lucide-react";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import type { Review } from "@shared/schema";
import { getStoredReviews, type StoredReview } from "@/lib/utils";

export default function ReviewList() {
  const [localReviews, setLocalReviews] = useState<StoredReview[]>([]);
  const { data: serverReviews, isLoading } = useQuery<Review[]>({
    queryKey: ["/api/reviews"],
  });

  // Load stored reviews from localStorage
  useEffect(() => {
    const stored = getStoredReviews();
    setLocalReviews(stored);
  }, []);

  // Merge local and server reviews
  const allReviews = [...localReviews, ...(serverReviews || [])];
  
  // Sort by creation date (newest first)
  const sortedReviews = allReviews.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-2">
                <div className="h-4 bg-gray-200 rounded w-20"></div>
                <div className="h-4 bg-gray-200 rounded w-16"></div>
              </div>
              <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!sortedReviews || sortedReviews.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 mb-2">ยังไม่มีรีวิว</p>
          <p className="text-sm text-gray-400">เป็นคนแรกที่แบ่งปันประสบการณ์กับพระเอไอ</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {sortedReviews.map((review) => (
        <Card key={review.id} className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= review.rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-medium text-orange-600">
                  {review.rating === 5 && "ยอดเยี่ยม"}
                  {review.rating === 4 && "ดี"}
                  {review.rating === 3 && "ปานกลาง"}
                  {review.rating === 2 && "พอใช้"}
                  {review.rating === 1 && "ต้องปรับปรุง"}
                </span>
              </div>
              <div className="flex items-center text-xs text-gray-500">
                <Calendar className="w-3 h-3 mr-1" />
                {format(new Date(review.createdAt), "d MMM yyyy", { locale: th })}
              </div>
            </div>
            
            <p className="text-gray-700 mb-3 leading-relaxed">
              {review.reviewText}
            </p>
            
            <div className="flex items-center text-sm text-gray-500">
              <User className="w-4 h-4 mr-1" />
              {review.isAnonymous || !review.reviewerName
                ? "ไม่ระบุชื่อ"
                : review.reviewerName}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}