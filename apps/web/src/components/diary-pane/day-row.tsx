import { DateBadge } from "../../design-system/display/date-badge.tsx";
import { RowLink } from "../../design-system/display/row-link.tsx";
import { Text } from "../../design-system/display/text.tsx";
import { dayOfMonth, type IsoDate, weekdayShort } from "../../lib/dates.ts";
import { dayPath } from "../../routing/paths.ts";

export function DayRow({
  date,
  preview,
}: {
  readonly date: IsoDate;
  readonly preview: string | undefined;
}) {
  return (
    <RowLink layout="dated" to={dayPath(date)}>
      <DateBadge day={dayOfMonth(date)} weekday={weekdayShort(date)} />
      {preview === undefined ? (
        <Text size="lg" tone="muted">
          No entry
        </Text>
      ) : (
        <Text lines="four" size="lg">
          {preview}
        </Text>
      )}
    </RowLink>
  );
}
