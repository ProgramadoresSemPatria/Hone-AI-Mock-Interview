import { devices, expect, test, type Page } from "@playwright/test";

import { ORIGIN, stubApi, type StubHandler } from "./helpers/api";
import { createMayaBackend, RESUME_ID } from "./helpers/maya-backend";
import { signIn } from "./helpers/session";

// The optional target job on the practice setup, against a stubbed API
// (fictional data only): open from the start, counted, clearable, capped at
// the API's limit and sent with the new session.

const NEW_SESSION_ID = "9b2c4d6e-1f3a-4b5c-8d7e-0f1a2b3c4d5e";
const MAX = 5_000;
const JOB = `Mid-level Backend Developer at Lumen Payments (fictional company)

Requirements
- 3+ years with Node.js in production
- Strong SQL and indexing skills
- Message queues (RabbitMQ or SQS)`;

// The iPhone profile on the CI browser (Chromium).
const { defaultBrowserType: _browser, ...iPhone } = devices["iPhone 13"];

type Created = { body: Record<string, unknown> | null };

/**
 * Maya's backend for a fresh start (no interview open, so starting one asks
 * nothing) that records the body of the session it creates.
 */
function backend(created: Created): StubHandler {
  const maya = createMayaBackend();
  return (request) => {
    const { method, path } = request;
    if (method === "GET" && path === "/api/interview/sessions") {
      return { json: { sessions: [], page: 1, limit: 50, hasMore: false } };
    }
    if (method === "POST" && path === "/api/interview/sessions") {
      created.body = request.request.postDataJSON();
      return { status: 201, json: { id: NEW_SESSION_ID } };
    }
    return maya(request);
  };
}

async function open(page: Page, path = "/practice") {
  await signIn(page);
  await page.addInitScript(() => {
    // Keep the install banner out of the way.
    localStorage.setItem("hone-pwa-install-dismissed-at", String(Date.now()));
  });
  await page
    .context()
    .addCookies([{ name: "hone-site-locale", value: "en", url: ORIGIN }]);
  const created: Created = { body: null };
  await stubApi(page, backend(created));
  await page.goto(path);
  return created;
}

test.describe("job description field", () => {
  // Route stubs do not see requests a service worker makes.
  test.use({ serviceWorkers: "block" });

  test("is open on load, counts, clears and caps the text", async ({
    page,
  }) => {
    await open(page);
    const field = page.getByRole("textbox", { name: "Target job (optional)" });
    // Visible without any click.
    await expect(field).toBeVisible();
    await expect(field).toHaveAccessibleDescription(
      /questions will follow its requirements/,
    );
    const counter = page.locator("[data-job-description-field] [aria-hidden]", {
      hasText: "/5,000",
    });
    await expect(counter).toHaveText("0/5,000");
    await expect(page.getByRole("button", { name: /^Clear/ })).toHaveCount(0);

    await field.fill(JOB);
    await expect(counter).toHaveText(`${JOB.length}/5,000`);
    await expect(
      page.getByText("Questions will follow this job."),
    ).toBeVisible();
    await expect(counter).not.toHaveAttribute("data-near-limit");

    await page
      .getByRole("button", { name: "Clear the job description" })
      .click();
    await expect(field).toHaveValue("");
    await expect(field).toBeFocused();
    await expect(counter).toHaveText("0/5,000");
    await expect(
      page.getByText("Questions will follow this job."),
    ).toHaveCount(0);

    // Longer than the API accepts: the field keeps the first 5,000.
    await field.fill("a".repeat(MAX + 250));
    await expect(field).toHaveValue("a".repeat(MAX));
    await expect(counter).toHaveText("5,000/5,000");
    await expect(counter).toHaveAttribute("data-near-limit", "");
    await expect(page.getByText("Character limit reached.")).toBeAttached();
  });

  test("sends the job description with the new session", async ({ page }) => {
    const created = await open(page);
    await page
      .getByRole("textbox", { name: "Target job (optional)" })
      .fill(`  ${JOB}\n\n`);
    await page.getByRole("button", { name: "Start New Practice" }).click();

    await expect.poll(() => created.body).not.toBeNull();
    expect(created.body).toMatchObject({
      resumeId: RESUME_ID,
      jobDescription: JOB,
    });
  });

  test("leaves the job description out when it is empty", async ({ page }) => {
    const created = await open(page);
    await expect(
      page.getByRole("textbox", { name: "Target job (optional)" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Start New Practice" }).click();

    await expect.poll(() => created.body).not.toBeNull();
    expect(created.body).not.toHaveProperty("jobDescription");
  });

  test("the new session page sends it too", async ({ page }) => {
    const created = await open(page, `/practice/new?resumeId=${RESUME_ID}`);
    const field = page.getByRole("textbox", { name: "Target job (optional)" });
    await expect(field).toBeVisible();
    await field.fill(JOB);
    await page.getByRole("button", { name: "Start interview" }).click();

    await expect.poll(() => created.body).not.toBeNull();
    expect(created.body).toMatchObject({ jobDescription: JOB });
  });
});

test.describe("job description field on a phone", () => {
  test.use({ ...iPhone, serviceWorkers: "block" });

  test("the tab bar steps aside while typing and comes back after", async ({
    page,
  }) => {
    await open(page);
    const field = page.getByRole("textbox", { name: "Target job (optional)" });
    await expect(field).toBeVisible();
    const tabBar = page.locator(".app-tab-bar");
    await expect(tabBar).toBeVisible();

    await field.focus();
    await field.fill(JOB);
    await expect(tabBar).toBeHidden();

    await field.blur();
    await expect(tabBar).toBeVisible();
    const viewport = page.viewportSize()!;
    await expect
      .poll(async () =>
        Math.round(
          await tabBar.evaluate((bar) => bar.getBoundingClientRect().bottom),
        ),
      )
      .toBe(viewport.height);
  });
});
