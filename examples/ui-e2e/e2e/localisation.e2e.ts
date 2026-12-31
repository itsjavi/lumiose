import { expect, test } from "@playwright/test";

const pages = [
  {
    lang: "es",
    loading: "Cargando",
    next: "Siguiente",
    nav: "Paginación",
    trail: "Ruta de navegación",
    increase: "Aumentar",
    decrease: "Disminuir",
    notifications: "Notificaciones (F6)",
    show: "Mostrar contraseña",
    hide: "Ocultar contraseña",
    remove: "Quitar",
  },
  {
    lang: "zz",
    loading: "Loading",
    next: "Next",
    nav: "Pagination",
    trail: "Breadcrumb",
    increase: "Increase",
    decrease: "Decrease",
    notifications: "Notifications (F6)",
    show: "Show password",
    hide: "Hide password",
    remove: "Remove",
  },
];

for (const javaScriptEnabled of [false, true]) {
  test.describe(javaScriptEnabled ? "hydrated" : "server HTML", () => {
    test.use({ javaScriptEnabled });

    for (const labels of pages) {
      test(`defaults and overrides on <html lang="${labels.lang}">`, async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => {
          if (message.type() === "error" || message.text().includes("LUM"))
            errors.push(message.text());
        });
        await page.goto(`/localisation/${labels.lang}`);
        await expect(page.locator("html")).toHaveAttribute("lang", labels.lang);
        const next = page.locator('[data-action="next"]');
        const island = page.locator("section").filter({ has: next }).last();
        if (javaScriptEnabled) await expect(island).toHaveAttribute("data-ready", "");
        else await expect(island).not.toHaveAttribute("data-ready");
        await expect(next).toBeEnabled();
        await expect(page.getByTestId("default")).toHaveText(labels.loading);
        await expect(page.getByTestId("override")).toHaveText("Chargement");
        await expect(page.getByTestId("unknown")).toHaveText("Loading");
        await expect(page.getByRole("navigation", { name: labels.trail })).toHaveCount(1);
        await expect(page.getByRole("navigation", { name: labels.nav })).toHaveCount(1);
        await expect(next).toHaveText(labels.next);
        await expect(page.locator("lu-toast-viewport")).toHaveAttribute(
          "aria-label",
          labels.notifications,
        );
        await expect(page.locator('[data-action="increment"]')).toHaveAttribute(
          "aria-label",
          labels.increase,
        );
        await expect(page.locator('[data-action="decrement"]')).toHaveAttribute(
          "aria-label",
          labels.decrease,
        );
        const toggle = page.locator("lu-password-field button");
        await expect(toggle).toHaveAttribute("aria-label", labels.show);
        if (javaScriptEnabled) {
          await expect(page.getByRole("button", { name: `${labels.remove} Madrid` })).toHaveCount(
            1,
          );
          await toggle.click();
          await expect(toggle).toHaveAttribute("aria-label", labels.hide);
          await next.click();
          await expect(next).toHaveText("Suivant");
          await next.click();
          await expect(next).toHaveText(labels.next);
        }
        expect(errors).toEqual([]);
      });
    }
  });
}
