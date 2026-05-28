import { db } from "@/db"
import { userBucketItems } from "@/db/schema"
import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { verifyJWT } from "@/lib/auth"

export async function POST(request: Request) {
  // 1. Verify auth token from cookie
  const cookieStore = await cookies()
  const token = cookieStore.get("auth_token")?.value

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const payload = await verifyJWT(token)
  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const userId = payload.userId

  // 2. Parse body — userId comes from JWT, not body = destructuring the object
  const body = await request.json()
  const { itemId, description, minPeople, maxPeople, gender, minAge, maxAge, timeframe: _timeframe } = body

  if (!itemId) {
    return NextResponse.json({ error: "itemId is required" }, { status: 400 })
  }

  // 3. Insert into user_bucket_items = method chaining returns the values i pick in the modal and sends em to db
  const result = await db
    .insert(userBucketItems)
    .values({
      userId,
      itemId,
      description,
      minPeople,
      maxPeople,
      gender,
      minAge,
      maxAge,
      when: new Date(),
    })
    .returning()

  return NextResponse.json(result[0], { status: 201 })
}
