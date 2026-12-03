import type { ChangeEvent } from "react";
import { useSearchParams } from "react-router";
import { useEntries } from "../../contexts/entries-context.ts";
import { Column } from "../../design-system/column.tsx";
import { EmptyState } from "../../design-system/empty-state.tsx";
import { Input } from "../../design-system/input.tsx";
import { Page } from "../../design-system/page.tsx";
import { RowLink } from "../../design-system/row-link.tsx";
import { Text } from "../../design-system/text.tsx";
import { TopBar } from "../../design-system/top-bar.tsx";
import { formatDayTitle } from "../../domain/dates.ts";
import { entryPreview } from "../../domain/entry-text.ts";
import { searchEntries } from "../../domain/search.ts";
import { dayPath, paths } from "../../routing/paths.ts";
import { BackLink } from "../navigation/back-link.tsx";
import { styles } from "./search.css.ts";

export function SearchScreen() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const { entries } = useEntries();
  const results = searchEntries(entries.values(), query);
  const handleQueryChange = (event: ChangeEvent<HTMLInputElement>) =>
    setParams({ q: event.target.value }, { replace: true });

  return (
    <Page>
      <TopBar leading={<BackLink to={paths.diary} />} title="Search" />
      <Column>
        <div className={styles.searchBox}>
          <Input
            aria-label="Search entries"
            autoFocus={true}
            onChange={handleQueryChange}
            placeholder="Search your diary"
            type="search"
            value={query}
          />
        </div>
        {query.trim() !== "" && results.length === 0 ? (
          <EmptyState>No entries match.</EmptyState>
        ) : null}
        {results.map((entry) => (
          <RowLink key={entry.date} to={dayPath(entry.date)}>
            <Text size="sm" tone="accent">
              {formatDayTitle(entry.date)}
            </Text>
            <Text lines="three" size="lg">
              {entryPreview(entry)}
            </Text>
          </RowLink>
        ))}
      </Column>
    </Page>
  );
}
