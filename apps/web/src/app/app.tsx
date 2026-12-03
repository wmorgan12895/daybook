import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { EntriesProvider } from "../contexts/entries-provider.tsx";
import { apiRepository } from "../data/client.ts";
import { HomeScreen } from "../features/diary/home-screen.tsx";
import { DayScreen } from "../features/entry/day-screen.tsx";
import { OnThisDayScreen } from "../features/on-this-day/on-this-day-screen.tsx";
import { SearchScreen } from "../features/search/search-screen.tsx";
import { SettingsScreen } from "../features/settings/settings-screen.tsx";
import { YearScreen } from "../features/year/year-screen.tsx";
import { paths } from "../routing/paths.ts";
import { LoadGate } from "./load-gate.tsx";

const repository = apiRepository();

export function App() {
  return (
    <EntriesProvider repository={repository}>
      <BrowserRouter>
        <LoadGate>
          <Routes>
            <Route element={<HomeScreen />} path={paths.diary} />
            <Route element={<DayScreen />} path="/day/:date" />
            <Route element={<YearScreen />} path={paths.calendar} />
            <Route element={<OnThisDayScreen />} path={paths.onThisDay} />
            <Route element={<SearchScreen />} path={paths.search} />
            <Route element={<SettingsScreen />} path={paths.settings} />
            <Route element={<Navigate replace={true} to={paths.diary} />} path="*" />
          </Routes>
        </LoadGate>
      </BrowserRouter>
    </EntriesProvider>
  );
}
