import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { capturePayment } from "@/store/shop/order-slice";
import { Loader2 } from "lucide-react";

function PaypalReturnPage() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const paymentId = searchParams.get("paymentId");
  const payerId = searchParams.get("PayerID");

  useEffect(() => {
    if (paymentId && payerId) {
      const orderId = JSON.parse(sessionStorage.getItem("currentOrderId"));

      if (orderId) {
        dispatch(capturePayment({ paymentId, payerId, orderId })).then((data) => {
          if (data?.payload?.success) {
            sessionStorage.removeItem("currentOrderId");
            window.location.href = "/shop/payment-success";
          }
        });
      }
    }
  }, [paymentId, payerId, dispatch]);

  return (
    <div className="flex items-center justify-center min-h-[50vh] p-4">
      <Card className="w-full max-w-md p-6 shadow-xl border-gray-100 rounded-3xl text-center">
        <CardHeader className="p-0 mb-6">
          <CardTitle className="text-2xl font-extrabold text-gray-900">
            Processing Payment
          </CardTitle>
        </CardHeader>
        <div className="flex flex-col items-center justify-center space-y-4">
          <Loader2 className="h-12 w-12 text-[#e94560] animate-spin" />
          <p className="text-gray-500 font-medium text-sm leading-relaxed">
            We are finalising your transaction. Please do not close or refresh this page.
          </p>
        </div>
      </Card>
    </div>
  );
}

export default PaypalReturnPage;
