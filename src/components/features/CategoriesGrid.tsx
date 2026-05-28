import Link from "next/link";

interface Category {
  category: string;
}

interface CategoriesGridProps {
  categories: Category[];
}

export default function CategoriesGrid({ categories }: CategoriesGridProps) {
  return (
    <>
      <div className="grid grid-cols-3 gap-4 p-4">
        {categories.map((c) => (
          <Link key={c.category} href={`/explore/${c.category}`}>
            <span className="text-4xl mb-2">{c.category}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
