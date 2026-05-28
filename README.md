<!-- Copy and paste the converted output. -->

<!-----



Conversion time: 5.673 seconds.


Using this Markdown file:

1. Paste this output into your source file.
2. See the notes and action items below regarding this conversion run.
3. Check the rendered output (headings, lists, code blocks, tables) for proper
   formatting and use a linkchecker before you publish this page.

Conversion notes:

* Docs™ to Markdown version 2.0β2
* Wed May 27 2026 02:07:46 GMT-0700 (västnordamerikansk sommartid)
* Source doc: Buckit Readme
----->


# Buckit – Get out there and do it

Buckit is a social platform created to counteract involuntary loneliness. By shifting the focus from superficial digital interaction to meaningful, real-life activities, Buckit helps people find new friends, build networks, and break isolation in their daily lives.Purpose and Vision

Involuntary loneliness is one of the greatest societal challenges of our time. Buckit functions as a digital bridge to physical community. The platform lowers the threshold for meeting new people by gathering individuals around common interests – whether it's having a coffee, playing racquet sports, or going to a concert.

---Selected Features



* **Activity Feed ("The Wall")**: A gathering place for user-created activities. The feed is dynamically prioritized based on the user's interests, relevance score, and profile.
* **Inclusive Matching**: The possibility for creators to set welcoming boundaries (e.g., age range or gender) to ensure all participants feel safe.
* **Live Chat**: When a given number of matches is reached, a live chat opens where participants can discuss details and get to know each other.
* **Smart Filters**: Find the right context immediately by filtering by city, age, gender, and an exact **date range** (corrected for local time zones).
* **Advanced Search with Fallback**: A combination of exact search (Trigram/ILike) and "Fuzzy search" (PostgreSQL Similarity) that provides smart suggestions ("Did you mean...?") if the user misspells a word.
* **Responsive Mobile Focus**: Optimized mobile interface with a smooth bottom navigation to make the app easy to use on the go.

## Tech Stack

### Frontend



* **Next.js 16 (App Router)** with **React 19**
* **Tailwind CSS v4** + **shadcn/ui** (Radix UI components)
* **Zustand** (global state)
* **Socket.io-client** (real-time)
* **Zod** (validation)
* **date-fns**, **lucide-react**, **sonner** (toasts)

Backend



* **Next.js API Routes** (server-side logic)
* **Socket.io** (separate socket server via `tsx`)
* **Drizzle ORM** + **PostgreSQL** (postgres driver)
* **bcryptjs** (password hashing)
* **jose** (JWT)
* **nodemailer** (email)

Infrastructure & Tooling



* **GitLab** / **GitLab CI/CD**
* **Docker** / **Docker Compose** (local database)
* **Kubernetes** (k8s manifests are in `k8s`)
* **pnpm** (package manager)
* **TypeScript 5**
* **Vitest** + **Testing Library** (tests)
* **ESLint**
* **Figma** (Design and planning)

## Framtida utveckling & Roadmap

- **AI-Assisterad Aktivitetsplanering:** Integrering av LLM (t.ex. OpenAI) för att automatiskt generera förslag på specifika platser (t.ex. museer eller caféer) baserat på användarens hemort, samt ge förslag på isbrytare för att underlätta det första fysiska mötet.
- **Buckit for Business (Kontextuella grupperbjudanden):** En affärsmodell där lokala företag (restauranger, AW-ställen, aktivitetsföretag) kan annonsera riktade grupperbjudanden. Exempelvis: *"Kom 6 personer från Buckit och få 20% rabatt"*. Detta sänker tröskeln för deltagarna att bjuda in fler, samtidigt som det skapar en hållbar intäktsmodell för plattformen.

## Installation and Local Development

For setup instructions, environment variables, database migrations, and running the app locally, see [TECHNICAL.md](docs/TECHNICAL.md).