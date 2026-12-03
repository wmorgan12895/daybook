import { BrowserRouter, Route, Routes } from "react-router";
import { DiaryEntriesProvider } from "../contexts/diary-entries-provider.tsx";
import { apiRepository } from "../data/client.ts";
import { createDiaryEntriesStore } from "../data/diary-entries-store.ts";
import { paths } from "../routing/paths.ts";
import { RedirectToDiary } from "../routing/redirect-to-diary.tsx";
import { DayScreen } from "../screens/day/day-screen.tsx";
import { DiaryScreen } from "../screens/diary/diary-screen.tsx";
import { OnThisDayScreen } from "../screens/on-this-day/on-this-day-screen.tsx";
import { SearchScreen } from "../screens/search/search-screen.tsx";
import { SettingsScreen } from "../screens/settings/settings-screen.tsx";
import { YearScreen } from "../screens/year/year-screen.tsx";
import { LoadGate } from "./load-gate.tsx";

const store = createDiaryEntriesStore(apiRepository());

export function App() {
  return (
    <DiaryEntriesProvider store={store}>
      <BrowserRouter>
        <LoadGate>
          <Routes>
            <Route element={<DiaryScreen />} path={paths.diary} />
            <Route element={<DayScreen />} path="/day/:date" />
            <Route element={<YearScreen />} path={paths.calendar} />
            <Route element={<OnThisDayScreen />} path={paths.onThisDay} />
            <Route element={<SearchScreen />} path={paths.search} />
            <Route element={<SettingsScreen />} path={paths.settings} />
            <Route element={<RedirectToDiary />} path="*" />
          </Routes>
        </LoadGate>
      </BrowserRouter>
    </DiaryEntriesProvider>
  );
}
