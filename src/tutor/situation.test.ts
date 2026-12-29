import { describe, expect, it } from "vitest";
import { readAttempt } from "./situation";

const read = (code: string, unknown?: string) =>
  readAttempt({ code, hintLevel: 0 as never, stderr: unknown && `Traceback:\n  File "<exec>", line 2\nNameError: name '${unknown}' is not defined` });

describe("missing quotes advice", () => {
  it("stays quiet when the printed name was assigned", () => {
    for (const code of [
      "total = 5\nprint(total)",
      "total=5\nprint(total)",
      'name = "Ada"\nprint(name)',
      "for item in cart:\n    print(item)",
      "first, last = row\nprint(last)",
      "for i, item in enumerate(cart):\n    print(item)",
    ]) {
      expect(read(code)?.id).not.toBe("missing-quotes");
    }
  });

  it("stays quiet for every other way to make a name", () => {
    for (const code of [
      "def double(n):\n    print(n)\nprint(double(2))",
      "def area(w, h=2, *rest, unit: str = 'm') -> int:\n    print(rest)\n    print(unit)",
      "def area(\n    w,\n    h,\n):\n    print(h)",
      "try:\n    int('x')\nexcept ValueError as e:\n    print(e)",
      "with open('a.txt') as f, open('b.txt') as g:\n    print(g)",
      "import math\nprint(math)",
      "import os.path as p, math as m\nprint(m)",
      "from random import (randint as r, seed)\nprint(seed)",
      "from math import *\nprint(pi)",
      "print([print(word) for word in words])",
      "show = lambda x, y=2: print(y)",
      "a = b = 0\nprint(b)",
      "(a, [b, *c]) = row\nprint(c)",
      "count: int = 0\nprint(count)",
      "if ready: total = 5\nprint(total)",
      "if (n := 4) > 3:\n    print(n)",
      "class Trip:\n    pass\nprint(Trip)",
      "print(None)",
      "print(True)",
      "print(__name__)",
      "print(hex)",
      "print(bytes)",
    ]) {
      expect(read(code), code).toBeNull();
    }
  });

  it("calls a misspelled name misspelled", () => {
    for (const [code, slip, name] of [
      ["total = 5\nprint(totl)", "totl", "total"],
      ["total = 5\nprint(toatl)", "toatl", "total"],
      ["Total = 5\nprint(total)", "total", "Total"],
      ["prices = [1]\nprint(price)", "price", "prices"],
      ["def double(numbr):\n    print(number)\ndouble(2)", "number", "numbr"],
      ["def double(n):\n    return n * 2\nprint(doubl(2))", "doubl", "double"],
      ["total = 5\nprint(f'{totl}')", "totl", "total"],
      ["prices = {'tea': 2}\nprint(prics['tea'])", "prics", "prices"],
      ["pets = []\npes.append('cat')", "pes", "pets"],
      ["lap = 1\nprint(lp)", "lp", "lap"],
    ] as const) {
      const found = read(code, slip);
      expect(found?.id, code).toBe("typo");
      expect(found?.text).toContain(`${slip} looks misspelled`);
      expect(found?.nextStep).toBe(`Change ${slip} to ${name}, then run again.`);
    }
    expect(read("total = 5\nprint(totl)")?.nextStep).toBe("Change totl to total, then run again.");
    // A slip in print stays a slip in print.
    expect(read("pins = 3\npint('hi')", "pint")?.nextStep).toMatch(/to print/);
  });

  it("does not ask for quotes around a name that is used as a function, a module or a list", () => {
    expect(read("print(area(2, 3))", "area")).toBeNull();
    expect(read("print(math.pi)", "math")).toBeNull();
    expect(read("print(row[0])", "row")).toBeNull();
    // Used outside the function that made it, or before it exists.
    expect(read("def f():\n    inside = 1\nprint(inside)", "inside")).toBeNull();
    expect(read("total += 1", "total")).toBeNull();
  });

  it("does not call Python's own functions or the learner's own a spelling slip", () => {
    for (const code of ["print = 1\nsum([1])", "x = sum([1, 2])", "any([])", "def lens(n):\n    return n", "words.split(',')"]) {
      expect(read(code), code).toBeNull();
    }
  });

  it("still speaks up for text without quotes", () => {
    expect(read("print(hello)")?.id).toBe("missing-quotes");
    expect(read("total = 5\nprint(hello)", "hello")?.id).toBe("missing-quotes");
    expect(read("if hello == 5:\n    print(hello)")?.id).toBe("missing-quotes");
  });

  it("asks for quotes around a plain word that only looks a little like Python", () => {
    for (const [code, word] of [
      ["print(tea)", "tea"],
      ["print(Dev)", "Dev"],
      ["name = input(name_please)", "name_please"],
      ["answer = input()\nif answer == yes:\n    print('ok')", "yes"],
      ["pet = cat", "cat"],
      ["drink = mint", "mint"],
      ["print(tree)", "tree"],
      ["print(nine)", "nine"],
      ["print(stir)", "stir"],
      ["prices = {'rice': 2}\nprint(prices[rice])", "rice"],
    ] as const) {
      const found = read(code, word);
      expect(found?.id, code).toBe("missing-quotes");
      expect(found?.nextStep).toBe(`Put quote marks around ${word}, then run again.`);
    }
    expect(read("print(tea)")?.id).toBe("missing-quotes");
  });

  it("still knows a real slip in one of Python's own words", () => {
    for (const [code, slip, meant] of [
      ["pint('hi')", "pint", "print"],
      ["pritn('hi')", "pritn", "print"],
      ["Print('hi')", "Print", "print"],
      ["x = imput()", "imput", "input"],
      ["print(lne([1]))", "lne", "len"],
      ["print(lenn([1]))", "lenn", "len"],
      ["for i in rnage(3):\n    print(i)", "rnage", "range"],
      ["words = ['1']\nprint(list(map(itn, words)))", "itn", "int"],
      ["ready = true", "true", "True"],
      ["ready = Flase", "Flase", "False"],
      ["ready = Tru", "Tru", "True"],
      ["best = none", "none", "None"],
    ] as const) {
      expect(read(code, slip)?.nextStep, code).toBe(`Change ${slip} to ${meant}, then run again.`);
    }
    expect(read("pets = []\npets.appned('cat')")?.nextStep).toMatch(/to append/);
    // Two slips away is another word, also when it is called.
    expect(read("tea(1)", "tea")).toBeNull();
    expect(read("ridge(1)", "ridge")).toBeNull();
  });
});
