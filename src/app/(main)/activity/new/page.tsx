import { db } from "@/db";
import { globalBucketItems } from "@/db/schema";
import { isNotNull } from "drizzle-orm";
import AddBucketItem from "@/components/features/AddBucketItem";

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ itemId?: string; title?: string }>;
}

export default async function NewActivityPage({ searchParams }: Props) {
  const { itemId, title } = await searchParams;

  const items = await db
    .select({
      id: globalBucketItems.id,
      title: globalBucketItems.title,
      category: globalBucketItems.category,
      icon: globalBucketItems.icon,
    })
    .from(globalBucketItems)
    .where(isNotNull(globalBucketItems.category));

  return <AddBucketItem items={items} itemId={itemId} title={title} />;
}
