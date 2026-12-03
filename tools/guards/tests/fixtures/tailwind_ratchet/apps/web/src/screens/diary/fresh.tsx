export function Fresh({ open }: { readonly open: boolean }) {
  return <div className={cn("flex gap-2", open && "bg-surface")} />;
}
