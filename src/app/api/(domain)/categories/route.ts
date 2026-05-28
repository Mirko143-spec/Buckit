import { db } from "@/db"
import { globalBucketItems } from "@/db/schema"
import { isNotNull } from "drizzle-orm"
import { NextResponse } from "next/server"


export async function GET(){

    const categories = await db

    .selectDistinct({category: globalBucketItems.category})
    .from(globalBucketItems)
    .where(isNotNull(globalBucketItems.category))

    return NextResponse.json(categories)
}