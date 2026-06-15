// Tests use Node's built-in test runner (node:test) - no dependencies needed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { add, subtract, multiply, divide } from "../src/calculator.js";

test("add", () => {
  assert.equal(add(2, 3), 5);
  assert.equal(add(-1, 1), 0);
});

test("subtract", () => {
  assert.equal(subtract(5, 1), 4);
});

test("multiply", () => {
  assert.equal(multiply(4, 6), 24);
});

test("divide", () => {
  assert.equal(divide(10, 2), 5);
});

test("divide by zero throws", () => {
  assert.throws(() => divide(1, 0), /Cannot divide by zero/);
});
