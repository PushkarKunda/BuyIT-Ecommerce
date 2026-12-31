import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";

function PaymentSuccessPage() {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-center min-h-[60vh] p-4">
      <Card className="w-full max-w-md p-8 shadow-2xl border-gray-50 rounded-3xl text-center auth-page-enter">
        <CardHeader className="p-0 flex flex-col items-center">
          <div className="h-20 w-20 rounded-full bg-emerald-50 flex items-center justify-center mb-6">
            <CheckCircle2 className="h-12 w-12 text-emerald-500 animate-bounce" />
          </div>
          <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
            Payment Successful!
          </CardTitle>
        </CardHeader>
        <p className="text-gray-500 font-medium text-sm leading-relaxed mb-8">
          Thank you for your order! Your payment was processed successfully. You can track your order status in your account dashboard.
        </p>
        <div className="flex flex-col gap-3">
          <Button
            onClick={() => navigate("/shop/account")}
            className="w-full rounded-xl py-6 font-semibold text-white shadow-lg transition-all duration-200"
            style={{
              background: "linear-gradient(135deg, #1a1a2e, #0f3460)",
              cursor: "pointer",
              boxShadow: "0 4px 14px rgba(15,52,96,0.35)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow = "0 6px 20px rgba(15,52,96,0.5)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 14px rgba(15,52,96,0.35)";
            }}
          >
            View Orders
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate("/shop/home")}
            className="w-full rounded-xl py-6 font-semibold text-gray-700 hover:bg-gray-50 border-gray-200 cursor-pointer"
          >
            Continue Shopping
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default PaymentSuccessPage;
