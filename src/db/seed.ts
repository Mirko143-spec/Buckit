import { db } from "./index";
import { globalBucketItems, activityLogs } from "./schema";
import { activities } from "./data/activities";
import {
  users,
  icons,
  userIcons,
  userProfiles,
  userBucketItems,
} from "./schema";

async function main() {
  console.log("Rensar gammal data...");
  await db.delete(activityLogs)
  await db.delete(userBucketItems);
  await db.delete(userIcons);
  await db.delete(userProfiles);
  await db.delete(users);
  await db.delete(globalBucketItems);
  await db.delete(icons);

  console.log("Seedar ny data...");

  const toSlug = (str: string) =>
    str
      .toLowerCase()
      .trim()
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const rows = activities.map((a) => ({
    title: a.title,
    slug: toSlug(a.title),
    category: a.category,
    subcategory: a.subcategory,
    icon: a.icon ?? null,
    level: 1,
  }));

  await db.insert(globalBucketItems).values(rows);

  const insertedItems = await db
    .select({
      id: globalBucketItems.id,
      title: globalBucketItems.title,
    })
    .from(globalBucketItems);

     const itemIdByTitle = new Map(
    insertedItems.map((item) => [item.title, item.id])
  );

  const getItemId = (title: string) => {
    const itemId = itemIdByTitle.get(title);

    if (!itemId) {
      throw new Error(`Missing global bucket item for title: ${title}`);
    }

    return itemId;
  };

  // TEST seed för user profiles + icons
const insertedUsers = await db
    .insert(users)
    .values([
      {
        name: "Anna",
        email: "anna@example.com",
        password: "hashed_password_1",
        emailConsent: true,
        emailConfirmed: true,
        isActive: true,
      },
      {
        name: "Bob",
        email: "bob@example.com",
        password: "hashed_password_2",
        emailConsent: true,
        emailConfirmed: true,
        isActive: true,
      },
      {
        name: "Elvis",
        email: "elvis@example.com",
        password: "hashed_password_3",
        emailConsent: false,
        emailConfirmed: false,
        isActive: true,
      },
      {
        name: "Sara",
        email: "sara@example.com",
        password: "hashed_password_4",
        emailConsent: true,
        emailConfirmed: true,
        isActive: true,
      },
      {
        name: "Tara",
        email: "tara@example.com",
        password: "hashed_password_5",
        emailConsent: true,
        emailConfirmed: false,
        isActive: true,
      },
      {
        name: "Leffe Skoglund",
        email: "leffe@example.com",
        password: "hashed_password_6",
        emailConsent: true,
        emailConfirmed: true,
        isActive: true,
      },
      {
        name: "Aiwa",
        email: "aiwa@example.com",
        password: "hashed_password_7",
        emailConsent: true,
        emailConfirmed: true,
        isActive: true,
      },
      {
        name: "Nino",
        email: "nino@example.com",
        password: "hashed_password_8",
        emailConsent: false,
        emailConfirmed: false,
        isActive: true,
      },
    ])
    .returning({ id: users.id });

    await db.insert(userProfiles).values([
  { userId: insertedUsers[0].id, nickname: "Anna", age: 25, gender: "female", location: "Stockholm", onboardingCompleted: true },
  { userId: insertedUsers[1].id, nickname: "Bob", age: 30, gender: "male", location: "Stockholm", onboardingCompleted: true },
  { userId: insertedUsers[2].id, nickname: "Elvis", age: 28, gender: "male", location: "Stockholm", onboardingCompleted: true },
  { userId: insertedUsers[3].id, nickname: "Sara", age: 27, gender: "female", location: "Stockholm", onboardingCompleted: true },
  { userId: insertedUsers[4].id, nickname: "Tara", age: 32, gender: "female", location: "Stockholm", onboardingCompleted: true },
  { userId: insertedUsers[5].id, nickname: "Leffe", age: 55, gender: "male", location: "Stockholm", onboardingCompleted: true },
  { userId: insertedUsers[6].id, nickname: "Aisha", age: 29, gender: "female", location: "Stockholm", onboardingCompleted: true },
  { userId: insertedUsers[7].id, nickname: "Nino", age: 24, gender: "male", location: "Stockholm", onboardingCompleted: true },
]);

    await db
    .insert(userBucketItems)
    .values([
   
      {
        userId: insertedUsers[0].id,
        itemId: getItemId("Vinprovning"),
        description: null,
        minPeople: 4,
        gender: "all",
        location: "Stockholm",
        minAge: 20,
        maxAge: 30,
        when: new Date("2026-07-04T17:00:00Z"),
        
      },
      {
        userId: insertedUsers[1].id,
        itemId: getItemId("Gå på cocktailbar"),
        description: "Drömmer om detta länge",
        minPeople: 3,
        gender: "male",
        location: "Stockholm",
        minAge: 18,
        when: new Date("2026-08-10T20:00:00Z"),
        
      },
      {
        userId: insertedUsers[1].id,
        itemId: getItemId("Afterwork"),
        description: null,
        minPeople: 3,
        gender: "all",
        location: "Göteborg",
        minAge: 18,
        when: new Date("2026-09-01T16:30:00Z"),    
        
      },
      {
        userId: insertedUsers[2].id,
        itemId: getItemId("Konsert"),
        description: "Rock i Kungträdgården",
        minPeople: 3,
        gender: "male",
        location: "Stockholm",
        minAge: 25,
        when: new Date("2026-07-20T19:00:00Z"),
        
      },
      {
        userId: insertedUsers[3].id,
        itemId: getItemId("Klättring"),
        description: "Behöver nån som håller i repet på klättercenter",
        minPeople: 3,
        gender: "male",
        location: "Stockholm",
        minAge: 25,
        when: new Date("2026-10-05T10:00:00Z"), 
        
      },
      {
        userId: insertedUsers[4].id,
        itemId: getItemId("Vernissage & Galleri"),
        description: "Jag vill gå på bokrelease i på bokugglan i Gamla Stan",
        minPeople: 3,
        maxPeople: 6,
        gender: "all",
        location: "Stockholm",
        minAge: 30,
        maxAge: 70,
        when: new Date("2026-11-12T14:00:00Z"),
      },
      {
        userId: insertedUsers[5].id,
        itemId: getItemId("Gå på fotbollsmatch"),
        description: "Bajen och bärs i helgen?",
        minPeople: 10,
        maxPeople: 50,
        gender: "male",
        location: "Stockholm",
        minAge: 50,
        maxAge: 70,
        when: new Date("2026-06-28T15:00:00Z"),
      },
      {
        userId: insertedUsers[6].id,
        itemId: getItemId("Boule"),
        description: "Kanske en picknickfilt och rosé också?",
        minPeople: 4,
        maxPeople: 6,
        gender: "female",
        location: "Uppsala",
        minAge: 18,
        maxAge: 40,
        when: new Date("2026-08-22T13:00:00Z"),
      },
      {
        userId: insertedUsers[7].id,
        itemId: getItemId("Vandring"),
        description: "FOTOPROMENAD I SÖDERFÖRORT, jag har länge velat promenera längs med röda linjen. Ta med kameran och häng med",
        minPeople: 4,
        maxPeople: 6,
        gender: "all",
        location: "Stockholm",
        minAge: 18,
        when: new Date("2026-09-19T09:00:00Z"),
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(icons)
    .values([
      { iconType: "vibe_chill", iconUrl: "🧘", iconDescription: "Chill vibe" },
      {
        iconType: "vibe_adventurous",
        iconUrl: "🧗",
        iconDescription: "Adventurous vibe",
      },
      {
        iconType: "badge_first_login",
        iconUrl: "🎊",
        iconDescription: "First time login",
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(userIcons)
    .values([
      { userId: insertedUsers[0].id, iconType: "vibe_chill" },
      { userId: insertedUsers[0].id, iconType: "badge_first_login" },
      { userId: insertedUsers[1].id, iconType: "vibe_adventurous" },
    ])
    .onConflictDoNothing();

  // Seed activity logs - one per filter category, all with date 14-05-2026
  const fixedDate = new Date("2026-05-14T10:00:00Z");

  await db.insert(activityLogs).values([
    // Admin (inget targetId, inga details )
    { adminId: insertedUsers[0].id, action: "ADMIN_LOGIN", targetType: "auth", createdAt: fixedDate },
    { adminId: insertedUsers[0].id, action: "ADMIN_LOGOUT", targetType: "auth", createdAt: new Date("2026-05-14T10:30:00Z") },
    // User - matchar users.ts: createUser sparar { name, email }, updateUser sparar changed fields, deleteUser sparar inga details
    { adminId: insertedUsers[0].id, action: "CREATE_USER", targetType: "user", targetId: insertedUsers[1].id, details: { name: "Bob", email: "bob@example.com" }, createdAt: new Date("2026-05-14T11:00:00Z") },
    { adminId: insertedUsers[0].id, action: "UPDATE_USER", targetType: "user", targetId: insertedUsers[2].id, details: { name: "Elvis King" }, createdAt: new Date("2026-05-14T11:30:00Z") },
    { adminId: insertedUsers[0].id, action: "DELETE_USER", targetType: "user", targetId: insertedUsers[3].id, createdAt: new Date("2026-05-14T12:00:00Z") },
    // Bucket (user actions)
    { userId: insertedUsers[0].id, action: "JOIN_BUCKET_ITEM", targetType: "bucket", targetId: insertedUsers[1].id, details: { item: "Afterwork" }, createdAt: new Date("2026-05-14T15:00:00Z") },
    { userId: insertedUsers[1].id, action: "BOOKMARK", targetType: "bucket", targetId: insertedUsers[0].id, details: { item: "Ta en bärs" }, createdAt: new Date("2026-05-14T15:30:00Z") },
    { userId: insertedUsers[2].id, action: "UNBOOKMARK", targetType: "bucket", targetId: insertedUsers[0].id, details: { item: "Vinprovning" }, createdAt: new Date("2026-05-14T16:00:00Z") },
    { userId: insertedUsers[0].id, action: "CREATE_BUCKET_ITEM", targetType: "bucket", targetId: insertedUsers[0].id, details: { title: "Picknick i park" }, createdAt: new Date("2026-05-14T16:30:00Z") },
    { userId: insertedUsers[1].id, action: "UPDATE_BUCKET_ITEM", targetType: "bucket", targetId: insertedUsers[1].id, details: { description: "Nu med mer info" }, createdAt: new Date("2026-05-14T17:00:00Z") },
    { userId: insertedUsers[2].id, action: "DELETE_BUCKET_ITEM", targetType: "bucket", targetId: insertedUsers[2].id, createdAt: new Date("2026-05-14T17:30:00Z") },
  ]);

  console.log("Seeding klar");
  process.exit(0);
}

main().catch((err) => {
  console.error("Seeding failed", err);
  process.exit(1);
});

