import { NixExpression } from "../src/nixExpression";

const expr = new NixExpression();

test("NixExpression.eval returns a string", async () => {
  const result = await expr.eval("1 + 1");
  expect(typeof result).toBe("string");
});
