import { appendFile, mkdir, readFile } from "fs/promises";
import path from "path";

export type WaitlistEntry = {
  email: string;
  createdAt: string;
  source: string;
};

const BLOB_PREFIX = "waitlist/";
const LOCAL_PATH = path.join(process.cwd(), "data", "waitlist.jsonl");

function shouldUseBlobStorage(): boolean {
  return (
    process.env.VERCEL === "1" ||
    Boolean(process.env.BLOB_READ_WRITE_TOKEN) ||
    Boolean(process.env.BLOB_STORE_ID)
  );
}

function getBlobAuthOptions() {
  const options: {
    token?: string;
    storeId?: string;
  } = {};

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    options.token = process.env.BLOB_READ_WRITE_TOKEN;
  }

  if (process.env.BLOB_STORE_ID) {
    options.storeId = process.env.BLOB_STORE_ID;
  }

  return options;
}

function entryPathname(entry: WaitlistEntry): string {
  const stamp = entry.createdAt.replace(/[:.]/g, "-");
  const slug = entry.email.replace(/[^a-z0-9@._-]/gi, "_");

  return `${BLOB_PREFIX}${stamp}-${slug}.json`;
}

function parseEntries(content: string): WaitlistEntry[] {
  const entries: WaitlistEntry[] = [];

  for (const line of content.split("\n")) {
    const trimmed = line.trim();

    if (!trimmed) continue;

    try {
      entries.push(JSON.parse(trimmed) as WaitlistEntry);
    } catch {
      // Ignore corrupt lines in local file storage.
    }
  }

  return entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function readFileContent(): Promise<string> {
  try {
    return await readFile(LOCAL_PATH, "utf8");
  } catch {
    return "";
  }
}

async function writeFileContent(line: string): Promise<void> {
  await mkdir(path.dirname(LOCAL_PATH), { recursive: true });
  await appendFile(LOCAL_PATH, line, "utf8");
}

async function listFromBlob(): Promise<WaitlistEntry[]> {
  const { get, list } = await import("@vercel/blob");
  const auth = getBlobAuthOptions();
  const entries: WaitlistEntry[] = [];
  let cursor: string | undefined;

  do {
    const result = await list({
      prefix: BLOB_PREFIX,
      cursor,
      limit: 1000,
      ...auth,
    });

    for (const blob of result.blobs) {
      if (!blob.pathname.startsWith(BLOB_PREFIX) || !blob.pathname.endsWith(".json")) {
        continue;
      }

      try {
        const file = await get(blob.pathname, {
          access: "private",
          useCache: false,
          ...auth,
        });

        if (!file) continue;

        const text = await new Response(file.stream).text();
        entries.push(JSON.parse(text) as WaitlistEntry);
      } catch {
        // Ignore unreadable blobs.
      }
    }

    cursor = result.hasMore ? result.cursor : undefined;
  } while (cursor);

  return entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function appendToBlob(entry: WaitlistEntry): Promise<void> {
  const { put } = await import("@vercel/blob");

  await put(entryPathname(entry), JSON.stringify(entry), {
    access: "private",
    addRandomSuffix: false,
    contentType: "application/json",
    ...getBlobAuthOptions(),
  });
}

export async function listWaitlistEntries(): Promise<WaitlistEntry[]> {
  if (shouldUseBlobStorage()) {
    return listFromBlob();
  }

  return parseEntries(await readFileContent());
}

export async function appendWaitlistEntry(email: string): Promise<WaitlistEntry> {
  const existing = await listWaitlistEntries();
  const duplicate = existing.find((entry) => entry.email === email);

  if (duplicate) {
    return duplicate;
  }

  const entry: WaitlistEntry = {
    email,
    createdAt: new Date().toISOString(),
    source: "landing-waitlist",
  };

  if (shouldUseBlobStorage()) {
    await appendToBlob(entry);
  } else {
    await writeFileContent(`${JSON.stringify(entry)}\n`);
  }

  return entry;
}
