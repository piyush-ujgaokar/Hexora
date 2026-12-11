import { useState } from "react";
import { signInWithPopup } from "firebase/auth";
import { ArrowLeft, ArrowRight, Braces, Check, Sparkles } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { Link, useNavigate, useSearchParams } from "react-router";
import { auth, googleProvider } from "../../firebase";
import { loginApi } from "../features/api/login";
import { setUserData } from "../redux/userSlice";
import { useDispatch } from "react-redux";

const AuthPage = () => {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isRegister = searchParams.get("mode") === "register";

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const token = await result.user.getIdToken();
      const loginData = await loginApi(token);
      if (!loginData?.user) {
        throw new Error("We couldn't finish setting up your account. Please try again.");
      }
      dispatch(setUserData(loginData.user));
      navigate("/dashboard", { replace: true });
    } catch (error) {
      console.error("Failed to sign in:", error);
      setErrorMessage(
        (error.response?.status === 503 && error.response.data?.message) ||
          error.message || "Something went wrong while signing in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fbf8f2] px-5 py-12 text-[#29221e]">
      <div className="pointer-events-none absolute -left-40 -top-32 h-[440px] w-[440px] rounded-full bg-[#f3dfd1]/70 blur-[90px]" />
      <div className="pointer-events-none absolute -bottom-48 -right-36 h-[500px] w-[500px] rounded-full bg-[#efe8dc] blur-[100px]" />

      <Link
        to="/"
        className="absolute left-5 top-6 inline-flex items-center gap-2 text-[12px] font-medium text-[#796e63] transition hover:text-[#d65e36] sm:left-8 sm:top-8"
      >
        <ArrowLeft size={14} />
        Back to home
      </Link>

      <div className="relative grid w-full max-w-[920px] overflow-hidden rounded-[26px] border border-[#e9e0d6] bg-[#fffdf9] shadow-[0_35px_90px_-45px_rgba(74,48,31,0.34)] md:grid-cols-[1fr_0.92fr]">
        <section className="flex flex-col justify-between bg-[#f4eee5] p-7 sm:p-10 md:min-h-[510px] md:p-12">
          <Link to="/" className="flex w-fit items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e96034] text-white">
              <Braces size={19} strokeWidth={2.2} />
            </span>
            <span className="text-[17px] font-semibold tracking-[-0.06em]">
              hexora<span className="text-[#ed6336]">.</span>
            </span>
          </Link>

          <div className="py-12 md:py-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#e6d9ca] bg-[#fffaf3] px-3 py-1.5 text-[10px] font-medium text-[#7c6d5f]">
              <Sparkles size={12} className="text-[#df7045]" />
              Your next idea is closer than you think
            </span>
            <h1 className="mt-6 max-w-[390px] font-serif text-[42px] leading-[1.04] tracking-[-0.045em] text-[#302720] sm:text-[50px]">
              {isRegister ? "Make room for what’s next." : "Welcome back to your workspace."}
            </h1>
            <p className="mt-5 max-w-[350px] text-[13px] leading-6 text-[#796e63]">
              {isRegister
                ? "One sign-in gets you a calmer place to build, explore, and bring your ideas to life."
                : "Pick up where you left off, or start a new idea with your AI coding partner."}
            </p>
          </div>

          <div className="flex items-center gap-2 text-[10px] text-[#887b6f]">
            <Check size={13} className="text-[#87916b]" />
            One account. Your projects, all together.
          </div>
        </section>

        <section className="flex flex-col justify-center p-7 sm:p-10 md:p-12">
          <div className="mb-8 grid h-12 w-12 place-items-center rounded-2xl bg-[#f7e8dc] text-[#d9673e]">
            <Braces size={21} />
          </div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#d16a44]">
            {isRegister ? "Start creating" : "Your space is waiting"}
          </p>
          <h2 className="mt-2 font-serif text-[32px] tracking-[-0.04em] text-[#302720]">
            {isRegister ? "Create your account" : "Sign in"}
          </h2>
          <p className="mt-2 text-[12px] leading-5 text-[#887b6f]">
            Continue securely with your Google account.
          </p>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="mt-8 flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-[#e7ded4] bg-white px-4 py-3.5 text-[12px] font-semibold text-[#473d34] shadow-sm transition hover:border-[#d7c6b5] hover:bg-[#fffaf4] disabled:cursor-wait disabled:opacity-65"
          >
            {loading ? (
              <span className="h-[17px] w-[17px] animate-spin rounded-full border-2 border-[#d8cabe] border-t-[#d65e36]" />
            ) : (
              <FcGoogle size={17} />
            )}
            {loading ? "Connecting to Google..." : "Continue with Google"}
          </button>

          {errorMessage && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-[#f1c8b7] bg-[#fff4ee] px-3 py-2.5 text-[11px] leading-5 text-[#a84427]"
            >
              {errorMessage}
            </p>
          )}

          <div className="mt-6 flex items-start gap-2.5 text-[10px] leading-5 text-[#9a8d80]">
            <Check size={13} className="mt-0.5 shrink-0 text-[#87916b]" />
            <p>
              By continuing, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
          <Link
            to="/"
            className="mt-10 inline-flex w-fit items-center gap-1.5 text-[11px] font-medium text-[#776b60] transition hover:text-[#d65e36]"
          >
            Explore Hexora first <ArrowRight size={12} />
          </Link>
        </section>
      </div>
    </main>
  );
};

export default AuthPage;
