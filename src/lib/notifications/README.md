# Notifications

DB-backed notiser per användare. Varje notistyp är en funktion i presets + en post i registry.

## Lägg till en ny notis — 3 steg

### 1. Lägg till ett preset (`presets.ts`)

Presetet äger URL:en — action-filer skickar bara ID:n, aldrig råa sökvägar.

```ts
export const notificationPresets = {
  minNotis(activityTitle: string, activityId: string) {
    return {
      type: "min.notis",
      title: `${activityTitle}`,
      message: `Något hände.`,
      href: `/activity/${activityId}?from=bucket`,
    };
  },
};
```

**Navigationskonventioner i href:**
- `?from=bucket` — bakåtknappen på aktivitetssidan pekar på `/bucket` (Aktiva-fliken)
- `?from=bucket&tab=saved` — bakåtknappen pekar på `/bucket?tab=saved` (Bokmärkta-fliken)
- Ingen `?from` — bakåtknappen pekar på `/` (Väggen)

### 2. Lägg till en renderer (`registry.tsx`)

```tsx
"min.notis": { icon: <StarIcon className="size-4" /> },
```

`type` måste matcha exakt. Vill du att notiser av samma typ ska grupperas, lägg till `groupLabel`:

```tsx
"min.notis": { icon: <StarIcon className="size-4" />, groupLabel: "Min notis" },
```

### 3. Anropa från server action

```ts
await notifyUser(userId, notificationPresets.minNotis(title, activityId));
```

---

## Chattnotiser — upsert-mönster

Chattnotiser använder `upsertChatNotification` istället för `notifyUser`. En rad per chattrum per användare — uppdateras med ny förhandsvisning och räknare för varje nytt meddelande.

```ts
await upsertChatNotification(userId, roomId, activityTitle, senderName, preview);
```

Anropas från `POST /api/chatrooms/[id]/messages` efter att meddelandet sparats.

---

## Realtidsuppdatering

Klockan lyssnar på två saker:
1. **`notifications:refresh` window-event** — för klientinitierade notiser (t.ex. bokmärke). Triggas via `refreshNotifications()`.
2. **Socket `notification:new`** — för serverinitierade notiser (t.ex. chattmeddelanden). Socketen emittar till `user:${userId}` via `emitToRoom`, klockan tar emot och dispatchar samma window-event.

```ts
// Efter en klientaction som skapar en notis:
import { refreshNotifications } from "@/lib/notifications/refresh";
refreshNotifications();
```

---

## Var saker finns

| Fil | Roll |
|---|---|
| `presets.ts` | En funktion per notistyp. Bygger DB-raden inkl. href. |
| `notifyUser.ts` | Infogar rad + trimmar till 100 per användare. Innehåller även `upsertChatNotification`. |
| `registry.tsx` | Mappar `type` → ikon (+ valfri `groupLabel`). |
| `NotificationBell.tsx` | UI. Hämtar, visar olästa, hanterar klick och borttagning. Lyssnar på socket och window-events. |
| `refresh.ts` | `refreshNotifications()` — dispatchar window-event som klockan lyssnar på. |
| `src/app/api/(domain)/notifications/route.ts` | `GET` — returnerar användarens notiser, nyast först. |
| `src/app/api/(domain)/notifications/[id]/route.ts` | `PATCH` markerar läst. `DELETE` tar bort. Båda scope:ade på `userId`. |

---

## Gruppering

Notiser med `groupLabel` i registry gruppas om de är av samma typ och skapades inom 2 minuter (`GROUP_WINDOW_MS` i `NotificationBell.tsx`).

Titeln måste börja med `groupLabel` för att barnraden ska visas rent:

```ts
title: `Bokmarkerade ${activityTitle}` // groupLabel = "Bokmarkerade"
// → grupphuvud: "Bokmarkerade"
// → barnrad:    "vinprovning"
```

---

## Vanliga fel

- **`relation "notifications" does not exist`** → kör `pnpm exec dotenv -e .env -- npx drizzle-kit push`
- **`type` matchar inte** → klockan faller tillbaka på generisk ikon och navigerar inte
- **Gamla notiser har fel href** → notiser lagrar href vid skapandet — radera gamla och skapa nya för att testa
