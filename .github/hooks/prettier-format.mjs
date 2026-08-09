// PostToolUse hook: run Prettier after the agent edits files.
// Reads the hook payload from stdin, only formats after edit-type tools,
// and never blocks the agent (always exits 0).
import { execSync } from "node:child_process";

const EDIT_TOOLS = [
  "create_file",
  "replace_string_in_file",
  "multi_replace_string_in_file",
  "insert_edit_into_file",
  "apply_patch",
  "edit_notebook_file",
];

let input = "";
process.stdin.on("data", (chunk) => (input += chunk));
process.stdin.on("end", () => {
  let payload = {};
  try {
    payload = JSON.parse(input || "{}");
  } catch {
    process.exit(0);
  }

  const toolName = String(
    payload.tool_name ?? payload.toolName ?? payload.hookSpecificOutput?.toolName ?? "",
  ).toLowerCase();

  const isEdit = EDIT_TOOLS.some((t) => toolName.includes(t));
  if (!isEdit) process.exit(0);

  try {
    execSync("npm run format", { stdio: "ignore" });
  } catch {
    // Formatting failures should never block the session.
  }
  process.exit(0);
});
