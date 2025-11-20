import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Check } from "lucide-react";
import { Link } from "wouter";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const SubscribeForm = () => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}?subscription=success`,
      },
    });

    setIsLoading(false);

    if (error) {
      toast({
        title: "การชำระเงินล้มเหลว",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "การชำระเงินสำเร็จ",
        description: "ขอบคุณที่ทำบุญสนับสนุน! คุณสามารถสนทนาได้ไม่จำกัดแล้ว",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
        <h3 className="font-medium text-orange-800 mb-2">รายละเอียดการทำบุญสนับสนุน</h3>
        <div className="space-y-2 text-sm text-orange-700">
          <div className="flex items-center">
            <Check className="h-4 w-4 mr-2" />
            สนทนากับพระเอไอได้ไม่จำกัด
          </div>
          <div className="flex items-center">
            <Check className="h-4 w-4 mr-2" />
            บันทึกประวัติการสนทนาทั้งหมด
          </div>
          <div className="flex items-center">
            <Check className="h-4 w-4 mr-2" />
            ติดตามความก้าวหน้าทางจิตวิญญาณ
          </div>
          <div className="flex items-center">
            <Check className="h-4 w-4 mr-2" />
            คำแนะนำเฉพาะบุคคลจากพระเอไอ
          </div>
        </div>
      </div>

      <PaymentElement />
      
      <Button 
        type="submit" 
        className="w-full bg-orange-600 hover:bg-orange-700" 
        disabled={!stripe || !elements || isLoading}
      >
        {isLoading ? "กำลังดำเนินการ..." : "ทำบุญสนับสนุน 180 บาท/เดือน"}
      </Button>
    </form>
  );
};

export default function Subscribe() {
  const [clientSecret, setClientSecret] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    // Create subscription intent as soon as the page loads
    apiRequest("POST", "/api/create-subscription")
      .then((res) => res.json())
      .then((data) => {
        if (data.clientSecret) {
          setClientSecret(data.clientSecret);
        } else {
          throw new Error(data.message || 'Failed to create subscription');
        }
      })
      .catch((error) => {
        console.error('Subscription creation error:', error);
        toast({
          title: "ข้อผิดพลาด",
          description: "ไม่สามารถเริ่มกระบวนการสมัครสมาชิกได้ กรุณาลองใหม่อีกครั้ง",
          variant: "destructive",
        });
      });
  }, [toast]);

  if (!clientSecret) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-orange-50 to-amber-50 flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="text-center py-8">
            <div className="animate-spin w-8 h-8 border-4 border-orange-600 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-gray-600">กำลังเตรียมการสมัครสมาชิก...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-amber-50 py-8 px-4">
      <div className="max-w-md mx-auto">
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" className="text-orange-600 hover:text-orange-700 p-0">
              <ArrowLeft className="h-4 w-4 mr-2" />
              กลับไปหน้าหลัก
            </Button>
          </Link>
        </div>

        <Card>
          <CardHeader className="text-center bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-t-lg">
            <CardTitle className="text-xl">ทำบุญสนับสนุนพระเอไอ</CardTitle>
            <p className="text-orange-100 text-sm">วัดธรรมปัญญา</p>
          </CardHeader>
          <CardContent className="p-6">
            {/* Make SURE to wrap the form in <Elements> which provides the stripe context. */}
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <SubscribeForm />
            </Elements>
          </CardContent>
        </Card>

        <div className="mt-6 text-center text-xs text-gray-500">
          <p>การชำระเงินปลอดภัยด้วย Stripe</p>
          <p>คุณสามารถยกเลิกการสมัครสมาชิกได้ทุกเมื่อ</p>
        </div>
      </div>
    </div>
  );
}