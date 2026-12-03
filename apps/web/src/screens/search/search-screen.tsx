import type { ChangeEvent } from "react";
import { BackLink } from "../../components/navigation/back-link.tsx";
import { useDiaryEntries } from "../../contexts/diary-entries-context.ts";
import { Input } from "../../design-system/controls/input.tsx";
import { EmptyState } from "../../design-system/display/empty-state.tsx";
import { RowLink } from "../../design-system/display/row-link.tsx";
import { Text } from "../../design-system/display/text.tsx";
import { Column } from "../../design-system/layout/column.tsx";
import { Page } from "../../design-system/layout/page.tsx";
import { TopBar } from "../../design-system/layout/top-bar.tsx";
import { formatDayTitle } from "../../lib/dates.ts";
import { diaryEntryPreview } from "../../lib/diary-entry-text.ts";
import { searchDiaryEntries } from "../../lib/search.ts";
import { useSearchQuery } from "../../routing/location-state.ts";
import { dayPath, paths } from "../../routing/paths.ts";
import { styles } from "./search.css.ts";

export function SearchScreen() {
  const [query, setQuery] = useSearchQuery();
  const { entries } = useDiaryEntries();
  const results = searchDiaryEntries(entries.values(), query);
  const handleQueryChange = (event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value);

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
              {diaryEntryPreview(entry)}
            </Text>
          </RowLink>
        ))}
      </Column>
    </Page>
  );
}
