import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { capturePayment } from "@/store/shop/order-slice";
import { Loader2 } from "lucide-react";

function StripeReturnPage() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    if (sessionId) {
      const orderId = JSON.parse(sessionStorage.getItem("currentOrderId"));

      if (orderId) {
        dispatch(capturePayment({ paymentId: sessionId, orderId })).then((data) => {
          if (data?.payload?.success) {
            sessionStorage.removeItem("currentOrderId");
            window.location.href = "/shop/payment-success";
          }
        });
      }
    }
  }, [sessionId, dispatch]);

  return (
    <div className="flex items-center justify-center min-h-[50vh] p-4">
      <Card className="w-full max-w-md p-6 shadow-xl border-gray-100 rounded-3xl text-center">
        <CardHeader className="p-0 mb-6">
          <CardTitle className="text-2xl font-extrabold text-gray-900">
            Confirming Payment
          </CardTitle>
        </CardHeader>
        <div className="flex flex-col items-center justify-center space-y-4">
          <Loader2 className="h-12 w-12 text-[#e94560] animate-spin" />
          <p className="text-gray-500 font-medium text-sm leading-relaxed">
            Verifying transaction status with Stripe. Please do not close or refresh this page.
          </p>
        </div>
      </Card>
    </div>
  );
}

export default StripeReturnPage;
