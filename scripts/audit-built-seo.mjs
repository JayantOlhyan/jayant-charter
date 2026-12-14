// Run after next build. Inspect HTML before hydration, independent of live crawler access.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

const root = ".next/server/app";
const read = path => readFileSync(path, "utf8");
const pages = new Map();
const failures = [];
const unique = new Map();
const normalize = path => path.replace(/\/$/, "") || "/";
const fleet = JSON.parse(read("content/fleet-aircraft.json")).filter(a => a.status === "published");
const aiText = read("public/llms-full.txt");
for (const file of readdirSync(root, {recursive:true})) {
  if (!file.endsWith(".html") || /^(?:admin[/.]|_not-found\.|404\.|500\.)/.test(file)) continue;
  const path = file === "index.html" ? "/" : "/" + file.slice(0,-5);
  const raw = read(join(root,file));
  const html = raw.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,"");
  const check = (ok, message) => { if (!ok) failures.push(path+" — "+message); };
  const links = [...html.matchAll(/<a\b[^>]*\bhref="(\/[^"]*)"/gi)]
    .map(m => normalize(m[1].split(/[?#]/)[0]));
  pages.set(path,links);
  for (const [field,pattern] of [
    ["title", /<title>([^<]+)<\/title>/gi],
    ["description", /<meta name="description" content="([^"]+)"/gi],
    ["canonical", /<link rel="canonical" href="([^"]+)"/gi],
  ]) {
    const values = [...html.matchAll(pattern)];
    check(values.length===1,field+" count "+values.length);
    const value = values[0]?.[1].trim();
    if (!value) continue;
    const key = field+"|"+value;
    check(!unique.has(key),field+" duplicates "+unique.get(key));
    unique.set(key,path);
    if (field==="canonical") check(normalize(new URL(value).pathname)===path,"canonical path mismatch");
  }
  check((html.match(/<h1\b/gi)||[]).length===1,"expected one initial H1");
  check(/<html lang="en"/.test(html),"missing English language");
  check(/property="og:image"/.test(html) && /name="twitter:card"/.test(html),"missing sharing metadata");
  check(![...html.matchAll(/<img\b[^>]*>/gi)].some(([tag])=>!tag.includes(' alt="')),"missing alt attribute");
  const data = [...raw.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  check(data.length>0,"missing JSON-LD");
  for (const [,payload] of data) JSON.parse(payload);
}
assert(pages.has("/") && pages.has("/fleet"),"Incomplete build");
const reached = new Set(["/"]);
for (let i=0;i<2;i++) {
  for (const path of [...reached]) for (const target of pages.get(path)) {
    if (pages.has(target)) reached.add(target);
  }
}
for (const path of pages.keys()) if (!reached.has(path)) failures.push(path+" — not reached in two clicks");
for (const ac of fleet) {
  if (!pages.has("/fleet/"+ac.slug)) failures.push("Missing page "+ac.slug);
  const section = aiText.split("(/fleet/"+ac.slug+")")[1]?.split("\n### ")[0];
  if (!ac.researchNote || !section?.includes(ac.researchNote.sourceUrl) ||
    !section.includes(ac.researchNote.variantCaveats)) failures.push("Missing source or limits "+ac.slug);
}
console.log(JSON.stringify({pages:pages.size,withinTwoClicks:reached.size,fleet:fleet.length,failures},null,2));
if (failures.length) process.exitCode=1;
