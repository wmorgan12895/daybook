import { NavMenu } from "../../components/navigation/nav-menu.tsx";
import { ChoiceCard } from "../../design-system/controls/choice-card.tsx";
import { ThemeSwatches } from "../../design-system/controls/theme-swatches.tsx";
import { Text } from "../../design-system/display/text.tsx";
import { Column } from "../../design-system/layout/column.tsx";
import { Page } from "../../design-system/layout/page.tsx";
import { TopBar } from "../../design-system/layout/top-bar.tsx";
import { styles } from "./settings.css.ts";
import { THEMES } from "./theme.ts";
import { useTheme } from "./use-theme.ts";

export function SettingsScreen() {
  const [theme, setTheme] = useTheme();

  return (
    <Page>
      <TopBar leading={<NavMenu />} title="Settings" />
      <Column padding="md">
        <fieldset>
          <Text as="legend" className={styles.legend} size="lg">
            Theme
          </Text>
          <div className={styles.themes}>
            {THEMES.map(({ id, label }) => (
              <ChoiceCard
                checked={theme === id}
                key={id}
                label={label}
                name="theme"
                onSelect={setTheme}
                theme={id}
                value={id}
              >
                <ThemeSwatches />
              </ChoiceCard>
            ))}
          </div>
        </fieldset>
      </Column>
    </Page>
  );
}
