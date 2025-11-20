import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Star, Sparkles } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertReviewSchema, type InsertReview } from "@shared/schema";
import { addReview, type StoredReview } from "@/lib/utils";

interface ReviewFormProps {
  sessionId: string;
  onSuccess?: () => void;
}

export default function ReviewForm({ sessionId, onSuccess }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<InsertReview>({
    resolver: zodResolver(insertReviewSchema.extend({
      rating: insertReviewSchema.shape.rating.refine(val => val > 0, "กรุณาให้คะแนน")
    })),
    defaultValues: {
      sessionId,
      rating: 0,
      reviewText: "",
      reviewerName: undefined,
      isAnonymous: false,
      isPublic: true,
    },
  });

  const createReviewMutation = useMutation({
    mutationFn: async (data: InsertReview) => {
      // Save to localStorage first
      const storedReview: StoredReview = {
        id: crypto.randomUUID(),
        sessionId: data.sessionId,
        rating: data.rating,
        reviewText: data.reviewText,
        reviewerName: data.reviewerName || undefined,
        isAnonymous: data.isAnonymous || false,
        isPublic: data.isPublic !== false,
        createdAt: new Date().toISOString()
      };
      
      addReview(storedReview);
      
      // Then try to sync with server
      try {
        return await apiRequest("POST", "/api/reviews", data);
      } catch (error) {
        console.warn("Failed to sync review to server, but saved locally:", error);
        return { success: true, local: true };
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reviews"] });
      queryClient.invalidateQueries({ queryKey: ["/api/merit/status"] });
      toast({
        title: "ขอบคุณสำหรับรีวิว! 🙏",
        description: "รีวิวของคุณได้ถูกบันทึกเรียบร้อยแล้ว",
      });
      form.reset();
      setRating(0);
      onSuccess?.();
    },
    onError: (error) => {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถบันทึกรีวิวได้ กรุณาลองใหม่อีกครั้ง",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertReview) => {
    createReviewMutation.mutate({
      ...data,
      rating,
    });
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="text-center bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-t-lg">
        <CardTitle className="flex items-center justify-center gap-2">
          <Star className="w-5 h-5" />
          แบ่งปันประสบการณ์กับพระเอไอ
        </CardTitle>
        <p className="text-orange-100 text-sm">ความคิดเห็นของคุณมีค่าสำหรับเรา 🙏</p>
        <div className="flex items-center justify-center gap-1 text-yellow-200 text-sm font-medium mt-2">
          <Sparkles className="w-4 h-4" />
          <span>แบ่งปันประสบการณ์ของคุณ</span>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Star Rating */}
            <div className="space-y-2">
              <FormLabel>ให้คะแนนประสบการณ์ของคุณ</FormLabel>
              <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className="focus:outline-none"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                  >
                    <Star
                      className={`w-8 h-8 transition-colors ${
                        star <= (hoverRating || rating)
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
              {rating > 0 && (
                <p className="text-sm text-gray-600">
                  {rating === 1 && "ไม่พอใจ"}
                  {rating === 2 && "พอใช้"}
                  {rating === 3 && "ปานกลาง"}
                  {rating === 4 && "ดี"}
                  {rating === 5 && "ยอดเยี่ยม"}
                </p>
              )}
            </div>

            <FormField
              control={form.control}
              name="reviewText"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>เล่าประสบการณ์ของคุณ</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="พระเอไอช่วยคุณอย่างไร? คำแนะนำใดที่มีประโยชน์สำหรับคุณ?"
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="reviewerName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ชื่อของคุณ (ไม่บังคับ)</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="ชื่อหรือนามแฝงของคุณ" 
                      value={field.value || ""}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      name={field.name}
                      ref={field.ref}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-3">
              <FormField
                control={form.control}
                name="isAnonymous"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="text-sm">
                        แสดงรีวิวแบบไม่ระบุชื่อ
                      </FormLabel>
                    </div>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isPublic"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="text-sm">
                        อนุญาตให้แสดงรีวิวนี้สำหรับผู้อื่น
                      </FormLabel>
                    </div>
                  </FormItem>
                )}
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-orange-600 hover:bg-orange-700"
              disabled={createReviewMutation.isPending || rating === 0}
            >
              {createReviewMutation.isPending ? "กำลังบันทึก..." : "ส่งรีวิว"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}