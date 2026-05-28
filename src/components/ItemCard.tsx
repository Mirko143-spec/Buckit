interface ItemCardProps {
  title: string;
  icon: string | null;
}

export default function ItemCard({ title, icon }: ItemCardProps) {
  return (
    <div>
      <span>{icon ?? "🎯"}</span>
      <span>{title}</span>
    </div>
  );
}
