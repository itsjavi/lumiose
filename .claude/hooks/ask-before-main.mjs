// PreToolUse hook: asks the user before a `git push` that reaches `main` (it deploys the website)
// or a tag (it starts a release). Pushes of other branches pass, so unattended agents can open
// pull requests. It reads the command's text, so it catches mistakes; it is no security boundary.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const PUSH = /\bgit((?:\s+-[cC]\s+(?:"[^"]*"|'[^']*'|\S+))*)\s+push\b([^\n;&|)]*)/g;
const EVERY_REF = new Set(["--all", "--branches", "--mirror", "--tags", "--follow-tags"]);
const WITH_VALUE = new Set(["-o", "--push-option", "--repo", "--receive-pack", "--exec"]);

const unquote = (word) => word.replace(/["']/g, "");

function git(cwd, ...args) {
  try {
    return execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "";
  }
}

/** Why the command needs the user's yes, or undefined. */
function reasonToAsk(command, cwd) {
  // `$(git branch --show-current)` is the current branch.
  const text = command.replace(
    /"?\$\(git (?:branch --show-current|rev-parse --abbrev-ref HEAD)\)"?/g,
    "HEAD",
  );
  for (const push of text.matchAll(PUSH)) {
    const words = push[2].trim().split(/\s+/).filter(Boolean).map(unquote);
    if (words.includes("--dry-run") || words.includes("-n")) continue;
    if (words.some((word) => EVERY_REF.has(word))) return "This push can include main or tags.";

    const directory = /-C\s+("[^"]*"|'[^']*'|\S+)/.exec(push[1]);
    const where = directory ? resolve(cwd, unquote(directory[1])) : cwd;
    // A branch created earlier in the same command is the one that will be pushed.
    const created = [
      ...text.slice(0, push.index).matchAll(/\bgit\s+(?:checkout\s+-[bB]|switch\s+-[cC])\s+(\S+)/g),
    ].at(-1);
    const current = created ? unquote(created[1]) : git(where, "branch", "--show-current");

    const positional = words.filter(
      (word, i) => !word.startsWith("-") && !WITH_VALUE.has(words[i - 1]),
    );
    const refs = positional.slice(1);
    for (const ref of refs.length > 0 ? refs : ["HEAD"]) {
      let target = ref.replace(/^\+/, "").split(":").at(-1);
      if (target === "HEAD" || target === "@") target = current;
      target = target.replace(/^refs\/heads\//, "");
      if (target === "main") return "This pushes main, which deploys the website.";
      if (target === "" || target.includes("$"))
        return "The hook can't tell which branch this pushes.";
      if (
        target === "tag" ||
        target.startsWith("refs/tags/") ||
        /^v\d|@\d/.test(target) ||
        git(where, "tag", "--list", target)
      )
        return "This pushes a tag, which can start a release.";
    }
  }
  return undefined;
}

let reason;
try {
  const input = JSON.parse(readFileSync(0, "utf8"));
  reason = reasonToAsk(input.tool_input.command, input.cwd ?? process.cwd());
} catch {
  reason = "The push hook could not read this command.";
}
if (reason) {
  const hookSpecificOutput = {
    hookEventName: "PreToolUse",
    permissionDecision: "ask",
    permissionDecisionReason: reason,
  };
  console.log(JSON.stringify({ hookSpecificOutput }));
}
