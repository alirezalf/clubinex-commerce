import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useAuth } from "@/hooks/use-auth";
import logo from "@/assets/logo.svg";
import { ArrowRight, Loader2, Mail, UserX } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { motion } from "framer-motion";

interface AuthProps {
  redirectAfterAuth?: string;
}

function resolveRedirectAfterAuth(returnTo: string | null, fallback = "/dashboard") {
  if (returnTo?.startsWith("/") && !returnTo.startsWith("//")) {
    return returnTo;
  }
  return fallback;
}

function Auth({ redirectAfterAuth }: AuthProps = {}) {
  const { isLoading: authLoading, isAuthenticated, signIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = resolveRedirectAfterAuth(searchParams.get("returnTo"), redirectAfterAuth);
  const [step, setStep] = useState<"signIn" | { email: string }>("signIn");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(redirect);
    }
  }, [authLoading, isAuthenticated, navigate, redirect]);

  const handleEmailSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const formData = new FormData(event.currentTarget);
      await signIn("email-otp", formData);
      setStep({ email: formData.get("email") as string });
      setIsLoading(false);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to send verification code.");
      setIsLoading(false);
    }
  };

  const handleOtpSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const formData = new FormData(event.currentTarget);
      await signIn("email-otp", formData);
      navigate(redirect);
    } catch {
      setError("The verification code is incorrect.");
      setIsLoading(false);
      setOtp("");
    }
  };

  const handleGuestLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await signIn("anonymous");
      navigate(redirect);
    } catch (error) {
      setError(`Failed to sign in as guest: ${error instanceof Error ? error.message : "Unknown error"}`);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="clay-card w-full max-w-[420px] overflow-hidden"
      >
        {step === "signIn" ? (
          <>
            <div className="p-8 pb-0 text-center">
              <div className="flex justify-center mb-4">
                <div className="clay-icon flex h-16 w-16 items-center justify-center bg-primary/10 cursor-pointer" onClick={() => navigate("/")}>
                  <img src={logo} alt="Logo" width={40} height={40} className="rounded-lg" />
                </div>
              </div>
              <h2 className="text-xl font-bold">خوش آمدید</h2>
              <p className="text-sm text-muted-foreground mt-1">
                ایمیل خود را وارد کنید تا وارد شوید یا ثبت‌نام کنید
              </p>
            </div>
            <form onSubmit={handleEmailSubmit}>
              <div className="p-8 space-y-4">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    name="email"
                    placeholder="name@example.com"
                    type="email"
                    className="clay-input pl-9 h-11"
                    disabled={isLoading}
                    required
                  />
                </div>
                {error && <p className="text-sm text-red-500">{error}</p>}
                <Button type="submit" className="clay-button w-full h-11 text-sm font-semibold" disabled={isLoading}>
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>ارسال کد <ArrowRight className="mr-2 h-4 w-4" /></>}
                </Button>
                <div className="relative">
                  <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
                  <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-muted-foreground">یا</span></div>
                </div>
                <Button type="button" variant="outline" className="clay-surface w-full h-11 text-sm" onClick={handleGuestLogin} disabled={isLoading}>
                  <UserX className="mr-2 h-4 w-4" /> ورود به عنوان مهمان
                </Button>
              </div>
            </form>
          </>
        ) : (
          <>
            <div className="p-8 pb-0 text-center">
              <h2 className="text-xl font-bold">کد تأیید را وارد کنید</h2>
              <p className="text-sm text-muted-foreground mt-1">کد ارسال شده به {step.email}</p>
            </div>
            <form onSubmit={handleOtpSubmit}>
              <div className="p-8 space-y-4">
                <input type="hidden" name="email" value={step.email} />
                <input type="hidden" name="code" value={otp} />
                <div className="flex justify-center">
                  <InputOTP value={otp} onChange={setOtp} maxLength={6} disabled={isLoading}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && otp.length === 6 && !isLoading) {
                        (e.target as HTMLElement).closest("form")?.requestSubmit();
                      }
                    }}
                  >
                    <InputOTPGroup>
                      {Array.from({ length: 6 }).map((_, index) => (
                        <InputOTPSlot key={index} index={index} />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                {error && <p className="text-sm text-red-500 text-center">{error}</p>}
                <p className="text-sm text-muted-foreground text-center">
                  کد دریافت نکردید؟{" "}
                  <button type="button" className="p-0 h-auto text-primary underline bg-transparent border-none cursor-pointer" onClick={() => setStep("signIn")}>
                    تلاش مجدد
                  </button>
                </p>
                <Button type="submit" className="clay-button w-full h-11 text-sm font-semibold" disabled={isLoading || otp.length !== 6}>
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  {isLoading ? "تأیید..." : "تأیید کد"}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setStep("signIn")} disabled={isLoading} className="w-full text-sm">
                  تغییر ایمیل
                </Button>
              </div>
            </form>
          </>
        )}

        <div className="py-3 px-6 text-xs text-center text-muted-foreground bg-muted/50 border-t">
          Clay Commerce — فروشگاه اینترنتی
        </div>
      </motion.div>
    </div>
  );
}

export default function AuthPage(props: AuthProps) {
  return (
    <Suspense>
      <Auth {...props} />
    </Suspense>
  );
}
