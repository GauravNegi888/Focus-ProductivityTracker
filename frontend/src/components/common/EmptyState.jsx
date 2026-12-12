export default function EmptyState({
  icon: Icon,
  title = "Nothing here yet",
  description = "Add something to get started.",
}) {
  return (
    <div className="flex min-h-[130px] flex-col items-center justify-center text-center">
      {Icon && <Icon size={25} className="text-gray-600" />}
      <p className="mt-3 text-sm font-medium text-gray-300">{title}</p>
      <p className="mt-1 text-xs text-gray-500">{description}</p>
    </div>
  );
}
