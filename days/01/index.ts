import { getInput } from "@utils/input";
import { Iter } from "it-al";
import { lines } from "../_utils/lines.ts";
const input = getInput();

console.log(
  Iter.from(lines(input))
    .map((x) => (x[0] === "L" ? -1 : 1) * parseInt(x.slice(1)))
    .scan((acc, item) => {
      return (acc + item + 100) % 100;
    }, 50)
    .filter((x) => x === 0)
    .count()
);
