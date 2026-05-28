import { db } from "@/db"
import { globalBucketItems } from "@/db/schema"
import { NextResponse } from "next/server"
import { eq, and } from "drizzle-orm"

interface RouteParams {
    params:Promise <{
        category:string
        subcategory:string
    }>
}

//made another api route that fetches all activities per subcat see this in "http://localhost:3000/explore/H%C3%A4nga" for example

export async function GET(_request: Request, {params}: RouteParams){
    const {category, subcategory} = await params

    const items = await db 
    .select({id:globalBucketItems.id, title: globalBucketItems.title})
    .from(globalBucketItems)
    .where(
        and(
            eq(globalBucketItems.category, decodeURIComponent(category)),
            eq(globalBucketItems.subcategory, decodeURIComponent(subcategory))
        )
    )

    return NextResponse.json(items)
}