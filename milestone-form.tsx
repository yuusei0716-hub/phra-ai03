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
import { useCreateMilestone } from "@/hooks/use-journey";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  title: z.string().min(1, "กรุณากรอกหัวข้อ"),
  description: z.string().optional(),
  category: z.enum(["meditation", "wisdom", "compassion", "mindfulness", "detachment"]),
});

interface MilestoneFormProps {
  sessionId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function MilestoneForm({ sessionId, onClose, onSuccess }: MilestoneFormProps) {
  const { toast } = useToast();
  const createMilestone = useCreateMilestone(sessionId);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "meditation",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      await createMilestone.mutateAsync({
        ...values,
        sessionId,
        description: values.description || null,
      });
      
      toast({
        title: "บันทึกสำเร็จ",
        description: "บันทึกความสำเร็จเรียบร้อยแล้ว",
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
        <CardTitle>บันทึกความสำเร็จทางจิตวิญญาณ</CardTitle>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>หมวดหมู่</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="เลือกหมวดหมู่ความสำเร็จ" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="meditation">สมาธิ 🧘</SelectItem>
                      <SelectItem value="wisdom">ปัญญา 📚</SelectItem>
                      <SelectItem value="compassion">เมตตา ❤️</SelectItem>
                      <SelectItem value="mindfulness">สติ 🌸</SelectItem>
                      <SelectItem value="detachment">วิตกวิจาร 🍃</SelectItem>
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
                  <FormLabel>หัวข้อความสำเร็จ</FormLabel>
                  <FormControl>
                    <Input placeholder="เช่น นั่งสมาธิได้ 1 ชั่วโมง, เข้าใจอริยสัจ 4" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>รายละเอียด</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="อธิบายความสำเร็จนี้ วิธีที่บรรลุ และความรู้สึก"
                      className="min-h-[100px]"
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
                disabled={createMilestone.isPending}
              >
                {createMilestone.isPending ? "กำลังบันทึก..." : "บันทึก"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}