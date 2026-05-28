import { getBucketItems } from "@/admin/services/bucket-items";
import BucketItemsTableClient from "./BucketItemsTableClient";

export default async function AdminBucketItemsPage() {
  const items = await getBucketItems();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm" style={{ color: "var(--muted)" }}>
          Totalt {items.length} bucket-objekt
        </p>
      </div>

      <BucketItemsTableClient items={items} />
    </div>
  );
}
