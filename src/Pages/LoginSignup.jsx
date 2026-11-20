import { useState, useEffect, memo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import Lottie from "lottie-react";
import { ArrowLeft, Check, Eye, EyeOff, Heart, MailCheck, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import coupleAnimation from "../animations/couple.json";
import axiosInstance, { setUser, clearAuth } from "../utils/axios";
import { isDemo, startDemo } from "../utils/demo";
import Banned from "./Banned";
import Maintenance from "./Maintenance";
import { Field, IconButton, PrimaryButton, Screen } from "../components/ui";
import BlurText from "../components/bits/BlurText";
import ShinyText from "../components/bits/ShinyText";
import ClickSpark from "../components/bits/ClickSpark";

// Memoized so the animation doesn't restart while typing
const CoupleLottie = memo(() => <Lottie animationData={coupleAnimation} loop className="mx-auto w-28" />);

const PASSWORD_RULES = [
  { label: "1 capital letter", test: (p) => /[A-Z]/.test(p) },
  { label: "1 number", test: (p) => /[0-9]/.test(p) },
  { label: "1 symbol (!@#$%^&*)", test: (p) => /[!@#$%^&*]/.test(p) },
];

export default function LoginSignup() {
  const [params] = useSearchParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResendingOtp, setIsResendingOtp] = useState(false);
  const [isOtpSending, setIsOtpSending] = useState(false);

  const [resetOtp, setResetOtp] = useState("");
  const [resettingPassword, setResettingPassword] = useState(false);

  // "/auth?mode=signup" opens the Sign Up screen
  const [isLogin, setIsLogin] = useState(params.get("mode") !== "signup");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [otpPhase, setOtpPhase] = useState(false);
  const [enteredOtp, setEnteredOtp] = useState("");
  const [forgotMode, setForgotMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  const [isBanned, setIsBanned] = useState(false);
  const [isMaintenance, setIsMaintenance] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const navigate = useNavigate();

  // Coming back to the auth page ends any running demo
  useEffect(() => {
    if (isDemo()) clearAuth();
  }, []);

  // Explore the app with fake data, no account needed.
  // Goes through the same profile-setup steps as a real sign up first.
  const handleDemo = () => {
    startDemo();
    toast.success("Demo mode on 🎉 Set up a quick profile", { toastId: "auth-toast" });
    setTimeout(() => navigate("/profile-setup"), 600);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validatePassword = (pass) => PASSWORD_RULES.every((r) => r.test(pass));

  const switchMode = (login) => {
    setIsLogin(login);
    setForgotMode(false);
    setResettingPassword(false);
    setShowPassword(false);
    setForm({ name: "", email: "", password: "" });
  };

  // Login / signup / forgot password
  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, password } = form;

    if (!email || (!forgotMode && !password)) {
      toast.error("Please fill all fields", { toastId: "auth-toast" });
      return;
    }

    if (!email.endsWith("@mail.jiit.ac.in")) {
      toast.error("Only JIIT email allowed", { toastId: "auth-toast" });
      return;
    }

    if (forgotMode) {
      setIsOtpSending(true);
      try {
        await axiosInstance.post("/users/forgot-password", { email: form.email });
        setResettingPassword(true);
        toast.info("OTP sent to your email.");
      } catch (error) {
        const message =
          error.response?.data?.message ||
          (typeof error.response?.data === "string" ? error.response.data : null) ||
          error.message ||
          "Something went wrong.";
        toast.error(message, { toastId: "auth-toast" });
      } finally {
        setIsOtpSending(false);
      }
      return;
    }

    if (!isLogin) {
      if (!validatePassword(password)) {
        toast.error("Password must have 1 capital, 1 symbol, 1 number", { toastId: "auth-toast" });
        return;
      }
      setIsSubmitting(true);
      try {
        await axiosInstance.post("/users", { name, email, password });
        setOtpPhase(true);
        setEnteredOtp("");
      } catch (err) {
        toast.error(err.response?.data || "Signup error", { toastId: "auth-toast" });
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Login
    setIsSubmitting(true);
    try {
      const res = await axiosInstance.post("/users/login", { email, password });
      setUser(res.data.user.id);
      toast.success("Logged in!");
      setTimeout(() => navigate("/browse"), 1000);
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) {
        const message = err.response?.data;
        if (message === "Account not verified") {
          toast.info("Account not verified. OTP has been sent to your email.");
          setOtpPhase(true);
          setEnteredOtp("");
          return;
        }
        toast.error(message || "Login failed", { toastId: "auth-toast" });
        return;
      }
      if (status === 403) return setIsBanned(true);
      if (status === 503) return setIsMaintenance(true);
      toast.error(err.response?.data || "Login error", { toastId: "auth-toast" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpVerification = async () => {
    try {
      const res = await axiosInstance.post("/users/verify-otp", { email: form.email, otp: enteredOtp });
      setUser(res.data.user.id);
      toast.success("OTP verified!", { toastId: "auth-toast" });
      setTimeout(() => navigate("/profile-setup"), 1000);
    } catch {
      toast.error("Invalid OTP", { toastId: "auth-toast" });
    }
  };

  const resendOtp = async () => {
    if (isResendingOtp) return;
    setIsResendingOtp(true);
    try {
      await axiosInstance.post("/users/resend-otp", { email: form.email });
      toast.success("OTP resent!");
    } catch {
      toast.error("Failed to resend OTP");
    } finally {
      setIsResendingOtp(false);
    }
  };

  const handleResetPassword = async () => {
    if (isSubmitting) return;
    if (!resetOtp || !newPassword) return toast.error("Please fill all fields.");
    if (!validatePassword(newPassword)) return toast.error("Password must have 1 capital, 1 symbol, 1 number");
    setIsSubmitting(true);
    try {
      await axiosInstance.post("/users/reset-password", { email: form.email, otp: resetOtp, newPassword });
      toast.success("Password reset successful.");
      setForgotMode(false);
      setResettingPassword(false);
      setForm({ ...form, password: "" });
    } catch (err) {
      toast.error(err.response?.data || "Reset failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isBanned) return <Banned />;
  if (isMaintenance) return <Maintenance />;

  const eyeToggle = (shown, setShown) => (
    <IconButton label={shown ? "Hide password" : "Show password"} onClick={() => setShown(!shown)} className="bg-transparent">
      {shown ? <EyeOff className="h-5 w-5 text-white/70" /> : <Eye className="h-5 w-5 text-white/70" />}
    </IconButton>
  );

  // ---------------- OTP screen ----------------
  if (otpPhase) {
    return (
      <MotionConfig reducedMotion="user">
        <Screen>
          <Back onClick={() => setOtpPhase(false)} />
          <div className="pt-6 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-white/15 backdrop-blur-md">
              <MailCheck className="h-8 w-8 text-pink-200" aria-hidden />
            </span>
            <BlurText as="h1" text="Check your email" className="mt-5 block font-display text-[34px] italic leading-tight" />
            <p className="mt-2 text-[15px] text-white/70">
              We sent a code to <span className="font-semibold text-white">{form.email}</span>
            </p>
          </div>
          <div className="mt-8">
            <Card>
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleOtpVerification();
                }}
              >
                <Field
                  id="otp"
                  label="Verification code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="Enter OTP"
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value)}
                  autoFocus
                />
                <PrimaryButton type="submit" className="w-full py-4 text-base" disabled={!enteredOtp}>
                  Verify
                </PrimaryButton>
              </form>
              <p className="mt-4 text-center text-sm text-white/65">
                Didn&apos;t get it?{" "}
                <button
                  onClick={resendOtp}
                  disabled={isResendingOtp}
                  className="focus-ring rounded font-semibold text-pink-200 underline-offset-2 hover:underline disabled:opacity-50 cursor-pointer"
                >
                  {isResendingOtp ? "Resending…" : "Resend code"}
                </button>
              </p>
            </Card>
          </div>
        </Screen>
      </MotionConfig>
    );
  }

  // ---------------- Forgot password ----------------
  if (forgotMode) {
    return (
      <MotionConfig reducedMotion="user">
        <Screen>
          <Back
            onClick={() => {
              setForgotMode(false);
              setResettingPassword(false);
            }}
          />
          <div className="pt-6">
            <BlurText as="h1" text="Reset password" className="block font-display text-[34px] italic leading-tight" />
            <p className="mt-1 text-[15px] text-white/70">
              {resettingPassword ? "Enter the code we emailed and a new password." : "We'll email you a code to reset it."}
            </p>
          </div>
          <div className="mt-6">
            <Card>
              <form onSubmit={handleSubmit} className="space-y-4">
                <Field
                  id="email"
                  label="College email"
                  type="email"
                  name="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@mail.jiit.ac.in"
                  value={form.email}
                  onChange={handleChange}
                />
                {!resettingPassword ? (
                  <PrimaryButton type="submit" className="w-full py-4 text-base" disabled={isOtpSending}>
                    {isOtpSending ? "Sending code…" : "Send code"}
                  </PrimaryButton>
                ) : (
                  <>
                    <Field
                      id="reset-otp"
                      label="Code from email"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      placeholder="Enter OTP"
                      value={resetOtp}
                      onChange={(e) => setResetOtp(e.target.value)}
                    />
                    <div>
                      <Field
                        id="new-password"
                        label="New password"
                        type={showNewPassword ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="New password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        right={newPassword ? eyeToggle(showNewPassword, setShowNewPassword) : null}
                      />
                      <PasswordChecklist value={newPassword} />
                    </div>
                    <PrimaryButton type="button" className="w-full py-4 text-base" disabled={isSubmitting} onClick={handleResetPassword}>
                      {isSubmitting ? "Saving…" : "Reset password"}
                    </PrimaryButton>
                  </>
                )}
              </form>
            </Card>
          </div>
        </Screen>
      </MotionConfig>
    );
  }

  // ---------------- Login & Sign up ----------------
  return (
    <MotionConfig reducedMotion="user">
      <Screen>
        <Back onClick={() => navigate("/")} />

        <AnimatePresence mode="wait">
          {isLogin ? (
            /* ===== LOGIN: centered, welcoming ===== */
            <motion.div
              key="login"
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.25 }}
              className="flex flex-1 flex-col"
            >
              <div className="pt-2 text-center">
                <CoupleLottie />
                <BlurText as="h1" text="Welcome back" className="mt-2 block font-display text-[38px] italic leading-tight" />
                <p className="mt-1 text-[15px] text-white/70">Log in with your JIIT email.</p>
              </div>

              <div className="mt-6">
                <Card>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <Field
                      id="email"
                      label="College email"
                      type="email"
                      name="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="you@mail.jiit.ac.in"
                      value={form.email}
                      onChange={handleChange}
                    />
                    <Field
                      id="password"
                      label="Password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      autoComplete="current-password"
                      placeholder="Password"
                      value={form.password}
                      onChange={handleChange}
                      right={form.password ? eyeToggle(showPassword, setShowPassword) : null}
                    />
                    <div className="-mt-1 text-right">
                      <button
                        type="button"
                        onClick={() => setForgotMode(true)}
                        className="focus-ring rounded px-1 py-1 text-sm font-medium text-pink-200 hover:text-white cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <ClickSpark sparkColor="#f0abfc">
                      <PrimaryButton type="submit" className="w-full py-4 text-base" disabled={isSubmitting}>
                        {isSubmitting ? "Logging in…" : "Log in"}
                      </PrimaryButton>
                    </ClickSpark>
                  </form>
                </Card>
              </div>

              <p className="mt-5 text-center text-[15px] text-white/75">
                New here?{" "}
                <button
                  onClick={() => switchMode(false)}
                  className="focus-ring rounded font-semibold text-pink-200 underline-offset-2 hover:underline cursor-pointer"
                >
                  Create an account
                </button>
              </p>

              <div className="mt-auto">
                <DemoButton onClick={handleDemo} />
              </div>
            </motion.div>
          ) : (
            /* ===== SIGN UP: left-aligned, perks + password checklist ===== */
            <motion.div
              key="signup"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.25 }}
              className="flex flex-1 flex-col"
            >
              <div className="pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-pink-200">Join Love-Link</p>
                <BlurText as="h1" text="Create your account" className="mt-1 block font-display text-[36px] italic leading-tight" />
                <ul className="mt-4 flex flex-wrap gap-2">
                  {[
                    { icon: ShieldCheck, text: "JIIT students only" },
                    { icon: Heart, text: "Swipe & match" },
                    { icon: MessageCircle, text: "Chat freely" },
                  ].map(({ icon: Icon, text }) => (
                    <li
                      key={text}
                      className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium backdrop-blur-md"
                    >
                      <Icon className="h-3.5 w-3.5 text-pink-200" aria-hidden />
                      {text}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                <Card>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <Field
                      id="email"
                      label="College email"
                      type="email"
                      name="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="you@mail.jiit.ac.in"
                      value={form.email}
                      onChange={handleChange}
                      hint="We'll send a code to verify it's you."
                    />
                    <div>
                      <Field
                        id="password"
                        label="Create password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        autoComplete="new-password"
                        placeholder="Password"
                        value={form.password}
                        onChange={handleChange}
                        right={form.password ? eyeToggle(showPassword, setShowPassword) : null}
                      />
                      <PasswordChecklist value={form.password} />
                    </div>
                    <ClickSpark sparkColor="#f0abfc">
                      <PrimaryButton type="submit" className="w-full py-4 text-base" disabled={isSubmitting}>
                        {isSubmitting ? "Creating account…" : "Create account"}
                      </PrimaryButton>
                    </ClickSpark>
                    <p className="text-center text-xs text-white/55">
                      By signing up you agree to the community rules.
                    </p>
                  </form>
                </Card>
              </div>

              <p className="mt-5 text-center text-[15px] text-white/75">
                Already have an account?{" "}
                <button
                  onClick={() => switchMode(true)}
                  className="focus-ring rounded font-semibold text-pink-200 underline-offset-2 hover:underline cursor-pointer"
                >
                  Log in
                </button>
              </p>

              <div className="mt-auto">
                <DemoButton onClick={handleDemo} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Screen>
    </MotionConfig>
  );
}

// ---- small helpers (outside the page so inputs keep focus while typing) ----

// Live checklist under the sign-up / new password field
const PasswordChecklist = ({ value }) => (
  <ul className="mt-2 flex flex-wrap gap-1.5">
    {PASSWORD_RULES.map(({ label, test }) => {
      const ok = test(value);
      return (
        <li
          key={label}
          className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
            ok ? "bg-emerald-400/20 text-emerald-200" : "bg-white/10 text-white/60"
          }`}
        >
          <Check className={`h-3 w-3 ${ok ? "opacity-100" : "opacity-30"}`} aria-hidden />
          {label}
        </li>
      );
    })}
  </ul>
);

function DemoButton({ onClick }) {
  return (
  <div className="pt-6">
    <div className="mb-4 flex items-center gap-3 text-xs text-white/50">
      <span className="h-px flex-1 bg-line" />
      or just look around
      <span className="h-px flex-1 bg-line" />
    </div>
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      className="focus-ring flex w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 py-4 text-base font-semibold text-white backdrop-blur-md hover:bg-white/15 cursor-pointer"
    >
      <Sparkles className="h-5 w-5 text-amber-300" aria-hidden />
      <ShinyText text="Try the demo — no account needed" />
    </motion.button>
  </div>
  );
}

const Back = ({ onClick }) => (
  <header className="py-2">
    <IconButton label="Back" onClick={onClick} className="bg-white/10 backdrop-blur-md">
      <ArrowLeft className="h-5 w-5" aria-hidden />
    </IconButton>
  </header>
);

// Frosted card that holds the form
const Card = ({ children }) => (
  <div className="rounded-[28px] border border-white/15 bg-surface p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
    {children}
  </div>
);

