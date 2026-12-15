import { expect, test, type Page } from "@playwright/test";

// The sign-in hero rotates its slides (LOGIN_HERO) in a loop on a 4 s
// timer, fetching each photo shortly before its turn. The fake clock drives
// the timer; the photos themselves load for real. No API calls are needed.

const SLIDES = ["practice", "mug", "man", "desk", "plants"] as const;

const hero = (page: Page) => page.locator("[data-login-hero]");
const slide = (page: Page, id: string) => page.locator(`[data-slide="${id}"]`);

/** The rotating photos requested so far (hero-2.webp, hero-3-sm.webp…). */
function trackSlidePhotos(page: Page) {
  const requests: string[] = [];
  page.on("request", (request) => {
    const match = /\/login\/(hero-\d+)(?:-sm)?\.webp/.exec(request.url());
    if (match) requests.push(match[1]);
  });
  return requests;
}

/** Runs one 4 s turn: the next photo mounts at 1.5 s, then fades in. */
async function nextTurn(page: Page, id: string) {
  await page.clock.runFor(2_000);
  const next = slide(page, id);
  await expect(next).toHaveCount(1);
  await expect
    .poll(() =>
      next.locator("img").evaluate((img: HTMLImageElement) => img.complete),
    )
    .toBe(true);
  await page.clock.runFor(2_000);
  await expect(hero(page)).toHaveAttribute("data-active-slide", id);
  await expect(next).toHaveAttribute("data-active", "true");
}

test("the hero crossfades through every slide and loops", async ({ page }) => {
  await page.clock.install();
  const requests = trackSlidePhotos(page);
  await page.goto("/login");

  await expect(hero(page)).toHaveAttribute("data-active-slide", "practice");
  await expect(page.locator("[data-slide]")).toHaveCount(1);
  expect(requests).toEqual([]);

  // The second slide is fetched before its turn, the third is not yet.
  await nextTurn(page, "mug");
  await expect(slide(page, "mug")).toHaveCSS("opacity", "1");
  await expect(slide(page, "practice")).toHaveAttribute("data-active", "false");
  expect(requests).toContain("hero-2");
  expect(requests).not.toContain("hero-3");
  await expect(page.locator("[data-slide]")).toHaveCount(2);

  for (const id of SLIDES.slice(2)) await nextTurn(page, id);

  // Back to the start; every slide stays mounted, so nothing downloads again.
  const fetched = requests.length;
  await page.clock.runFor(4_000);
  await expect(hero(page)).toHaveAttribute("data-active-slide", "practice");
  await expect(page.locator("[data-slide]")).toHaveCount(SLIDES.length);
  await expect(slide(page, "plants")).toHaveCSS("opacity", "0");
  await page.clock.runFor(4_000);
  await expect(hero(page)).toHaveAttribute("data-active-slide", "mug");
  expect(requests).toHaveLength(fetched);

  // The rest of the page is untouched.
  await expect(
    page.getByRole("button", { name: /sign in with borderless/i }),
  ).toBeVisible();
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the hero keeps the first photo only", async ({ page }) => {
    await page.clock.install();
    const requests = trackSlidePhotos(page);
    await page.goto("/login");

    await expect(hero(page)).toHaveAttribute("data-active-slide", "practice");
    await page.clock.runFor(20_000);

    await expect(hero(page)).toHaveAttribute("data-active-slide", "practice");
    await expect(page.locator("[data-slide]")).toHaveCount(1);
    expect(requests).toEqual([]);
  });
});
