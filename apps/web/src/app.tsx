import type { ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { apiRepository } from "./data/client.ts";
import { EntriesProvider } from "./data/entries.tsx";
import { useEntries } from "./data/entries-context.ts";
import { DayScreen } from "./screens/day-screen.tsx";
import { HomeScreen } from "./screens/home-screen.tsx";
import { OnThisDayScreen } from "./screens/on-this-day-screen.tsx";
import { SearchScreen } from "./screens/search-screen.tsx";
import { SettingsScreen } from "./screens/settings-screen.tsx";
import { YearScreen } from "./screens/year-screen.tsx";

const repository = apiRepository();

function LoadGate({ children }: { readonly children: ReactNode }) {
  const { status } = useEntries();
  if (status === "loading") {
    return <p className="p-6 text-muted">Loading your diary…</p>;
  }
  if (status === "error") {
    return <p className="p-6">Couldn't load your diary. Is the server running?</p>;
  }
  return children;
}

export function App() {
  return (
    <EntriesProvider repository={repository}>
      <BrowserRouter>
        <LoadGate>
          <Routes>
            <Route element={<HomeScreen />} path="/" />
            <Route element={<DayScreen />} path="/day/:date" />
            <Route element={<YearScreen />} path="/calendar" />
            <Route element={<OnThisDayScreen />} path="/on-this-day" />
            <Route element={<SearchScreen />} path="/search" />
            <Route element={<SettingsScreen />} path="/settings" />
            <Route element={<Navigate replace={true} to="/" />} path="*" />
          </Routes>
        </LoadGate>
      </BrowserRouter>
    </EntriesProvider>
  );
}
