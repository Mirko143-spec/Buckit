"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, ChevronDown, Mail } from "lucide-react";
import { registerSchema } from "@/lib/validations";
import TermsModal from "@/components/ui/TermsModal";
import { FormDatePicker } from "@/components/features/FormDatePicker";
import BuckitLogo from "@/components/ui/BuckitLogo";

const CITIES = [
  "Stockholm",
  "Göteborg",
  "Malmö",
  "Uppsala",
  "Västerås",
  "Örebro",
  "Linköping",
  "Helsingborg",
  "Jönköping",
  "Norrköping",
  "Lund",
  "Umeå",
  "Gävle",
  "Borås",
  "Södertälje",
  "Eskilstuna",
  "Halmstad",
  "Växjö",
  "Karlstad",
  "Sundsvall",
];

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [birthdate, setBirthdate] = useState<Date | undefined>(undefined);
  const [gender, setGender] = useState("");
  const [location, setLocation] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [emailConsent, setEmailConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const newErrors: Record<string, string> = {};

    if (password !== confirmPassword) {
      newErrors.confirmPassword = "Lösenorden matchar inte";
    }

    if (!agreedToTerms) {
      newErrors.terms = "Du måste godkänna användarvillkoren";
    }

    const age = birthdate
      ? Math.floor(
          (new Date().getTime() - birthdate.getTime()) /
            (365.25 * 24 * 60 * 60 * 1000),
        )
      : 0;

    const validation = registerSchema.safeParse({
      name,
      email,
      password,
      age,
      gender,
      location,
      emailConsent,
    });
    if (!validation.success) {
      const fieldErrors = validation.error.flatten().fieldErrors;
      if (fieldErrors.name?.[0]) newErrors.name = fieldErrors.name[0];
      if (fieldErrors.email?.[0]) newErrors.email = fieldErrors.email[0];
      if (fieldErrors.password?.length)
        newErrors.password = fieldErrors.password.join("\n");
      if (fieldErrors.age?.[0]) newErrors.birthdate = fieldErrors.age[0];
      if (fieldErrors.gender?.[0]) newErrors.gender = fieldErrors.gender[0];
      if (fieldErrors.location?.[0])
        newErrors.location = fieldErrors.location[0];
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      // Validera user form mot Zod register schema
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, age, gender, location, emailConsent }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrors({ email: data.error || "Något gick fel" });
        return;
      }

      if (data.requiresEmailConfirmation) {
        setRegisteredEmail(email);
        setRegistered(true);
        return;
      }

      const loginRes = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!loginRes.ok) {
        router.push("/login");
        return;
      }

      router.push("/profile/setup");
    } catch (err: unknown) {
      console.error(err);
      setErrors({ email: "Något gick fel, försök igen" });
    } finally {
      setLoading(false);
    }
  };

  if (registered) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream p-6">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-sm border border-gray-100">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-100 flex items-center justify-center">
            <Mail size={32} className="text-blue" />
          </div>
          <h1 className="text-2xl font-bold text-navy" style={{ fontFamily: "var(--font-playfair)" }}>
            Kolla din e-post
          </h1>
          <p className="text-sm text-muted mt-3">
            Vi har skickat ett bekräftelsemejl till{" "}
            <strong>{registeredEmail}</strong>
          </p>
          <p className="text-sm text-muted mt-2">
            Klicka på länken i mejlet för att aktivera ditt konto.
          </p>
          <p className="text-xs text-muted mt-6">
            Har du inte fått något mejl? Kontakta oss på{" "}
            <a href="mailto:help@buckit.se" className="text-blue font-medium">help@buckit.se</a>
          </p>
          <Link
            href="/login"
            className="inline-block mt-6 text-sm font-medium text-blue"
          >
            Tillbaka till inloggning
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-cream">
      <div className="hidden md:flex items-center justify-center bg-blue h-[35vh] md:h-auto md:w-2/5 md:min-h-screen px-6 flex-shrink-0">
        <div>
          <h2
            className="text-white font-bold text-5xl md:text-6xl"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            <BuckitLogo />
          </h2>
          <p className="text-white/70 text-sm mt-2">Kom ut och gör det.</p>
        </div>
      </div>

      <div className="md:flex-1 md:flex md:items-center md:justify-center md:overflow-y-auto">
        <form
          className="flex flex-col px-6 pt-10 pb-10 gap-5 md:w-full md:max-w-2xl md:py-10"
          onSubmit={handleSubmit}
        >
          <div>
            <h1
              className="text-2xl md:text-4xl font-bold text-navy"
              style={{ fontFamily: "var(--font-playfair)" }}
            >
              Registrera dig
            </h1>
            <p className="text-sm mt-1 text-muted">
              Skapa ett konto för att komma igång
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-navy">
              För- och efternamn
            </label>
            <input
              type="text"
              placeholder="Anna Andersson"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-4 text-base outline-none bg-white text-navy"
            />
            {errors.name && (
              <p className="text-red-500 text-xs">{errors.name}</p>
            )}
          </div>

          <div className="flex flex-col gap-5 md:grid md:grid-cols-2 md:gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-navy">
                Kön
              </label>
              <div className="relative">
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className={`w-full border border-gray-200 rounded-xl px-4 py-4 text-base bg-white appearance-none cursor-pointer ${gender ? "text-navy" : "text-muted"}`}
                >
                  <option value="" disabled>
                    Välj ditt kön ...
                  </option>
                  <option value="Male">Man</option>
                  <option value="Female">Kvinna</option>
                  <option value="Non_binary">Icke-binär</option>
                </select>
                <ChevronDown
                  size={16}
                  className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-muted"
                />
              </div>
              {errors.gender && (
                <p className="text-red-500 text-xs">{errors.gender}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <FormDatePicker
                label="Födelsedatum"
                value={birthdate}
                onChange={setBirthdate}
                defaultMonth={new Date(new Date().getFullYear() - 18, 0)}
                disableFuture
                showTime={false}
              />
              {errors.birthdate && (
                <p className="text-red-500 text-xs">{errors.birthdate}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-navy">
              Stad
            </label>
            <div className="relative">
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={`w-full border border-gray-200 rounded-xl px-4 py-4 text-base bg-white appearance-none cursor-pointer ${location ? "text-navy" : "text-muted"}`}
              >
                <option value="" disabled>
                  Var befinner du dig?
                </option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-muted"
              />
            </div>
            {errors.location && (
              <p className="text-red-500 text-xs">{errors.location}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-navy">
              E-mail
            </label>
            <input
              type="email"
              placeholder="namn@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-4 text-base outline-none bg-white text-navy"
            />
            {errors.email && (
              <p className="text-red-500 text-xs">{errors.email}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-navy">
              Lösenord
            </label>
            <div className="flex flex-col gap-2 md:grid md:grid-cols-2 md:gap-4">
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Minst 8 tecken, stor + liten bokstav + siffra"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-4 text-base outline-none bg-white pr-12 text-navy"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer transition-all"
                >
                  {showPassword ? (
                    <Eye size={18} className="text-muted" />
                  ) : (
                    <EyeOff size={18} className="text-muted" />
                  )}
                </button>
              </div>

              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Repetera lösenord"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-4 text-base outline-none bg-white pr-12 text-navy"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer transition-all"
                >
                  {showConfirmPassword ? (
                    <Eye size={18} className="text-muted" />
                  ) : (
                    <EyeOff size={18} className="text-muted" />
                  )}
                </button>
              </div>
            </div>
            {errors.password && (
              <ul className="text-red-500 text-xs list-disc list-inside space-y-0.5">
                {errors.password.split("\n").map((msg, i) => (
                  <li key={i}>{msg}</li>
                ))}
              </ul>
            )}
            {errors.confirmPassword && (
              <p className="text-red-500 text-xs">{errors.confirmPassword}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="terms"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="w-5 h-5 rounded border-gray-300 cursor-pointer"
              />
              <label htmlFor="terms" className="text-sm text-muted">
                Jag har läst och godkänt&nbsp;
                <button
                  type="button"
                  onClick={() => setShowTerms(true)}
                  className="font-bold underline text-blue cursor-pointer"
                >
                  användarvillkoren
                </button>
              </label>
            </div>
            {errors.terms && (
              <p className="text-red-500 text-xs">{errors.terms}</p>
            )}
          </div>

          {showTerms && <TermsModal onClose={() => setShowTerms(false)} />}

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="emailConsent"
                checked={emailConsent}
                onChange={(e) => setEmailConsent(e.target.checked)}
                className="w-5 h-5 rounded border-gray-300 cursor-pointer"
              />
              <label htmlFor="emailConsent" className="text-sm text-muted">
                Jag vill få tips och påminnelser via e-post
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl text-white font-semibold text-base disabled:opacity-50 cursor-pointer bg-blue border border-blue transition-all hover:bg-white hover:text-blue"
          >
            {loading ? "Registrerar... " : "Registrera dig"}
          </button>

          <p className="text-center text-sm text-muted">
            Redan medlem?&nbsp;
            <Link href="/login" className="font-bold text-blue transition-all">
              Logga in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
