import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";
import { useCreateReflection } from "@/hooks/use-journey";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  date: z.string().min(1, "กรุณาเลือกวันที่"),
  gratitude: z.string().optional(),
  challenges: z.string().optional(),
  lessons: z.string().optional(),
  intentions: z.string().optional(),
});

interface ReflectionFormProps {
  sessionId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ReflectionForm({ sessionId, onClose, onSuccess }: ReflectionFormProps) {
  const { toast } = useToast();
  const createReflection = useCreateReflection(sessionId);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      gratitude: "",
      challenges: "",
      lessons: "",
      intentions: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      await createReflection.mutateAsync({
        ...values,
        sessionId,
        gratitude: values.gratitude || null,
        challenges: values.challenges || null,
        lessons: values.lessons || null,
        intentions: values.intentions || null,
      });
      
      toast({
        title: "บันทึกสำเร็จ",
        description: "บันทึกการสะท้อนใจเรียบร้อยแล้ว",
      });
      
      onSuccess();
    } catch (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถบันทึกได้ กรุณาลองใหม่อีกครั้ง",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>การสะท้อนใจประจำวัน</CardTitle>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>วันที่</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="gratitude"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>🙏 สิ่งที่รู้สึกขอบคุณในวันนี้</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="สิ่งดีๆ ที่เกิดขึ้น คนที่ช่วยเหลือ หรือโอกาสที่ได้รับ"
                      className="min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="challenges"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>💪 ความท้าทายที่เผชิญ</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="อุปสรรค ความยากลำบาก หรือสิ่งที่ต้องปรับปรุง"
                      className="min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="lessons"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>📚 บทเรียนที่ได้รับ</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="สิ่งที่เรียนรู้ ข้อคิดดีๆ หรือความเข้าใจใหม่"
                      className="min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="intentions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>🎯 เจตนาสำหรับวันพรุ่งนี้</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="สิ่งที่จะทำดีขึ้น เป้าหมาย หรือการปฏิบัติที่ตั้งใจ"
                      className="min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                ยกเลิก
              </Button>
              <Button 
                type="submit" 
                className="bg-orange-600 hover:bg-orange-700"
                disabled={createReflection.isPending}
              >
                {createReflection.isPending ? "กำลังบันทึก..." : "บันทึก"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}