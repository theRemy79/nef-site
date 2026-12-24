import assert from "node:assert/strict";
import test from "node:test";
import { formatQuote, parseQuote } from "../src/lib/quote-price";

test("campaign prices accept dollars and preserve existing integer cents", () => {
  assert.equal(parseQuote("1250"), 125000);
  assert.equal(parseQuote("$1,250.75"), 125075);
  assert.equal(parseQuote("1.2"), 120);
  assert.equal(parseQuote(".01"), 1);
  assert.equal(formatQuote(125000), "$1,250.00");
  assert.equal(formatQuote(125075), "$1,250.75");
  for (const cents of [1, 10, 29, 100, 1999, 125075, 100000000]) {
    assert.equal(parseQuote(formatQuote(cents)), cents);
  }
});

test("a blank draft stays blank and invalid entries fail the positive minimum", () => {
  assert.equal(parseQuote(" "), null);
  assert.equal(formatQuote(null), "");
  for (const value of ["0", "-1", "$", "1,25", "1.001", "1e3", "9007199254740992"]) {
    assert.equal(parseQuote(value), 0);
  }
});
