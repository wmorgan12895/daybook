import { expect, test as it, type Page } from "@playwright/test";

const FIXED_NOW = new Date("2026-11-28T09:00:00-05:00");
const THANKSGIVING_RESULT = /Thu, Nov 26, 26/u;
const LATE_NOVEMBER_RESULT = /Nov 2\d/u;
const blocked: string[] = [];

it.beforeEach(async ({ page, baseURL }) => {
  const { origin } = new URL(baseURL ?? "about:blank");
  blocked.length = 0;
  await page.clock.setFixedTime(FIXED_NOW);
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (url.startsWith(origin)) {
      await route.continue();
    } else {
      blocked.push(url);
      await route.abort();
    }
  });
});

it.afterEach(() => {
  expect(blocked, "the app must make no requests off this machine").toEqual([]);
});

async function capture(page: Page, name: string) {
  await page.screenshot({ path: `../../.verify/screenshots/${name}.png` });
  await expect(page).toHaveScreenshot(`${name}.png`);
}

it("opens on the month calendar with the days listed newest first", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "November 2026" })).toBeVisible();
  const rows = page.getByRole("region", { name: "Days" }).getByRole("link");
  await expect(rows.first()).toHaveAttribute("href", "/day/2026-11-28");
  await expect(rows.first()).toContainText("No entry");
  await expect(rows.nth(1)).toContainText("J. and I went to the movie");
  await capture(page, "home");
});

it("shows an entry with its formatting", async ({ page }) => {
  await page.goto("/day/2026-11-26");
  await expect(page.getByRole("heading", { name: "Thu, Nov 26, 26" })).toBeVisible();
  await expect(page.getByLabel("Heading")).toHaveValue("Thanksgiving");
  await expect(page.getByRole("link", { name: "the recipe" })).toBeVisible();
  await capture(page, "entry");
});

it("writes an entry for an earlier day and keeps it after a reload", async ({ page }) => {
  await page.goto("/day/2026-10-02");
  await page.getByLabel("Heading").fill("Ferry ride");
  await page.getByRole("textbox", { name: "Text" }).click();
  await page.keyboard.type("A. long day on the water. ");
  await page.getByRole("button", { name: "Bold" }).click();
  await page.keyboard.type("Windy");
  await expect(page.getByTestId("save-status")).toHaveText("Saved");

  await page.reload();
  await expect(page.getByLabel("Heading")).toHaveValue("Ferry ride");
  const body = page.getByRole("textbox", { name: "Text" });
  await expect(body).toContainText("A. long day on the water.");
  await expect(body.locator("strong")).toHaveText("Windy");

  await page.goto("/?month=2026-10");
  await expect(page.getByText("Ferry ride")).toBeVisible();
});

it("the year grid fills days that have entries", async ({ page }) => {
  await page.goto("/calendar");
  await expect(page.getByRole("heading", { name: "Calendar" })).toBeVisible();
  const november = page.getByRole("region", { name: "November 2026" });
  await expect(november.getByRole("link", { name: "2026-11-26, has entry" })).toBeVisible();
  await expect(november.getByRole("link", { name: "2026-11-25", exact: true })).toBeVisible();
  await capture(page, "year");
});

it("on this day shows the same date in earlier years", async ({ page }) => {
  await page.goto("/on-this-day");
  await expect(page.getByRole("region", { name: "November 2025" })).toContainText("Leftover pie");
  await expect(page.getByRole("region", { name: "November 2024" })).toContainText("Gerald");
  await capture(page, "on-this-day");
});

it("search finds entries containing every word, ignoring case", async ({ page }) => {
  await page.goto("/search");
  await page.getByLabel("Search entries").fill("GRAVY triumph");
  await expect(page.getByRole("link", { name: THANKSGIVING_RESULT })).toBeVisible();
  await page.getByLabel("Search entries").fill("walk");
  await expect(page.getByRole("link", { name: LATE_NOVEMBER_RESULT })).toHaveCount(2);
  await capture(page, "search");
});

it("settings switches the theme and remembers it", async ({ page }) => {
  await page.goto("/settings");
  await expect(page.getByRole("radio", { name: "Forest" })).toBeChecked();
  await page.getByText("Paper").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "paper");

  await page.reload();
  await expect(page.getByRole("radio", { name: "Paper" })).toBeChecked();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "paper");
  await capture(page, "settings");
});

it.describe("on a wide screen", () => {
  it.use({ viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false });

  it("the day list scrolls on its own, beside the entry", async ({ page }) => {
    await page.goto("/day/2026-11-26");
    const days = page.getByRole("region", { name: "Days" });
    await days.hover();
    await page.mouse.wheel(0, 1500);
    await expect.poll(() => days.evaluate((list) => list.scrollTop)).toBeGreaterThan(0);
    await expect(page.getByRole("heading", { name: "November 2026" })).toBeInViewport();
    await expect(page.getByRole("heading", { name: "Thu, Nov 26, 26" })).toBeInViewport();
    expect(await page.evaluate(() => globalThis.scrollY)).toBe(0);
    await capture(page, "wide-day");
  });
});

for (const [label, heading] of [
  ["Calendar", "Calendar"],
  ["On this day", "On this day"],
  ["Search", "Search"],
  ["Settings", "Settings"],
] as const) {
  it(`the menu opens ${label}`, async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: label }).click();
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  });
}

it("the menu closes with Escape and returns focus to its button", async ({ page }) => {
  await page.goto("/");
  const openMenu = page.getByRole("button", { name: "Open menu" });
  await openMenu.click();
  await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
  await capture(page, "menu");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("navigation", { name: "Main" })).toBeHidden();
  await expect(openMenu).toBeFocused();
});
