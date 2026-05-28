import { db } from "@/db"
import { globalBucketItems } from "@/db/schema"
import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"

interface RouteParams {
    params: Promise<{
        category: string
    }>
}

export async function GET (_request : Request, {params}: RouteParams){

    const {category} = await params

    const subCategories = await db
    .selectDistinct({subcategory: globalBucketItems.subcategory})
    .from(globalBucketItems)
    .where(eq(globalBucketItems.category, category))

    return NextResponse.json(subCategories)

}