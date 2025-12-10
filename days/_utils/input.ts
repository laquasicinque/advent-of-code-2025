import { getEntryFile } from "./getEntryFile";
import { lines } from "./lines";
import { Iter } from "it-al";
import * as path from "jsr:@std/path";

export function getInput(fileName = "data") {
  const entry = getEntryFile();
  const dirname = path.dirname(entry);
  return Deno.readTextFileSync(
    path.resolve(dirname, `./${fileName}.txt`)
  ).trim();
}

export function getInputLines(fileName = "data") {
  return lines(getInput(fileName));
}
export function getInputLinesArray(fileName = "data") {
  return [...getInputLines(fileName)];
}

export function getInputGrid(fileName = "data") {
  return Iter.from(getInputLines(fileName)).map(([...x]) => x);
}
