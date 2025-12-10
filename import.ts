// import * as path from "https://deno.land/std@0.167.0/path/mod.ts";
import { config } from "https://deno.land/x/dotenv/mod.ts";
import {
  DOMParser,
  Element,
} from "https://deno.land/x/deno_dom/deno-dom-wasm.ts";
const YEAR = 2025;
const day = String(Deno.args[0] ?? new Date().getDate());
const dayPadded = day.padStart(2, "0");
const env = config()
console.log(`Importing day ${day}.`);
const [{ instructions, examples }, input] = await Promise.all([
  getInstructions(),
  getInput(),
]);

try {
  await Deno.mkdir(`days/${dayPadded}/`, { recursive: true });
} catch (e) {
  console.log(e);
}

const encoder = new TextEncoder();
await Deno.writeFile(`days/${dayPadded}/data.txt`, encoder.encode(input));
await Deno.writeFile(`days/${dayPadded}/README.md`, encoder.encode(instructions));
try {
  using file = await Deno.open(`days/${day.padStart(2, "0")}/index.ts`, {createNew: true, write: true})
    file.write(encoder.encode(
      `import { getInput } from '@utils/input';
const input = getInput()
`
    ));
    file.close()
} catch {}



await Promise.all(
  examples.map((example, idx) =>
    Deno.writeTextFile(`days/${dayPadded}/ex${idx + 1}.txt`, example)
  )
);

console.log(`Files written`);
async function getInput() {
  const page = await fetch(
    `https://adventofcode.com/${YEAR}/day/${day}/input`,
    {
      headers: {
        COOKIE: "session=" + env.AOC_SESSION,
      },
    }
  );

  return page.text();
}

async function getInstructions() {
  const page = await fetch(`https://adventofcode.com/${YEAR}/day/${day}`, {
    headers: {
      COOKIE: "session=" + env.AOC_SESSION,
    },
  });

  const data = await page.text();
  const doc = new DOMParser().parseFromString(data, "text/html");
  const nodes = [];
  const exampleCases = new Set<string>();
  for (const node of doc?.querySelectorAll("article > *") || []) {
    switch ((node as Element).tagName) {
      case "H2":
        nodes.push(`# ${node.textContent}`);
        break;
      case "PRE":
        nodes.push(`\`\`\`\n${node.textContent}\n\`\`\``);
        exampleCases.add(node.textContent);
        break;
      case "UL":
        nodes.push(
          [...(node as Element).children]
            .map((x) => `- ${x.textContent}`)
            .join("\n")
        );
        break;
      case "P":
        {
          const cp = node.cloneNode(true) as Element;
          cp.querySelectorAll("*").forEach((item) => {
            const el = item as Element;
            return el.replaceWith(
              el.tagName === "CODE"
                ? `\`${el.textContent}\``
                : el.tagName === "EM"
                ? `*${item.textContent}*`
                : el
            );
          });
          nodes.push(cp.textContent);
        }
        break;
      default:
        console.log((node as Element).tagName, "Not supported");
    }
  }
  return { instructions: nodes.join("\n\n"), examples: [...exampleCases] };
}
