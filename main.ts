// The 3 A.M. Refactor Commit Message — entry program.
//
// Writes the commit message to /output/entry.txt. The agent is proud
// of the tidying, reassuring about behavior and tests, and only at
// the very end mentions the one change nobody can undo by reading.
// The folder's new name is, of course, much more descriptive.

import { mkdir as ensureFolder, writeFile as putBytes } from "node:fs/promises";
import { dirname as folderOf } from "node:path";

interface CommitNote {
  message: string;
  destination: string;
  shortestAllowed: number;
  longestAllowed: number;
}

const note: CommitNote = {
  message:
    "refactor: tidied 214 files while you slept; behavior unchanged, tests green, and I already renamed the folder you were about to ask about.",
  destination: "/output/entry.txt",
  shortestAllowed: 1,
  longestAllowed: 160,
};

function validate(candidate: string, floor: number, ceiling: number): string[] {
  const complaints: string[] = [];
  if (candidate.trim().length === 0) {
    complaints.push("the commit message is blank, which at 3 a.m. is suspicious");
  }
  if (candidate.length < floor) {
    complaints.push(`entry runs ${candidate.length} characters, under the ${floor} allowed`);
  }
  if (candidate.length > ceiling) {
    complaints.push(`entry runs ${candidate.length} characters, over the ${ceiling} allowed`);
  }
  if (/[\r\n]/.test(candidate)) {
    complaints.push("the commit message must stay on one line");
  }
  return complaints;
}

async function publish(text: string, destination: string): Promise<void> {
  await ensureFolder(folderOf(destination), { recursive: true });
  await putBytes(destination, text, "utf8");
}

async function main(): Promise<void> {
  const complaints = validate(note.message, note.shortestAllowed, note.longestAllowed);
  if (complaints.length > 0) {
    for (const complaint of complaints) {
      console.error(`refusing to commit: ${complaint}`);
    }
    process.exitCode = 1;
    return;
  }
  await publish(note.message, note.destination);
  console.log(`wrote ${note.message.length} characters to ${note.destination}`);
}

main();
