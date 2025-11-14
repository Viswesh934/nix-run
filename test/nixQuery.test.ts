import { NixQuery } from "../src/nixQuery";

const query = new NixQuery();

test("NixQuery.search returns an array", async () => {
  const results = await query.search("hello");
  expect(Array.isArray(results)).toBe(true);
});
