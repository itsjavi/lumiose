import { expect, test, type Locator, type Page } from "@playwright/test";

const button = (root: Locator, name: string) => root.getByRole("button", { name, exact: true });

async function gallery(page: Page, block: string) {
  await page.goto("/ui/blocks/?block=" + block);
  const root = page.locator(`[data-${block}]:visible`);
  await expect(root).toBeVisible();
  return root;
}

test("team members can be found, invited from the demo directory, promoted and removed", async ({
  page,
}) => {
  const team = await gallery(page, "team");
  const search = team.getByRole("searchbox", { name: "Search members" });
  await button(team, "2").click();
  await expect(
    team.getByText("Nia Wells", { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await search.fill("nobody");
  await expect(team.getByText("No matching members")).toBeVisible();
  await button(team, "Clear search").click();
  await expect(search).toBeFocused();
  await search.press("Tab");
  await expect(team.getByRole("link", { name: "Role guide" })).toBeFocused();
  await expect(team.locator("[data-preview-card-popup]")).toBeVisible();
  await page.keyboard.press("Escape");

  const invite = button(team, "Invite member");
  await invite.press("Enter");
  const dialog = team.getByRole("dialog");
  const contact = dialog.getByRole("combobox", { name: "Contact" });
  await contact.fill("Ava");
  await dialog.getByRole("option", { name: "Ava Stone" }).click();
  await dialog.getByRole("combobox", { name: "Role" }).selectOption("Editor");
  await dialog.getByRole("checkbox", { name: "Include unreleased tracks" }).check();
  await button(dialog, "Invite").click();
  await expect(invite).toBeFocused();
  await expect(team.locator("lu-toast-viewport")).toContainText("Ava Stone joined");
  await button(team, "Dismiss update").click();
  await search.fill("ava");
  const role = team.getByRole("combobox", { name: "Role for Ava Stone" });
  await expect(role).toHaveValue("Editor");
  await expect(team.getByText("Photographer", { exact: false })).toContainText("Demos");
  await role.selectOption("Admin");
  await search.fill("");
  await search.fill("AVA");
  await expect(role).toHaveValue("Admin");
  const remove = button(team, "Remove Ava Stone");
  await remove.click();
  const confirm = team.getByRole("alertdialog", { name: "Remove Ava Stone?" });
  await expect(confirm.getByText("Access ends immediately")).toBeVisible();
  await button(confirm, "Cancel").click();
  await expect(remove).toBeFocused();
  await remove.press("Enter");
  await button(confirm, "Remove member").click();
  await expect(search).toBeFocused();
  await expect(team.getByText("No matching members")).toBeVisible();
  await expect(team.locator("[data-count]")).toHaveText("6 members");
});

test("profile validation, delivery controls and discarding back to the last save", async ({
  page,
}) => {
  const account = await gallery(page, "preferences");
  await button(account, "Edit display name").click();
  const name = account.getByLabel("Display name", { exact: true });
  await name.fill("Mara Ford");
  await name.press("Enter");
  await expect(account.getByText("Mara Ford")).toBeVisible();
  const email = account.getByLabel("Email address");
  await email.fill("invalid");
  const save = button(account, "Save changes");
  await save.click();
  await expect(email).toBeFocused();
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(account.getByText("Use an address like mara@example.com.")).toBeVisible();
  await email.fill("ford@example.com");
  await account.getByLabel("Team bio").fill("I approve vinyl masters.");
  const updates = account.getByRole("switch", { name: "Email updates" });
  const weekly = account.getByRole("radio", { name: "Weekly roundup" });
  const sales = account.getByRole("checkbox", { name: "Sales reports" });
  await updates.click();
  await expect(weekly).toBeDisabled();
  await expect(sales).toBeDisabled();
  await updates.click();
  await weekly.check();
  await sales.check();
  await account.getByText("Update topics", { exact: true }).click();
  await expect(sales).toBeHidden();
  await save.click();
  await expect(account.getByText("Saved for this visit")).toBeVisible();
  await email.fill("");
  await updates.click();
  await button(account, "Discard").click();
  await expect(email).toHaveValue("ford@example.com");
  await expect(email).not.toHaveAttribute("aria-invalid", "true");
  await expect(updates).toBeChecked();
  await expect(weekly).toBeChecked();
  await account.getByText("Update topics", { exact: true }).click();
  await expect(sales).toBeChecked();
});

test("sign-in uses only the sample password and demo code at narrow widths", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 840 });
  const app = await gallery(page, "signin");
  await app.evaluate((node) => {
    node.style.inlineSize = "min(270px, 100%)";
  });
  const password = app.getByLabel("Demo password", { exact: true });
  await password.fill("incorrect");
  await button(app, "Continue").click();
  await expect(app.getByRole("alert")).toContainText("sample password");
  await password.fill("slow-orbit");
  await button(app, "Show password").click();
  await expect(password).toHaveAttribute("type", "text");
  await button(app, "Continue").click();
  const code = app.getByLabel("Verification code");
  await expect(code).toBeFocused();
  expect(await app.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
  await button(app, "Back to password").click();
  await expect(password).toHaveValue("");
  await expect(password).toHaveAttribute("type", "password");
  await password.fill("slow-orbit");
  await password.press("Enter");
  await code.fill("000000");
  await button(app, "Verify code").click();
  await expect(app.getByRole("alert")).toContainText("demo code");
  await code.fill("240619");
  await code.press("Enter");
  await expect(app.getByText("Signed in as Mara Chen")).toBeVisible();
  await button(app, "Sign out").click();
  await expect(password).toBeFocused();
  await expect(password).toHaveValue("");
  await expect(page).toHaveURL(/\/ui\/blocks\/\?block=signin$/);
});

async function compare(page: Page, block: string) {
  await page.setViewportSize({ width: 1440, height: 980 });
  await page.goto("/ui/theme-editor/?block=" + block);
  await page.locator("button#compare").click();
  const apps = page.locator(`[data-${block}]:visible`);
  await expect(apps).toHaveCount(2);
  return [apps.first(), apps.last()] as const;
}

test("Compare shares member edits and keeps confirmation dialogs local", async ({ page }) => {
  const [light, dark] = await compare(page, "team");
  await light.getByRole("searchbox").fill("Inez");
  await expect(dark.getByRole("searchbox")).toHaveValue("Inez");
  await dark.getByLabel("Role for Inez Costa").selectOption("Admin");
  await expect(light.getByLabel("Role for Inez Costa")).toHaveValue("Admin");
  const trigger = button(light, "Remove Inez Costa");
  await trigger.press("Enter");
  await expect(light.getByRole("alertdialog")).toBeVisible();
  await expect(dark.locator("dialog[open]")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("Compare shares account drafts and updates delivery in either direction", async ({ page }) => {
  const [light, dark] = await compare(page, "preferences");
  const bio = light.getByLabel("Team bio");
  await bio.fill("Vinyl production");
  await expect(bio).toBeFocused();
  await expect(dark.getByLabel("Team bio")).toHaveValue("Vinyl production");
  await dark.getByRole("switch").click();
  await expect(light.getByRole("radio").first()).toBeDisabled();
  await button(dark, "Discard").click();
  await expect(bio).not.toHaveValue("Vinyl production");
});

test("Compare can finish demo sign-in from either pane without sharing other passwords", async ({
  page,
}) => {
  const [light, dark] = await compare(page, "signin");
  const password = light.getByLabel("Demo password", { exact: true });
  await password.fill("unrelated");
  await expect(dark.getByLabel("Demo password", { exact: true })).toHaveValue("");
  await password.fill("slow-orbit");
  await button(dark, "Continue").click();
  await expect(dark.getByLabel("Verification code")).toBeFocused();
  await light.getByLabel("Verification code").fill("240619");
  await button(dark, "Verify code").click();
  await expect(light.getByText("Signed in as Mara Chen")).toBeVisible();
});
