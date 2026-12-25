import { devices, expect, test, type Page } from "@playwright/test";

import { ORIGIN, stubApi, type StubHandler } from "./helpers/api";
import { createMayaBackend, LIVE_SESSION_ID } from "./helpers/maya-backend";
import { signIn } from "./helpers/session";

// The practice panel folds into a slim rail on desktop so the interview chat
// gets the room, against a stubbed API (fictional data only).

const STORAGE_KEY = "hone:practice-panel-collapsed";
const LIVE_PATH = `/practice?sessionId=${LIVE_SESSION_ID}`;

// The iPhone profile on the CI browser (Chromium).
const { defaultBrowserType: _browser, ...iPhone } = devices["iPhone 13"];

type Options = { stored?: "1" | "0"; noSessions?: boolean };

function backend({ noSessions }: Options): StubHandler {
  const maya = createMayaBackend();
  return (request) => {
    if (
      noSessions &&
      request.method === "GET" &&
      request.path === "/api/interview/sessions"
    ) {
      return { json: { sessions: [], page: 1, limit: 50, hasMore: false } };
    }
    return maya(request);
  };
}

async function open(page: Page, path: string, options: Options = {}) {
  await signIn(page);
  await page.addInitScript(
    ({ key, stored }) => {
      // Keep the install banner out of the way.
      localStorage.setItem("hone-pwa-install-dismissed-at", String(Date.now()));
      // Only on the first load, so a reload shows what the page saved.
      if (stored && !sessionStorage.getItem("e2e-seeded")) {
        sessionStorage.setItem("e2e-seeded", "1");
        localStorage.setItem(key, stored);
      }
    },
    { key: STORAGE_KEY, stored: options.stored },
  );
  await page
    .context()
    .addCookies([{ name: "hone-site-locale", value: "en", url: ORIGIN }]);
  await stubApi(page, backend(options));
  await page.goto(path);
}

const panel = (page: Page) => page.locator("#practice-panel");
const rail = (page: Page) => page.locator("[data-practice-rail]");
const composer = (page: Page) => page.locator("[data-chat-composer]").first();
const width = async (page: Page, selector: string) =>
  Math.round(
    await page
      .locator(selector)
      .first()
      .evaluate((el) => el.getBoundingClientRect().width),
  );
const stored = (page: Page) =>
  page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);

test.describe("collapsible practice panel", () => {
  // Route stubs do not see requests a service worker makes.
  test.use({ serviceWorkers: "block", viewport: { width: 1440, height: 900 } });

  test("collapses into a rail, widens the chat and remembers it", async ({
    page,
  }) => {
    await open(page, LIVE_PATH);
    await expect(composer(page)).toBeVisible();
    await expect.poll(() => width(page, "#practice-panel")).toBe(320);
    const chatBefore = await width(page, "[data-chat-composer]");

    const collapse = page.getByRole("button", { name: "Collapse panel" });
    await expect(collapse).toHaveAttribute("aria-expanded", "true");
    await collapse.click();

    await expect(rail(page)).toBeVisible();
    await expect.poll(() => width(page, "#practice-panel")).toBe(56);
    await expect
      .poll(() => width(page, "[data-chat-composer]"))
      .toBeGreaterThan(chatBefore + 100);
    // The setup is out of the way, focus stays on the toggle.
    await expect(
      panel(page).getByRole("textbox", { name: "Target job (optional)" }),
    ).toBeHidden();
    await expect(
      page.getByRole("button", { name: "Expand panel" }),
    ).toBeFocused();
    expect(await stored(page)).toBe("1");

    await page.reload();
    await expect(rail(page)).toBeVisible();
    await expect.poll(() => width(page, "#practice-panel")).toBe(56);
    await expect(
      page.getByRole("button", { name: "Collapse panel" }),
    ).toBeHidden();

    await page.getByRole("button", { name: "Expand panel" }).click();
    await expect(rail(page)).toHaveCount(0);
    await expect.poll(() => width(page, "#practice-panel")).toBe(320);
    await expect(
      page.getByRole("button", { name: "Collapse panel" }),
    ).toBeFocused();
    expect(await stored(page)).toBe("0");
  });

  test("the rail's shortcuts open the panel where they point", async ({
    page,
  }) => {
    await open(page, LIVE_PATH, { stored: "1" });
    await expect(rail(page)).toBeVisible();

    // A label for the icon-only buttons.
    const newPractice = rail(page).getByRole("button", {
      name: "Start New Practice",
    });
    await newPractice.hover();
    await expect(
      page.locator("[data-slot=tooltip]", { hasText: "Start New Practice" }),
    ).toBeVisible();

    // "Start New Practice" shows the setup with its start button focused.
    await newPractice.click();
    await expect(rail(page)).toHaveCount(0);
    const start = panel(page).getByRole("button", {
      name: "Start New Practice",
    });
    await expect(start).toBeFocused();
    await expect(start).toBeInViewport();
    expect(await stored(page)).toBe("0");

    await page.getByRole("button", { name: "Collapse panel" }).click();
    await rail(page)
      .getByRole("button", { name: "Previous Conversations" })
      .click();
    const history = panel(page).getByText("Previous Conversations");
    await expect(history).toBeInViewport();
    await expect(history.locator("..")).toBeFocused();
  });

  test("stays open without a conversation, since the setup is needed", async ({
    page,
  }) => {
    await open(page, "/practice", { stored: "1", noSessions: true });
    await expect(
      page.getByRole("heading", { name: "AI mock interview" }),
    ).toBeVisible();
    await expect(
      panel(page).getByRole("button", { name: "Start New Practice" }),
    ).toBeVisible();
    await expect(rail(page)).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Collapse panel" }),
    ).toHaveCount(0);
    expect(await width(page, "#practice-panel")).toBe(320);
  });
});

test.describe("practice panel on a phone", () => {
  test.use({ ...iPhone, serviceWorkers: "block" });

  test("keeps the stacked layout, with no rail or collapse button", async ({
    page,
  }) => {
    await open(page, LIVE_PATH, { stored: "1" });
    await expect(composer(page)).toBeVisible();
    await expect(rail(page)).toBeHidden();
    await expect(
      page.getByRole("button", { name: "Collapse panel" }),
    ).toBeHidden();
    // Full width summary row above the chat, which opens the setup.
    const viewport = page.viewportSize()!;
    expect(await width(page, "#practice-panel")).toBe(viewport.width);
    await page
      .getByRole("button", { name: /^Show practice settings/ })
      .click();
    await expect(
      panel(page).getByRole("button", { name: "Start New Practice" }),
    ).toBeVisible();
  });
});
