import { ArrowLeft } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { TopBar } from "../components/top-bar.tsx";
import { buttonVariants } from "../components/ui/button-variants.ts";
import { Input } from "../components/ui/input.tsx";
import { useEntries } from "../data/entries-context.ts";
import { formatDayTitle } from "../domain/dates.ts";
import { searchEntries } from "../domain/search.ts";
import { entryPreview } from "../domain/text.ts";

export function SearchScreen() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const { entries } = useEntries();
  const results = searchEntries(entries.values(), query);

  return (
    <div className="flex min-h-full flex-col">
      <TopBar
        leading={
          <Link
            aria-label="Back to diary"
            className={buttonVariants({ size: "icon", variant: "ghost" })}
            to="/"
          >
            <ArrowLeft />
          </Link>
        }
        title="Search"
      />
      <div className="mx-auto flex w-full max-w-2xl flex-col">
        <div className="border-border border-b px-4 py-3">
          <Input
            aria-label="Search entries"
            autoFocus={true}
            className="text-lg"
            onChange={(event) => setParams({ q: event.target.value }, { replace: true })}
            placeholder="Search your diary"
            type="search"
            value={query}
          />
        </div>
        {query.trim() !== "" && results.length === 0 ? (
          <p className="p-4 text-muted">No entries match.</p>
        ) : null}
        {results.map((entry) => (
          <Link
            className="border-border border-b px-4 py-3 hover:bg-surface"
            key={entry.date}
            to={`/day/${entry.date}`}
          >
            <p className="text-accent text-sm">{formatDayTitle(entry.date)}</p>
            <p className="line-clamp-3 text-lg">{entryPreview(entry)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
