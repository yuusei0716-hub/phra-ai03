import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { ArrowLeft, CreditCard, Calendar, DollarSign, AlertCircle, CheckCircle } from "lucide-react";
import { getStoredSubscription, setStoredSubscription, type StoredSubscription } from "@/lib/utils";

interface SubscriptionData {
  isSubscribed: boolean;
  subscriptionId?: string;
  customerId?: string;
  status?: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd?: boolean;
  paymentMethod?: {
    type: string;
    last4: string;
    brand: string;
  };
}

export default function SubscriptionManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isUpdatingPayment, setIsUpdatingPayment] = useState(false);
  const [localSubscription, setLocalSubscription] = useState<StoredSubscription | null>(null);

  // Fetch current subscription data from server
  const { data: subscriptionData, isLoading } = useQuery<SubscriptionData>({
    queryKey: ["/api/subscription/status"],
  });

  // Load subscription from localStorage
  useEffect(() => {
    const stored = getStoredSubscription();
    setLocalSubscription(stored);
  }, []);

  // Merge server and local subscription data
  const combinedSubscription = {
    ...subscriptionData,
    isSubscribed: localSubscription?.status === "unlimited" || subscriptionData?.isSubscribed || false,
    localStatus: localSubscription?.status
  };

  // Cancel subscription mutation
  const cancelSubscriptionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/subscription/cancel");
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "ไม่สามารถยกเลิกการทำบุญสนับสนุนได้");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "ยกเลิกการสมัครสมาชิกเรียบร้อย",
        description: "การสมัครสมาชิกของคุณจะสิ้นสุดเมื่อครบรอบการชำระเงินปัจจุบัน",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/subscription/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/usage/global"] });
    },
    onError: (error: Error) => {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Reactivate subscription mutation
  const reactivateSubscriptionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/subscription/reactivate");
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "ไม่สามารถเปิดใช้งานการสมัครสมาชิกใหม่ได้");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "เปิดใช้งานการสมัครสมาชิกใหม่เรียบร้อย",
        description: "การสมัครสมาชิกของคุณจะต่ออายุตามปกติ",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/subscription/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/usage/global"] });
    },
    onError: (error: Error) => {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update payment method
  const handleUpdatePaymentMethod = async () => {
    try {
      setIsUpdatingPayment(true);
      const response = await apiRequest("POST", "/api/subscription/update-payment-method");
      const data = await response.json();
      
      if (data.url) {
        // Redirect to Stripe's hosted payment method update page
        window.location.href = data.url;
      }
    } catch (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถอัปเดตวิธีการชำระเงินได้ กรุณาลองใหม่อีกครั้ง",
        variant: "destructive",
      });
    } finally {
      setIsUpdatingPayment(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getStatusBadge = (status?: string, cancelAtPeriodEnd?: boolean) => {
    if (cancelAtPeriodEnd) {
      return <Badge variant="destructive">กำลังยกเลิก</Badge>;
    }
    
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-500">ใช้งานอยู่</Badge>;
      case 'past_due':
        return <Badge variant="destructive">ค้างชำระ</Badge>;
      case 'canceled':
        return <Badge variant="secondary">ยกเลิกแล้ว</Badge>;
      default:
        return <Badge variant="secondary">ไม่ทราบสถานะ</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen p-4 relative" style={{
        background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 25%, #CD853F 50%, #D2B48C 75%, #F5DEB3 100%)',
        backgroundSize: '400% 400%'
      }}>
        <div className="absolute inset-0 bg-gradient-to-b from-amber-50/80 via-orange-50/60 to-yellow-50/70"></div>
        <div className="max-w-2xl mx-auto relative z-10">
          <div className="flex items-center space-x-2 mb-6">
            <Link href="/chat">
              <Button variant="ghost" size="sm" className="text-amber-800 hover:bg-amber-100/50">
                <ArrowLeft className="w-4 h-4 mr-2" />
                กลับ
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-amber-900">จัดการการทำบุญสนับสนุน</h1>
          </div>
          
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!subscriptionData?.isSubscribed) {
    return (
      <div className="min-h-screen p-4 relative" style={{
        background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 25%, #CD853F 50%, #D2B48C 75%, #F5DEB3 100%)',
        backgroundSize: '400% 400%'
      }}>
        <div className="absolute inset-0 bg-gradient-to-b from-amber-50/80 via-orange-50/60 to-yellow-50/70"></div>
        <div className="max-w-2xl mx-auto relative z-10">
          <div className="flex items-center space-x-2 mb-6">
            <Link href="/chat">
              <Button variant="ghost" size="sm" className="text-amber-800 hover:bg-amber-100/50">
                <ArrowLeft className="w-4 h-4 mr-2" />
                กลับ
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-amber-900">จัดการการทำบุญสนับสนุน</h1>
          </div>
          
          <Card className="shadow-lg" style={{ 
            background: 'linear-gradient(145deg, rgba(255, 248, 220, 0.95) 0%, rgba(245, 222, 179, 0.90) 100%)',
            border: '2px solid rgba(139, 69, 19, 0.2)'
          }}>
            <CardContent className="pt-6 text-center">
              <AlertCircle className="w-12 h-12 text-amber-600 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">ยังไม่ได้ทำบุญสนับสนุน</h2>
              <p className="text-gray-600 mb-4">
                คุณยังไม่ได้ทำบุญสนับสนุน phra_ai กรุณาทำบุญสนับสนุนเพื่อเข้าถึงฟีเจอร์นี้
              </p>
              <Link href="/subscribe">
                <Button className="shadow-lg" style={{
                  background: 'linear-gradient(145deg, #CD853F 0%, #D2691E 50%, #A0522D 100%)',
                  color: 'white'
                }}>
                  ทำบุญสนับสนุน 180 บาท/เดือน
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 relative" style={{
      background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 25%, #CD853F 50%, #D2B48C 75%, #F5DEB3 100%)',
      backgroundSize: '400% 400%'
    }}>
      <div className="absolute inset-0 bg-gradient-to-b from-amber-50/80 via-orange-50/60 to-yellow-50/70"></div>
      <div className="max-w-2xl mx-auto relative z-10">
        <div className="flex items-center space-x-2 mb-6">
          <Link href="/chat">
            <Button variant="ghost" size="sm" className="text-amber-800 hover:bg-amber-100/50">
              <ArrowLeft className="w-4 h-4 mr-2" />
              กลับ
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-amber-900">จัดการการสมัครสมาชิก</h1>
        </div>

        <div className="space-y-6">
          {/* Subscription Status Card */}
          <Card className="shadow-lg" style={{ 
            background: 'linear-gradient(145deg, rgba(255, 248, 220, 0.95) 0%, rgba(245, 222, 179, 0.90) 100%)',
            border: '2px solid rgba(139, 69, 19, 0.2)'
          }}>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span>สถานะการสมัครสมาชิก</span>
              </CardTitle>
              <CardDescription>
                ข้อมูลการสมัครสมาชิก phra_ai ของคุณ
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">สถานะ:</span>
                {getStatusBadge(subscriptionData.status, subscriptionData.cancelAtPeriodEnd)}
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">ราคา:</span>
                <span className="font-semibold">180 บาท/เดือน</span>
              </div>
              
              {subscriptionData.currentPeriodEnd && (
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">
                    {subscriptionData.cancelAtPeriodEnd ? 'วันที่สิ้นสุด:' : 'วันต่ออายุครั้งต่อไป:'}
                  </span>
                  <span>{formatDate(subscriptionData.currentPeriodEnd)}</span>
                </div>
              )}
              
              {subscriptionData.cancelAtPeriodEnd && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-orange-800">การสมัครสมาชิกกำลังจะสิ้นสุด</p>
                      <p className="text-orange-700">
                        การสมัครสมาชิกของคุณจะสิ้นสุดในวันที่ {formatDate(subscriptionData.currentPeriodEnd!)} 
                        หลังจากนั้นคุณจะกลับไปใช้แผนฟรี (4 คำถาม)
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Payment Method Card */}
          {subscriptionData.paymentMethod && (
            <Card className="shadow-lg" style={{ 
              background: 'linear-gradient(145deg, rgba(255, 248, 220, 0.95) 0%, rgba(245, 222, 179, 0.90) 100%)',
              border: '2px solid rgba(139, 69, 19, 0.2)'
            }}>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <CreditCard className="w-5 h-5" />
                  <span>วิธีการชำระเงิน</span>
                </CardTitle>
                <CardDescription>
                  จัดการวิธีการชำระเงินของคุณ
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <CreditCard className="w-4 h-4 text-gray-500" />
                    <span>
                      {subscriptionData.paymentMethod.brand.toUpperCase()} •••• {subscriptionData.paymentMethod.last4}
                    </span>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleUpdatePaymentMethod}
                    disabled={isUpdatingPayment}
                  >
                    {isUpdatingPayment ? 'กำลังโหลด...' : 'เปลี่ยน'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Subscription Actions Card */}
          <Card className="shadow-lg" style={{ 
            background: 'linear-gradient(145deg, rgba(255, 248, 220, 0.95) 0%, rgba(245, 222, 179, 0.90) 100%)',
            border: '2px solid rgba(139, 69, 19, 0.2)'
          }}>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <DollarSign className="w-5 h-5" />
                <span>จัดการการสมัครสมาชิก</span>
              </CardTitle>
              <CardDescription>
                ยกเลิกหรือเปิดใช้งานการสมัครสมาชิกใหม่
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {subscriptionData.cancelAtPeriodEnd ? (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600">
                    การสมัครสมาชิกของคุณถูกยกเลิกแล้ว แต่คุณยังสามารถใช้งานได้จนถึงวันที่ {formatDate(subscriptionData.currentPeriodEnd!)}
                  </p>
                  <Button
                    onClick={() => reactivateSubscriptionMutation.mutate()}
                    disabled={reactivateSubscriptionMutation.isPending}
                    className="w-full bg-green-500 hover:bg-green-600"
                  >
                    {reactivateSubscriptionMutation.isPending ? 'กำลังดำเนินการ...' : 'เปิดใช้งานการสมัครสมาชิกใหม่'}
                  </Button>
                </div>
              ) : (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full">
                      ยกเลิกการสมัครสมาชิก
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>ยืนยันการยกเลิกการสมัครสมาชิก</AlertDialogTitle>
                      <AlertDialogDescription className="space-y-2">
                        <p>คุณแน่ใจหรือไม่ที่จะยกเลิกการสมัครสมาชิก phra_ai?</p>
                        <p className="font-medium">
                          หลังจากยกเลิก:
                        </p>
                        <ul className="list-disc list-inside space-y-1 text-sm">
                          <li>คุณจะยังใช้งานได้จนถึงวันที่ {subscriptionData.currentPeriodEnd && formatDate(subscriptionData.currentPeriodEnd)}</li>
                          <li>หลังจากนั้นจะกลับไปใช้แผนฟรี (4 คำถาม)</li>
                          <li>คุณสามารถสมัครสมาชิกใหม่ได้ตลอดเวลา</li>
                        </ul>
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => cancelSubscriptionMutation.mutate()}
                        disabled={cancelSubscriptionMutation.isPending}
                        className="bg-red-500 hover:bg-red-600"
                      >
                        {cancelSubscriptionMutation.isPending ? 'กำลังยกเลิก...' : 'ยืนยันการยกเลิก'}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </CardContent>
          </Card>

          {/* Billing History Card */}
          <Card className="shadow-lg" style={{ 
            background: 'linear-gradient(145deg, rgba(255, 248, 220, 0.95) 0%, rgba(245, 222, 179, 0.90) 100%)',
            border: '2px solid rgba(139, 69, 19, 0.2)'
          }}>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="w-5 h-5" />
                <span>ประวัติการชำระเงิน</span>
              </CardTitle>
              <CardDescription>
                ดูประวัติการเรียกเก็บเงินและใบเสร็จ
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-3">
                ประวัติการชำระเงินและใบเสร็จของคุณจะแสดงที่นี่
              </p>
              <Button variant="outline" className="w-full" disabled>
                ดูประวัติการชำระเงิน (เร็วๆ นี้)
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}