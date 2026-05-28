import { getBucketItemById } from "@/admin/services/bucket-items";
import { notFound } from "next/navigation";
import BucketItemForm from "@/admin/components/BucketItemForm";

export default async function AdminEditBucketItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await getBucketItemById(id);

  if (!item) {
    notFound();
  }

  return <BucketItemForm item={item} />;
}
