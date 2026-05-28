"use client";

import { X } from "lucide-react";
import BuckitLogo from "./BuckitLogo";

interface TermsModalProps {
  onClose: () => void;
}

export default function TermsModal({ onClose }: TermsModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col md:flex-row bg-cream">
      <div className="hidden md:flex items-center justify-center bg-blue md:w-2/5 md:min-h-screen px-6 flex-shrink-0">
        <div>
          <BuckitLogo />
          <p className="text-white/70 text-sm mt-2">Kom ut och gör det.</p>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="px-6 pt-10 md:pt-6 pb-4 border-b border-gray-100 md:border-0 relative">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-navy font-serif">
            Användarvillkor
          </h2>
          <p className="md:hidden text-xs text-center mt-1 text-muted">
            Senast uppdaterat: maj 2026
          </p>
          <button
            type="button"
            onClick={onClose}
            className="flex absolute right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full items-center justify-center cursor-pointer bg-navy/5"
          >
            <X size={18} className="text-muted" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 md:px-8 py-5">
          <div className="md:bg-white md:rounded-2xl md:shadow-sm md:p-8 flex flex-col gap-5">
            <p className="hidden md:block text-xs text-muted">
              Senast uppdaterat: maj 2026
            </p>

            <section>
              <h3 className="font-bold text-base mb-2 text-navy">
                1. Om Buckit
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Buckit är en social aktivitetsapp som hjälper användare att
                hitta och arrangera aktiviteter tillsammans med andra i
                närheten. Tjänsten tillhandahålls av Buckit, Stockholm, Sverige.
              </p>
              <p className="text-sm leading-relaxed mt-2 text-muted">
                Genom att skapa ett konto och använda Buckit godkänner du dessa
                villkor i sin helhet. Läs dem noggrant.
              </p>
            </section>

            <section>
              <h3 className="font-bold text-base mb-2 text-navy">
                2. Krav för att använda tjänsten
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Du måste vara minst 18 år för att registrera ett konto. Du måste
                ange korrekta och sanningsenliga uppgifter vid registrering. Du
                ansvarar själv för att hålla din inloggningsinformation säker
                och konfidentiell. Ett konto är personligt och får inte delas
                med eller överlåtas till en annan person.
              </p>
            </section>

            <section>
              <h3 className="font-bold text-base mb-2 text-navy">
                3. Tillåten användning
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Buckit är avsedd för sociala, fritidsbaserade aktiviteter i en
                trygg och inkluderande miljö. Tjänsten får enbart användas för
                lagliga syften och i enlighet med dessa villkor. Du förbinder
                dig att behandla andra användare med respekt och att inte
                använda appen i kommersiellt syfte utan skriftligt tillstånd.
              </p>
            </section>

            <section>
              <h3 className="font-bold text-base mb-2 text-navy">
                4. Förbjudet innehåll och förbjudna aktiviteter
              </h3>
              <p className="text-sm font-semibold mb-1 text-navy">
                4.1 Politiska och religiösa evenemang
              </p>
              <p className="text-sm leading-relaxed text-muted">
                Buckit får inte användas för att arrangera, marknadsföra eller
                rekrytera till evenemang av politisk eller religiös karaktär.
                Detta innefattar politiska möten, kampanjevenemang, valarbete,
                manifestationer, religiösa samlingar, mässor, gudstjänster och
                rekrytering till religiösa rörelser.
              </p>
              <p className="text-sm leading-relaxed mt-2 mb-3 text-muted">
                Syftet med denna regel är att hålla Buckit som en neutral,
                välkomnande plats för alla oavsett politisk eller religiös
                tillhörighet.
              </p>
              <p className="text-sm font-semibold mb-1 text-navy">
                4.2 Övriga förbud
              </p>
              <p className="text-sm leading-relaxed text-muted">
                Det är vidare förbjudet att anordna aktiviteter som strider mot
                svensk lag, publicera innehåll som diskriminerar baserat på kön,
                ålder, etnicitet eller sexuell läggning, använda appen för
                försäljning av varor eller tjänster, samt att automatisera
                användning av tjänsten.
              </p>
            </section>

            <section>
              <h3 className="font-bold text-base mb-2 text-navy">
                5. Ansvar för aktiviteter
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Buckit är en matchningsplattform — vi är inte arrangör. Den som
                skapar en aktivitet är personligen ansvarig för att den
                genomförs som utlovat, att tillämpliga lagar följs och för
                deltagarnas säkerhet. Buckit tar inget ansvar för skador,
                olyckor eller konflikter som uppstår vid aktiviteter arrangerade
                via plattformen.
              </p>
            </section>

            <section>
              <h3 className="font-bold text-base mb-2 text-navy">
                6. Matchning och kommunikation
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Buckit använder dina intressen och preferenser för att visa
                relevanta aktiviteter och matcha dig med lämpliga deltagare. All
                kommunikation mellan användare sker på eget ansvar. Buckit är
                inte part i sådana konversationer och ansvarar inte för
                innehållet.
              </p>
            </section>

            <section>
              <h3 className="font-bold text-base mb-2 text-navy">
                7. Personuppgifter
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Dina personuppgifter behandlas i enlighet med vår
                integritetspolicy och uppfyller kraven i GDPR. Du har rätt att
                begära tillgång till, rättelse av eller radering av dina
                uppgifter. Kontakta oss på privacy@buckit.se.
              </p>
            </section>

            <section>
              <h3 className="font-bold text-base mb-2 text-navy">
                8. Rapportering och moderering
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Brott mot dessa villkor kan rapporteras via appen. Vi
                förbehåller oss rätten att ta bort innehåll, tillfälligt eller
                permanent stänga av konton, samt neka åtkomst till tjänsten utan
                angivande av skäl.
              </p>
            </section>

            <section>
              <h3 className="font-bold text-base mb-2 text-navy">
                9. Immateriella rättigheter
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Allt innehåll i appen ägs av Buckit och skyddas av upphovsrätt.
                Innehåll du publicerar förblir ditt, men du ger Buckit en
                icke-exklusiv, royaltyfri rätt att använda det inom ramen för
                tjänsten.
              </p>
            </section>

            <section>
              <h3 className="font-bold text-base mb-2 text-navy">
                10. Ansvarsbegränsning
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Buckit tillhandahålls &quot;som den är&quot; utan garantier om
                tillgänglighet eller felfrihet. Vi ansvarar inte för förluster
                till följd av avbrott, handlingar från andra användare, eller
                indirekta skador och följdskador.
              </p>
            </section>

            <section>
              <h3 className="font-bold text-base mb-2 text-navy">
                11. Ändringar av villkoren
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Vi förbehåller oss rätten att uppdatera dessa villkor. Vid
                väsentliga ändringar meddelas du via appen eller e-post senast
                30 dagar innan ändringen träder i kraft. Fortsatt användning
                innebär att du accepterar de nya villkoren.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
