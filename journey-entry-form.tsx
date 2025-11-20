import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X } from "lucide-react";
import { useCreateJourneyEntry } from "@/hooks/use-journey";
import { useToast } from "@/hooks/use-toast";
import { addTravelLog, type StoredTravelLog } from "@/lib/utils";

const formSchema = z.object({
  type: z.enum(["meditation", "reflection", "teaching", "practice"]),
  title: z.string().min(1, "กรุณากรอกหัวข้อ"),
  description: z.string().optional(),
  duration: z.number().optional(),
  mood: z.enum(["peaceful", "focused", "grateful", "contemplative", "joyful", "struggling"]).optional(),
  insights: z.string().optional(),
});

interface JourneyEntryFormProps {
  sessionId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function JourneyEntryForm({ sessionId, onClose, onSuccess }: JourneyEntryFormProps) {
  const { toast } = useToast();
  const createEntry = useCreateJourneyEntry(sessionId);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: "meditation",
      title: "",
      description: "",
      duration: undefined,
      mood: undefined,
      insights: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      // Save to localStorage first
      const travelLog: StoredTravelLog = {
        id: crypto.randomUUID(),
        sessionId,
        type: values.type,
        title: values.title,
        description: values.description || undefined,
        duration: values.duration || undefined,
        mood: values.mood || undefined,
        insights: values.insights || undefined,
        createdAt: new Date().toISOString()
      };
      
      addTravelLog(travelLog);

      // Then try to sync with server
      try {
        await createEntry.mutateAsync({
          ...values,
          sessionId,
          duration: values.duration || null,
          mood: values.mood || null,
          description: values.description || null,
          insights: values.insights || null,
        });
      } catch (serverError) {
        console.warn("Failed to sync travel log to server, but saved locally:", serverError);
      }
      
      toast({
        title: "บันทึกสำเร็จ",
        description: "บันทึกการปฏิบัติธรรมเรียบร้อยแล้ว",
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
        <CardTitle>บันทึกการปฏิบัติธรรม</CardTitle>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ประเภทการปฏิบัติ</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="เลือกประเภทการปฏิบัติ" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="meditation">นั่งสมาधิ</SelectItem>
                      <SelectItem value="reflection">ไตร่ตรอง</SelectItem>
                      <SelectItem value="teaching">ศึกษาธรรม</SelectItem>
                      <SelectItem value="practice">ปฏิบัติวิปัสสนา</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>หัวข้อ</FormLabel>
                  <FormControl>
                    <Input placeholder="เช่น การนั่งสมาธิเช้า, ศึกษาสติปัฏฐาน" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ระยะเวลา (นาที)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="30" 
                        {...field}
                        onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="mood"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>อารมณ์/ความรู้สึก</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="เลือกอารมณ์" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="peaceful">สงบ 🕊️</SelectItem>
                        <SelectItem value="focused">มีสมาธิ 🎯</SelectItem>
                        <SelectItem value="grateful">กตัญญู 🙏</SelectItem>
                        <SelectItem value="contemplative">ไตร่ตรอง 🤔</SelectItem>
                        <SelectItem value="joyful">ปิติ 😊</SelectItem>
                        <SelectItem value="struggling">ดิ้นรน 💪</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>รายละเอียด</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="บรรยายสิ่งที่ปฏิบัติ ความรู้สึก หรือประสบการณ์"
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
              name="insights"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ข้อคิดหรือความรู้ที่ได้รับ</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="ความรู้ ข้อคิด หรือธรรมะที่เข้าใจเพิ่มขึ้น"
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
                disabled={createEntry.isPending}
              >
                {createEntry.isPending ? "กำลังบันทึก..." : "บันทึก"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}