"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle, XCircle } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  const setUser = useAuthStore((state) => state.setUser);
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");
  const [countdown, setCountdown] = useState(5);

  if (token && status === "loading" && sessionStorage.getItem(`verify_${token}`)) {
    setStatus("success");
    setMessage("E-postadressen är redan bekräftad!");
  }

  useEffect(() => {
    if (!token) return;
    if (sessionStorage.getItem(`verify_${token}`)) return;

    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (res.ok) {
          sessionStorage.setItem(`verify_${token}`, "true");
          setUser(data.user);
          setStatus("success");
          setMessage(data.message);
        } else {
          setStatus("error");
          setMessage(data.error);
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage("Något gick fel, försök igen");
      });
  }, [token, setUser]);

  useEffect(() => {
    if (status !== "success") return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [status]);

  useEffect(() => {
    if (status === "success" && countdown === 0) {
      router.replace("/profile/setup");
    }
  }, [status, countdown, router]);

  if (!token && status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream p-6">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-sm border border-gray-100">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full border-4 border-blue border-t-transparent animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream p-6">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-sm border border-gray-100">
        {status === "loading" && (
          <>
            <div className="w-12 h-12 mx-auto mb-4 rounded-full border-4 border-blue border-t-transparent animate-spin" />
            <h1 className="text-xl font-bold text-navy">Verifierar...</h1>
            <p className="text-sm text-muted mt-2">E-postadressen verifieras</p>
          </>
        )}

        {status === "success" && (
          <>
            <CheckCircle size={48} className="mx-auto mb-4 text-green-500" />
            <h1 className="text-xl font-bold text-navy">E-posten är bekräftad!</h1>
            <p className="text-sm text-muted mt-2">{message}</p>
            <p className="text-sm text-muted mt-4">
              Du skickas vidare om {countdown} sekund{countdown !== 1 ? "er" : ""}...
            </p>
            <button
              onClick={() => router.push("/profile/setup")}
              className="inline-block mt-4 px-6 py-3 rounded-xl text-white font-semibold bg-blue border border-blue cursor-pointer transition-all hover:bg-white hover:text-blue"
            >
              Fortsätt
            </button>
          </>
        )}

        {status === "error" && (
          <>
            <XCircle size={48} className="mx-auto mb-4 text-red-500" />
            <h1 className="text-xl font-bold text-navy">Verifieringen misslyckades</h1>
            <p className="text-sm text-muted mt-2">{message}</p>
            <Link
              href="/login"
              className="inline-block mt-6 px-6 py-3 rounded-xl text-white font-semibold bg-blue border border-blue cursor-pointer transition-all hover:bg-white hover:text-blue"
            >
              Tillbaka till inloggning
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmailContent />
    </Suspense>
  );
}
