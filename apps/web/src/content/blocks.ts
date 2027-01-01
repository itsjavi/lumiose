// Both the copy instructions and related examples come from the files that run on the site.
const source = import.meta.glob<string>("../ui-blocks/*.{tsx,css,js}", {
  query: "?raw",
  import: "default",
  eager: true,
});

const catalogue = [
  [
    "workspace",
    "Release workspace",
    "Find a release and edit its details with either sidebar open.",
  ],
  ["analytics", "Streaming analytics", "Compare listening activity over time."],
  ["team", "Team members", "Invite a collaborator or update a teammate’s role."],
  ["preferences", "Account settings", "Edit a profile and choose how to receive updates."],
  ["library", "Media library", "Manage artwork and check storage usage."],
  ["writing", "Studio notes", "Write and preview a release note."],
  ["checkout", "Checkout", "Review an order and choose delivery options."],
  ["signin", "Sign in", "Try signing in with demo credentials."],
] as const;

export const blocks = catalogue.map(([slug, title, description]) => {
  const name = slug[0]!.toUpperCase() + slug.slice(1);
  const files = ["tsx", "css", "js"].flatMap((ext) => {
    const filename = slug + "." + ext;
    const code = source["../ui-blocks/" + filename];
    return code
      ? [{ filename, code: code.replaceAll("../../../../packages/ui/themed/", "./ui/") }]
      : [];
  });
  const tsx = files[0]?.code ?? "";
  const components = Array.from(
    tsx.matchAll(/from ["']\.\/ui\/([\w-]+)\.tsx["']/g),
    (match) => match[1]!,
  );
  // Typography also sets component fonts, including implicit headings like Steps.Title.
  components.push("typography");
  const headless = Array.from(
    tsx.matchAll(/from ["']@lumiose\/ui\/([\w-]+)["']/g),
    (match) => match[1]!,
  );
  return {
    slug,
    title,
    description,
    name,
    files,
    components,
    primitives: [...components, ...headless],
  };
});
export type Block = (typeof blocks)[number];
