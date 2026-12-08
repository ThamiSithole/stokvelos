import { expect, test, type Page } from "@playwright/test";

const stokvelId = "aaaaaaaa-0000-0000-0000-000000000001";
const stokvelPath = `/stokvels/${stokvelId}`;

const publicRoutes = ["/", "/log-in", "/sign-up", "/privacy"];

const appRoutes = [
  "/stokvels",
  "/stokvels/new",
  stokvelPath,
  `${stokvelPath}/ledger`,
  `${stokvelPath}/payouts`,
  `${stokvelPath}/audit`,
  `${stokvelPath}/members`,
  `${stokvelPath}/settings`,
  "/profile",
];

async function expectNoPageOverflow(page: Page, context: string) {
  const size = await page.evaluate(() => {
    const root = document.documentElement;
    return {
      scrollWidth: root.scrollWidth,
      clientWidth: root.clientWidth,
      bodyScrollWidth: document.body.scrollWidth,
      innerWidth: window.innerWidth,
      url: window.location.pathname,
    };
  });

  expect(
    size.scrollWidth,
    `${context}: page-level horizontal overflow; ${JSON.stringify(size)}`,
  ).toBeLessThanOrEqual(size.clientWidth + 1);
}

async function loginAsSeededOrganizer(page: Page) {
  await page.goto("/log-in", { waitUntil: "domcontentloaded" });
  await page.getByLabel("Email").fill("nomsa@stokvelos.app");
  await page
    .getByLabel("Password", { exact: true })
    .fill(process.env.SEED_TEST_PASSWORD ?? "TestPass1");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL((url) => url.pathname === "/stokvels", { waitUntil: "domcontentloaded" });
}

test.describe("320 / 768 / 1024 / 1440 responsive fit (T-NFR-3)", () => {
  for (const route of publicRoutes) {
    test(`public ${route} fits horizontally`, async ({ page }, testInfo) => {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expect(page.locator("body")).toBeVisible();
      await expectNoPageOverflow(page, `${testInfo.project.name} ${route}`);
    });
  }

  for (const route of appRoutes) {
    test(`authenticated ${route} fits horizontally`, async ({ page }, testInfo) => {
      await loginAsSeededOrganizer(page);
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expect(page.locator("body")).toBeVisible();
      await expectNoPageOverflow(page, `${testInfo.project.name} ${route}`);
    });
  }
});
