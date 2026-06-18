import { appendFile, mkdir, readFile } from "fs/promises";
import path from "path";

export type WaitlistEntry = {
  email: string;
  createdAt: string;
  source: string;
};

const BLOB_PATHNAME = "waitlist/waitlist.jsonl";
const LOCAL_PATH = path.join(process.cwd(), "data", "waitlist.jsonl");

function useBlobStorage(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

async function readBlobContent(): Promise<string> {
  const { get } = await import("@vercel/blob");

  try {
    const result = await get(BLOB_PATHNAME, {
      access: "private",
      useCache: false,
    });

    if (!result) {
      return "";
    }

    return await new Response(result.stream).text();
  } catch {
    return "";
  }
}

async function writeBlobContent(content: string): Promise<void> {
  const { put } = await import("@vercel/blob");

  await put(BLOB_PATHNAME, content, {
    access: "private",
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "text/plain",
  });
}

async function readFileContent(): Promise<string> {
  try {
    return await readFile(LOCAL_PATH, "utf8");
  } catch {
    return "";
  }
}

async function writeFileContent(content: string): Promise<void> {
  await mkdir(path.dirname(LOCAL_PATH), { recursive: true });
  await appendFile(LOCAL_PATH, content, "utf8");
}

function parseEntries(content: string): WaitlistEntry[] {
  return content
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => JSON.parse(line) as WaitlistEntry)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listWaitlistEntries(): Promise<WaitlistEntry[]> {
  const content = useBlobStorage()
    ? await readBlobContent()
    : await readFileContent();

  return parseEntries(content);
}

export async function appendWaitlistEntry(email: string): Promise<WaitlistEntry> {
  const existing = await listWaitlistEntries();

  if (existing.some((entry) => entry.email === email)) {
    return (
      existing.find((entry) => entry.email === email) ?? {
        email,
        createdAt: new Date().toISOString(),
        source: "landing-waitlist",
      }
    );
  }

  const entry: WaitlistEntry = {
    email,
    createdAt: new Date().toISOString(),
    source: "landing-waitlist",
  };

  const line = `${JSON.stringify(entry)}\n`;

  if (useBlobStorage()) {
    const content = await readBlobContent();
    await writeBlobContent(content + line);
  } else {
    await writeFileContent(line);
  }

  return entry;
}
