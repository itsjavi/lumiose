// The same entry apps import, against server-rendered pages and their client scripts.
import { expect, test } from "@playwright/test";
import {
  chooseMenuItem,
  chooseOption,
  closePopup,
  expectAccessible,
  fieldError,
  formData,
  openMenu,
  openPopup,
  waitForUpgrade,
  WCAG_AA_TAGS,
} from "@lumiose/ui/testing";

for (const keyboard of [false, true]) {
  const options = { keyboard };
  test.describe(keyboard ? "keyboard" : "pointer", () => {
    test("Menu checks, submenus and links", async ({ page }) => {
      await page.goto("/menu");
      const trigger = page.getByRole("button", { name: "Actions" });
      await waitForUpgrade(trigger);
      const menu = await openMenu(trigger, options);
      await expect(menu).toHaveAccessibleName("Actions");
      await chooseMenuItem(trigger, "Pinned", options);
      await expect(menu.getByRole("menuitemcheckbox", { name: "Pinned" })).toHaveAttribute(
        "aria-checked",
        "false",
      );
      await chooseMenuItem(trigger, /^Name$/, options);
      await chooseMenuItem(trigger, "Share", "More", /QR code/, options);
      await expect(menu).toBeHidden();
      await chooseMenuItem(trigger, "Help", options);
      await expect(page).toHaveURL(/#help$/);
    });

    test("Menubar and Context Menu", async ({ page }) => {
      await page.goto("/menubar");
      const file = page
        .getByRole("menubar", { name: "Editor" })
        .getByRole("menuitem", { name: "File", exact: true });
      const menu = await openMenu(file, options);
      await closePopup(menu, options);
      await expect(file).toBeFocused();
      await page.goto("/context-menu");
      const context = await openMenu(page.getByTestId("area"), options);
      await expect(context).toHaveAccessibleName("File actions");
      await closePopup(context, options);
    });

    test("Dialog, Alert Dialog, Drawer and Popover", async ({ page }) => {
      for (const [route, name] of [
        ["/dialog", "Edit profile"],
        ["/dialog", "Delete project…"],
        ["/drawer", "Filters"],
        ["/popover", "Notifications"],
        ["/popover/hover-modal", "Rename"],
      ] as const) {
        await page.goto(route);
        const trigger = page.getByRole("button", { name, exact: true });
        const popup = await openPopup(trigger, options);
        await closePopup(popup, { keyboard, by: route === "/drawer" ? "escape" : "close" });
        await expect(trigger).toBeFocused();
      }
    });

    test("Select matches a label and a pattern", async ({ page }) => {
      await page.goto("/select");
      const fruit = page.getByLabel("Fruit", { exact: true });
      await chooseOption(fruit, "Lemon", options);
      await chooseOption(fruit, /^Ban/, options);
      await chooseOption(page.getByLabel("Size", { exact: true }), "Medium", options);
      expect(await formData(page.locator("form").first())).toMatchObject({
        fruit: ["banana"],
        size: ["m"],
      });
    });

    test("Combobox submits a single value and repeated names", async ({ page }) => {
      await page.goto("/combobox");
      await chooseOption(page.getByRole("combobox", { name: "City" }), "Porto", options);
      await chooseOption(page.getByRole("combobox", { name: "Tags" }), "docs", options);
      expect(await formData(page.locator("form").first())).toMatchObject({
        city: ["opo"],
        tags: ["ui", "docs"],
      });
    });

    test("Autocomplete commits text and Command runs actions and links", async ({ page }) => {
      await page.goto("/autocomplete");
      const tag = page.getByRole("combobox", { name: "Tag", exact: true });
      await chooseOption(tag, /performance/, { keyboard, query: "an" });
      await expect(tag).toHaveValue("performance");
      await page.goto("/command");
      const popup = await openPopup(page.getByRole("button", { name: "Actions…" }), options);
      await chooseOption(popup.getByRole("combobox"), "Share", options);
      await expect(popup).toBeHidden();
      await chooseOption(
        page.getByRole("combobox", { name: "Filter commands" }),
        "Combobox fixture",
        { keyboard, query: "fixture" },
      );
      await expect(page).toHaveURL(/\/combobox$/);
    });
  });
}

test("a native multiple select replaces its selection and formData keeps files by name", async ({
  page,
}) => {
  await page.setContent(`<form>
    <input type="hidden" name="token" value="abc">
    <select multiple name="color">
      <option selected>Red</option>
      <option selected>Green</option>
      <option>Blue</option>
    </select>
    <input type="file" name="file">
  </form>`);
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: "note.txt", mimeType: "text/plain", buffer: Buffer.from("ok") });
  const select = page.getByRole("listbox");
  await chooseOption(select, "Blue");
  expect(await formData(page.locator("form"))).toEqual({
    token: ["abc"],
    color: ["Blue"],
    file: ["note.txt"],
  });
  await chooseOption(select, "Green", { keyboard: true });
  expect(await formData(page.locator("form"))).toMatchObject({ color: ["Green"] });
});

test("a press outside dismisses the popup", async ({ page }) => {
  await page.goto("/popover");
  const trigger = page.getByRole("button", { name: "Notifications" });
  await openPopup(trigger);
  await closePopup(await openPopup(trigger), { by: "outside" });
});

test("Field.Error leaves out descriptions and hidden messages", async ({ page }) => {
  await page.goto("/form");
  const email = page.getByRole("textbox", { name: "Email" });
  await page.getByRole("button", { name: "Sign up" }).click();
  await expect.poll(() => fieldError(email)).toBe("Enter your email.");
  await email.fill("ada@example.com");
  await email.press("Tab");
  await expect.poll(() => fieldError(email)).toBeNull();
});

test("axe checks the page or a subtree and restores the scheme even on failure", async ({
  page,
}) => {
  await page.goto("/menu");
  expect(WCAG_AA_TAGS).toContain("wcag22aa");
  await page.emulateMedia({ colorScheme: "dark" });
  await expectAccessible(page);
  await page.evaluate(() => document.body.insertAdjacentHTML("beforeend", '<input id="unnamed">'));
  await expectAccessible(page.getByRole("button", { name: "Actions" }));
  await expectAccessible(page, { exclude: ["#unnamed"] });
  await expectAccessible(page, { disableRules: ["label"] });
  await expect(expectAccessible(page, { colorSchemes: ["light"] })).rejects.toThrow(
    /light: label: #unnamed: .*https:/,
  );
  expect(await page.evaluate(() => matchMedia("(prefers-color-scheme: dark)").matches)).toBe(true);
  const attachment = test.info().attachments.find((file) => file.name === "axe-results.json");
  expect(JSON.parse(attachment!.body!.toString()).violations).toContainEqual(
    expect.objectContaining({ id: "label" }),
  );
});

test("wrong controls and ambiguous queries explain what to pass", async ({ page }) => {
  await page.goto("/combobox");
  const heading = page.getByRole("heading", { name: "Combobox", exact: true });
  await expect(openMenu(heading)).rejects.toThrow(/openMenu.*popovertarget/);
  await expect(openPopup(heading)).rejects.toThrow(/openPopup.*trigger/);
  await expect(closePopup(heading)).rejects.toThrow(/closePopup.*dialog/);
  await expect(chooseMenuItem(heading, "Help")).rejects.toThrow(/openMenu.*popovertarget/);
  await expect(chooseOption(heading, "City")).rejects.toThrow(/chooseOption.*select/);
  await expect(chooseOption(page.getByRole("combobox", { name: "City" }), /Porto/)).rejects.toThrow(
    /needs a query/,
  );
  await expect(formData(heading)).rejects.toThrow(/formData.*form/);
  await expect(fieldError(heading)).rejects.toThrow(/fieldError.*control/);
});

test("an undefined ancestor reports a missing upgrade", async ({ page }) => {
  await page.setContent("<lu-missing><button>Open</button></lu-missing>");
  await expect(waitForUpgrade(page.getByRole("button"))).rejects.toThrow(
    /script has not upgraded it/,
  );
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("native controls work, scripted actions explain the requirement", async ({ page }) => {
    await page.goto("/menu");
    const trigger = page.getByRole("button", { name: "Actions" });
    await waitForUpgrade(trigger);
    await closePopup(await openMenu(trigger), { by: "outside" });
    await closePopup(await openMenu(trigger, { keyboard: true }));
    await expect(trigger).toBeFocused();
    await chooseMenuItem(trigger, "Help", { keyboard: true });
    await expect(page).toHaveURL(/#help$/);
    await page.goto("/dialog");
    await closePopup(
      await openPopup(page.getByRole("button", { name: "Edit profile" }), { keyboard: true }),
    );
    await page.goto("/select");
    const fruit = page.getByLabel("Fruit", { exact: true });
    await chooseOption(fruit, "Lemon");
    await expect(fruit).toHaveValue("lemon");
    await expect(formData(page.locator("form").first())).rejects.toThrow(/needs JavaScript/);
    await expect(expectAccessible(page)).rejects.toThrow(/needs JavaScript/);
    await page.goto("/combobox");
    await expect(
      chooseOption(page.getByRole("combobox", { name: "City" }), "Porto"),
    ).rejects.toThrow(/needs JavaScript/);
    await page.goto("/command");
    await expect(
      chooseOption(page.getByRole("combobox", { name: "Filter commands" }), "Dialog fixture"),
    ).rejects.toThrow(/needs JavaScript/);
  });

  test("Field.Error reads the server's validation error", async ({ page }) => {
    await page.goto("/form");
    const username = page.getByRole("textbox", { name: "Username" });
    expect(await fieldError(username)).toBeNull();
    await username.fill("taken");
    await page.getByRole("textbox", { name: "Email" }).fill("ada@example.com");
    await page.getByRole("radio", { name: "Small" }).check();
    await page.getByRole("checkbox", { name: "I accept the terms" }).check();
    await page.getByRole("button", { name: "Sign up" }).click();
    await expect.poll(() => fieldError(username)).toBe("That username is taken.");
  });
});
