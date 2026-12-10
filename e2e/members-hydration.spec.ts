import { expect, test, type Page } from "@playwright/test";

const stokvelId = "aaaaaaaa-0000-0000-0000-000000000001";
const membersPath = `/stokvels/${stokvelId}/members`;

function isReact418(message: string): boolean {
  return /react error #418|Minified React error #418|Hydration failed|args\[\]=HTML&args\[\]=/i.test(message);
}

async function fillLogInForm(page: Page) {
  await page.getByLabel("Email").fill("nomsa@stokvelos.app");
  await page
    .getByLabel("Password", { exact: true })
    .fill(process.env.SEED_TEST_PASSWORD ?? "TestPass1");
}

async function loginAsSeededOrganizer(page: Page) {
  await page.goto("/log-in", { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle");
  const logIn = page.getByRole("button", { name: "Log in", exact: true });
  await expect(async () => {
    await fillLogInForm(page);
    await expect(logIn).toBeEnabled({ timeout: 2000 });
  }).toPass({ timeout: 15_000 });
  await logIn.click();
  await page.waitForURL((url) => url.pathname === "/stokvels", {
    waitUntil: "domcontentloaded",
  });
}

test.describe("members hydration", () => {
  test("Log In has no hydration mismatch and is usable online after fields are entered", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await page.goto("/log-in", { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("networkidle");

    expect(await page.evaluate(() => navigator.onLine)).toBe(true);
    await expect(page.getByText("No connection.", { exact: true })).toHaveCount(0);

    const logIn = page.getByRole("button", { name: "Log in", exact: true });
    await expect(logIn).toBeDisabled(); // no credentials entered yet
    await expect(async () => {
      await fillLogInForm(page);
      await expect(logIn).toBeEnabled({ timeout: 2000 });
    }).toPass({ timeout: 15_000 });
    await expect(page.getByText("No connection.", { exact: true })).toHaveCount(0);
    expect(pageErrors.filter(isReact418)).toEqual([]);
  });

  test("Members has no React error #418 hydration mismatch", async ({ page }) => {
    test.setTimeout(120_000);
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await loginAsSeededOrganizer(page);
    await page.goto(membersPath, { waitUntil: "domcontentloaded", timeout: 120_000 });

    await expect(page.getByRole("heading", { name: "Members Roster & Governance" })).toBeVisible();
    await expect(page.getByText("No connection.", { exact: true })).toHaveCount(0);
    expect(pageErrors.filter(isReact418)).toEqual([]);
  });
});
