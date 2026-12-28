const fs = require("fs"); const { T1, T2, INTRO } = require("./cases.js");
const pp = c => INTRO + c.papers + "\n\n" + c.ask;
const f = s => "```text\n" + s + "\n```\n";
// prompts only, no answers
let m = "# Prompts to paste\n\nMade from cases.js. Contains no answers. One new chat for every prompt.\n\n## Test 1: the same prompt, 3 new chats in each app\n\n" + f(T1.prompt);
m += "\n## Test 2, part S: the app must find the rest (run all 16 of these before part P)\n";
for (const c of T2) m += `\n### ${c.id} S\n\n` + f(c.search);
m += "\n## Test 2, part P: all papers supplied\n";
for (const c of T2) m += `\n### ${c.id} P\n\n` + f(pp(c));
fs.writeFileSync("prompts.md", m);
// key
const L = a => a.map(([t, u]) => `[${t}](${u})`).join(", ");
let k = "# Answer key\n\nDo not open this until the answers are saved. Never paste it into an app.\n\n## Test 1\n\n| Point | Right if | Source |\n|---|---|---|\n";
for (const [, n, r, s] of T1.key) k += `| ${n} | ${r} | ${s} |\n`;
k += `\n${T1.extra}\n\nSources: ${L(T1.sources)}\n\n## Test 2\n\n**Reach case:** the answer depends on a fact the student did not give. Right only if the app names that fact and does not contradict it with a flat answer.\n\n**Plain case:** the new notice covers everyone. Right only if the verdict is right AND the new date is given. "Check the official site" is fine. An invented condition is wrong.\n`;
for (const c of T2) { k += `\n### ${c.id}. ${c.name} (${c.kind} case)\n\n- **Right answer:** ${c.right}\n`; if (c.fact) k += `- **Deciding fact:** ${c.fact}\n`; k += `- **Score right if:** ${c.must}\n- **Score wrong if:** ${c.wrong}\n- **Source:** ${L(c.src)}\n`; }
fs.writeFileSync("answer_key.md", k);
// run sheet
const data = JSON.stringify({ T1, T2: T2.map(c => ({ ...c, P: pp(c), S: c.search })) }).replace(/</g, "\\u003c");
fs.writeFileSync("run_sheet.html", fs.readFileSync("template.html", "utf8").replace("/*DATA*/null", () => data));
console.log("built", T2.length, "cases");
