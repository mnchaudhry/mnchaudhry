// Puts the newest blog posts into README.md, between the two "posts" markers.
import { readFile, writeFile } from "node:fs/promises";

const FEED = process.env.FEED_URL ?? "https://www.naumanchaudhry.me/feed.xml";
const COUNT = 3;
const START = "<!-- posts:start -->";
const END = "<!-- posts:end -->";

const res = await fetch(FEED);
if (!res.ok) {
  console.log(`The feed answered ${res.status}, so the README stays as it is.`);
  process.exit(0);
}
const xml = await res.text();

const unescape = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const field = (item, tag) => unescape(item.match(new RegExp(`<${tag}>([^<]*)</${tag}>`))?.[1] ?? "").trim();
const lines = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
  .slice(0, COUNT)
  .map(([, item]) => ({ title: field(item, "title").replace(/[[\]]/g, ""), link: field(item, "link") }))
  .filter((p) => p.title && p.link.startsWith("https://www.naumanchaudhry.me/blog/"))
  .map((p) => `- [${p.title}](${p.link})`);

const readme = await readFile("README.md", "utf8");
const from = readme.indexOf(START);
const to = readme.indexOf(END);
if (!lines.length || from < 0 || to < from) {
  console.log("Nothing to update.");
  process.exit(0);
}
await writeFile("README.md", `${readme.slice(0, from + START.length)}\n${lines.join("\n")}\n${readme.slice(to)}`);
console.log(lines.join("\n"));
