import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Heart, Users } from "lucide-react";

interface MeritDedicationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentMerit: number;
}

export function MeritDedicationDialog({ open, onOpenChange, currentMerit }: MeritDedicationDialogProps) {
  const [dedicatedTo, setDedicatedTo] = useState("");
  const [relationship, setRelationship] = useState("");
  const [customRelationship, setCustomRelationship] = useState("");
  const [meritAmount, setMeritAmount] = useState(10);
  const [message, setMessage] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const dedicateMeritMutation = useMutation({
    mutationFn: async (data: {
      dedicatedTo: string;
      relationship: string;
      meritAmount: number;
      message?: string;
    }) => {
      const response = await apiRequest("POST", "/api/merit/dedicate", data);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "ไม่สามารถอุทิศบุญได้");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "อุทิศบุญสำเร็จ 🙏",
        description: "ขออนุโมทนาบุญ ขอให้บุญนี้ส่งผลดีแก่ท่านและผู้ที่ได้รับการอุทิศ",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/merit/status"] });
      onOpenChange(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setDedicatedTo("");
    setRelationship("");
    setCustomRelationship("");
    setMeritAmount(10);
    setMessage("");
  };

  const handleSubmit = () => {
    if (!dedicatedTo.trim()) {
      toast({
        title: "กรุณากรอกข้อมูล",
        description: "กรุณาระบุชื่อผู้ที่ต้องการอุทิศบุญให้",
        variant: "destructive",
      });
      return;
    }

    if (meritAmount > currentMerit) {
      toast({
        title: "บุญไม่เพียงพอ",
        description: "คุณมีบุญไม่เพียงพอสำหรับการอุทิศครั้งนี้",
        variant: "destructive",
      });
      return;
    }

    const finalRelationship = relationship === "อื่นๆ" ? customRelationship : relationship;

    dedicateMeritMutation.mutate({
      dedicatedTo: dedicatedTo.trim(),
      relationship: finalRelationship,
      meritAmount,
      message: message.trim() || undefined,
    });
  };

  const relationshipOptions = [
    "พ่อ", "แม่", "ปู่", "ย่า", "ตา", "ยาย",
    "พี่", "น้อง", "ลูก", "หลาน",
    "สามี", "ภรรยา", "แฟน",
    "เพื่อน", "ครู", "อาจารย์",
    "ผู้มีพระคุณ", "ผู้ล่วงลับ",
    "สัตว์เลี้ยง", "สรรพสัตว์",
    "อื่นๆ"
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2 text-orange-800">
            <Heart className="w-5 h-5" />
            <span>อุทิศบุญให้ผู้อื่น</span>
          </DialogTitle>
          <p className="text-sm text-gray-600 mt-2">
            การอุทิศบุญเป็นการแบ่งปันความดีและส่งเมตตาให้แก่ผู้อื่น 🙏
          </p>
        </DialogHeader>

        <div className="space-y-4">
          {/* Current Merit Display */}
          <div className="bg-amber-50 p-3 rounded-lg text-center">
            <p className="text-sm text-gray-600">บุญที่มีอยู่</p>
            <p className="text-2xl font-bold text-orange-800">{currentMerit.toLocaleString()} บุญ</p>
          </div>

          {/* Dedicated To */}
          <div className="space-y-2">
            <Label htmlFor="dedicatedTo">อุทิศให้ใคร</Label>
            <Input
              id="dedicatedTo"
              value={dedicatedTo}
              onChange={(e) => setDedicatedTo(e.target.value)}
              placeholder="เช่น คุณแม่, คุณพ่อ, เพื่อน..."
              className="border-orange-200 focus:border-orange-400"
            />
          </div>

          {/* Relationship */}
          <div className="space-y-2">
            <Label htmlFor="relationship">ความสัมพันธ์</Label>
            <Select value={relationship} onValueChange={setRelationship}>
              <SelectTrigger className="border-orange-200 focus:border-orange-400">
                <SelectValue placeholder="เลือกความสัมพันธ์" />
              </SelectTrigger>
              <SelectContent>
                {relationshipOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Custom Relationship */}
          {relationship === "อื่นๆ" && (
            <div className="space-y-2">
              <Label htmlFor="customRelationship">ระบุความสัมพันธ์</Label>
              <Input
                id="customRelationship"
                value={customRelationship}
                onChange={(e) => setCustomRelationship(e.target.value)}
                placeholder="ระบุความสัมพันธ์..."
                className="border-orange-200 focus:border-orange-400"
              />
            </div>
          )}

          {/* Merit Amount */}
          <div className="space-y-2">
            <Label htmlFor="meritAmount">จำนวนบุญที่ต้องการอุทิศ</Label>
            <div className="flex space-x-2">
              <Input
                id="meritAmount"
                type="number"
                value={meritAmount}
                onChange={(e) => setMeritAmount(Number(e.target.value))}
                min="1"
                max={currentMerit}
                className="border-orange-200 focus:border-orange-400"
              />
              <div className="flex space-x-1">
                {[10, 50, 100].map((amount) => (
                  <Button
                    key={amount}
                    variant="outline"
                    size="sm"
                    onClick={() => setMeritAmount(Math.min(amount, currentMerit))}
                    className="text-orange-700 border-orange-300"
                  >
                    {amount}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Message */}
          <div className="space-y-2">
            <Label htmlFor="message">ข้อความ (ไม่บังคับ)</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="ขออนุโมทนาบุญ ขอให้..."
              className="border-orange-200 focus:border-orange-400 h-20"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              ยกเลิก
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={dedicateMeritMutation.isPending || !dedicatedTo.trim() || meritAmount > currentMerit}
              className="flex-1 bg-orange-600 hover:bg-orange-700"
            >
              {dedicateMeritMutation.isPending ? "กำลังอุทิศ..." : "อุทิศบุญ"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}