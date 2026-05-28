import { globalBucketItems } from "@/db/schema";
import { db } from "@/db";
import { NextResponse } from "next/server";



export async function GET(){

    const items = await db
    .select()                  // SELECT * - alla kolumner
    .from(globalBucketItems) // ingen WHERE, ingen LIMIT

    return NextResponse.json(items)
}