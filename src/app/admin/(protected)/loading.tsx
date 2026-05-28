export default function AdminLoading() {
  return (
    <div className="flex items-center justify-center py-20">
      <div
        className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
        style={{ borderColor: "var(--blue)", borderTopColor: "transparent" }}
      />
    </div>
  );
}
