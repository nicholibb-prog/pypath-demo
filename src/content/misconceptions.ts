import type { Misconception } from "../interfaces/content";

function m(
  partial: Misconception,
): Misconception {
  return partial;
}

export const MISCONCEPTIONS: Misconception[] = [
  m({
    id: "var.box",
    name: "A variable is a box that copies on assignment",
    beginnerExplanation:
      "A name points at a value. Assignment makes another name point at the same value; it does not photocopy the value.",
    repairExample: "a = [1, 2]\nb = a\nb.append(3)\n# a is also [1, 2, 3]",
    transferPrompt: "After x = y = []; x.append(1), what is y?",
    notionalMachine: "Two arrows from two names into one list object.",
    // b = a, and then a is given something else. Plain assignments such as total = 0 are fine.
    detect: { sourcePatterns: [String.raw`^\s*\w+\s*=\s*([A-Za-z_]\w*)\s*$[\s\S]*^\s*\1\s*=[^=]`] },
  }),
  m({
    id: "assign.direction",
    name: "Assignment is symmetric / 5 = x works",
    beginnerExplanation:
      "The name goes on the left. Python stores a value into a name; it cannot store a name into the number 5.",
    repairExample: "x = 5  # yes\n# 5 = x  # SyntaxError",
    transferPrompt: "Which line is legal: 3 = n or n = 3?",
    notionalMachine: "Arrow drawn from the name on the left toward the value on the right.",
    detect: { tracebackIncludes: ["cannot assign to literal", "cannot assign to expression"] },
  }),
  m({
    id: "assign.eq",
    name: "= tests equality in if",
    beginnerExplanation:
      "`=` means “point this name at that value.” `==` means “are these two values the same?” Conditions need `==`.",
    repairExample: "if score == 10:\n    print('perfect')",
    transferPrompt: "Fix: if name = 'Maya': print('hi')",
    notionalMachine: "if looks at a True/False value; `=` never produces one, it only rebinds a name.",
    detect: {
      tracebackIncludes: ["invalid syntax", "cannot assign"],
      sourcePatterns: [String.raw`\b(?:if|while)\s+[^=\n]*[^=!<>\n]=[^=]`],
    },
  }),
  m({
    id: "input.str",
    name: "input() returns a number",
    beginnerExplanation:
      "`input()` always gives you text (a string), even if the person typed digits. Convert with `int()` or `float()` before doing math.",
    repairExample: "age = int(input('Age: '))\nnext_year = age + 1",
    transferPrompt: "Why does print('Year ' + 2026) fail after year = input()?",
    notionalMachine: "Keyboard bytes become a str object. int() builds a separate number object.",
    detect: {
      tracebackIncludes: ["can only concatenate str", "unsupported operand type"],
      sourcePatterns: [String.raw`input\([^)]*\)\s*\+`],
    },
  }),
  m({
    id: "print.as.input",
    name: "print asks the user to type",
    beginnerExplanation:
      "`print(...)` only shows text on the screen. It never waits for the keyboard. Asking the learner to type is `input()`.",
    repairExample: 'print("Hi")  # shows Hi\n# reply = input()  # that would ask',
    transferPrompt: "Does print(\"Age:\") wait for a number, or only show the word Age: ?",
    notionalMachine: "print sends a string to stdout. input reads a line from stdin. Different arrows.",
    detect: {},
  }),
  m({
    id: "int.div",
    name: "/ gives an int; // rounds the usual way",
    beginnerExplanation:
      "`/` always gives a float in Python 3 (7 / 2 is 3.5). `//` is floor division toward −∞ (7 // 2 is 3).",
    repairExample: "print(7 / 2)   # 3.5\nprint(7 // 2)  # 3",
    transferPrompt: "What is 5 / 2 versus 5 // 2?",
    notionalMachine: "`/` produces a float object. `//` produces an int (or float if a float was involved).",
    detect: {},
  }),
  m({
    id: "str.immutable",
    name: "s.upper() changes s in place",
    beginnerExplanation:
      "Strings cannot be edited. Methods like `.upper()` return a new string. You must capture it: `s = s.upper()`.",
    repairExample: "s = 'hi'\ns = s.upper()\nprint(s)  # HI",
    transferPrompt: "After s = 'cat'; s.replace('c','b'); print(s) — what prints?",
    notionalMachine: "The old str stays; a new str is created; the name still points at the old one unless you reassign.",
    detect: { unusedResultPatterns: [String.raw`\w+\.(upper|lower|strip|replace|title)\(`] },
  }),
  m({
    id: "list.mutate.iter",
    name: "Removing items while looping the same list is fine",
    beginnerExplanation:
      "As you delete, later items slide left and the loop’s index skips them. Loop over a copy, or build a new list.",
    repairExample: "keep = [x for x in nums if x >= 0]",
    transferPrompt: "Why might this skip values: for x in xs: xs.remove(x)",
    notionalMachine: "The iterator holds a position. Deleting at that position shifts the next item into a slot already visited.",
    detect: { sourcePatterns: [String.raw`for\s+\w+\s+in\s+(\w+)[\s\S]*\1\.(remove|pop)`] },
  }),
  m({
    id: "list.alias",
    name: "b = a copies the list",
    beginnerExplanation:
      "`b = a` makes `b` another name for the same list. Mutating through either name is visible through both. Copy with `a.copy()` or `a[:]`.",
    repairExample: "b = a.copy()\nb.append(9)  # a unchanged",
    transferPrompt: "team = roster; team.append('Kai') — does roster change?",
    notionalMachine: "One list object, two arrows.",
    // The whole of a list under a second name.
    detect: { sourcePatterns: [String.raw`^\s*(\w+)\s*=\s*\[[\s\S]*^\s*\w+\s*=\s*\1\s*$`] },
  }),
  m({
    id: "range.inclusive",
    name: "range(1, 5) includes 5",
    beginnerExplanation:
      "`range(start, stop)` stops *before* stop. `range(1, 5)` is 1, 2, 3, 4.",
    repairExample: "for n in range(1, 6):\n    print(n)  # 1 through 5",
    transferPrompt: "How many times does range(0, 3) run?",
    notionalMachine: "The loop variable takes each value still strictly less than stop.",
    detect: {},
  }),
  m({
    id: "index.one",
    name: "Indexing starts at 1 / xs[len(xs)] is the last item",
    beginnerExplanation:
      "Python counts from 0. The last item is `xs[len(xs) - 1]` or `xs[-1]`. `xs[len(xs)]` is off the end.",
    repairExample: "names = ['Ada', 'Linus']\nprint(names[0], names[-1])",
    transferPrompt: "For xs = [10, 20, 30], which index is 30?",
    notionalMachine: "Slots labeled 0, 1, 2. There is no slot numbered len(xs).",
    detect: { tracebackIncludes: ["IndexError", "list index out of range"] },
  }),
  m({
    id: "loop.body.print",
    name: "Only the print line repeats",
    beginnerExplanation:
      "Every indented line under the `for`/`while` repeats. Unindented lines run once after the loop.",
    repairExample: "for n in range(3):\n    total = total + n\n    print(total)",
    transferPrompt: "Does a print aligned with `for` run 5 times or 1?",
    notionalMachine: "The body is the indented block. The highlight visits those lines each cycle.",
    detect: {},
  }),
  m({
    id: "loop.var.scope",
    name: "The loop variable vanishes or the loop copies items",
    beginnerExplanation:
      "After a `for`, the loop variable still holds the last value. The loop does not copy the list; it walks names of items.",
    repairExample: "for pet in pets:\n    print(pet)\nprint('last was', pet)",
    transferPrompt: "After for i in range(3): pass — what is i?",
    notionalMachine: "Each cycle rebinds the loop name to the next item. The name remains afterward.",
    detect: {},
  }),
  m({
    id: "while.exit",
    name: "The loop stops when the condition becomes true / forgot to update",
    beginnerExplanation:
      "A `while` keeps going *while the condition is true*. Something inside must change that condition or it never ends.",
    repairExample: "n = 3\nwhile n > 0:\n    print(n)\n    n = n - 1",
    transferPrompt: "Why does `while n < 10: print(n)` hang if n starts at 0?",
    notionalMachine: "Each cycle: check condition → body → check again. No change in the body means the check never flips.",
    detect: { sourcePatterns: [String.raw`while\s+[^:]+:(?![\s\S]{0,200}\w+\s*=)`] },
  }),
  m({
    id: "func.print.return",
    name: "print returns the value / return prints",
    beginnerExplanation:
      "`print` shows something on screen and returns `None`. `return` hands a value back to the caller; it does not print unless you print it.",
    repairExample: "def double(n):\n    return n * 2\nprint(double(4))",
    transferPrompt: "What does x = print(3) store in x?",
    notionalMachine: "print writes to stdout. return pops the call and replaces the call expression with a value.",
    detect: {
      tracebackIncludes: ["NoneType"],
      sourcePatterns: [String.raw`return\s+print\(`, String.raw`=\s*print\(`],
    },
  }),
  m({
    id: "func.call.paren",
    name: "f and f() are the same",
    beginnerExplanation:
      "`f` is the function itself. `f()` means “run it now.” Without parentheses you pass or print the function object.",
    repairExample: "print(len)   # the function\nprint(len('hi'))  # 2",
    transferPrompt: "What does print(round) show versus print(round(3.7))?",
    notionalMachine: "A name bound to a function object. `()` is the call step.",
    detect: { tracebackIncludes: ["function", "is not a"] },
  }),
  m({
    id: "func.scope.global",
    name: "Assigning inside a function changes the outer variable",
    beginnerExplanation:
      "A new assignment inside a function creates a local name. It does not quietly edit the outer one. Pass values in and return values out.",
    repairExample: "def add_tax(price):\n    return price * 1.1\ntotal = add_tax(total)",
    transferPrompt: "Why might `count = count + 1` inside a function raise UnboundLocalError?",
    notionalMachine: "Each call has its own frame. Names on the left of `=` in that frame are local.",
    detect: { tracebackIncludes: ["UnboundLocalError"] },
  }),
  m({
    id: "func.arg.order",
    name: "Argument order does not matter",
    beginnerExplanation:
      "Positional arguments fill parameters left to right. Swap them and you swap meanings. Keywords (`end=' '`) name the slot.",
    repairExample: "def greet(name, mood):\n    print(name, 'is', mood)\ngreet('Dev', 'curious')",
    transferPrompt: "pow(2, 3) vs pow(3, 2) — same?",
    notionalMachine: "The call builds a mapping: first value → first parameter, unless you use keywords.",
    detect: {},
  }),
  m({
    id: "str.concat.num",
    name: '"a" + 1 works',
    beginnerExplanation:
      "You can add two strings or two numbers, not a mix. Convert: `str(1)` or `int('1')`.",
    repairExample: "print('score: ' + str(10))\nprint(f'score: {10}')",
    transferPrompt: "Fix: 'Room ' + 12",
    notionalMachine: "`+` looks at both types. str+str concatenates; int+int adds; mixed → TypeError.",
    detect: { tracebackIncludes: ["can only concatenate str", "unsupported operand type"] },
  }),
  m({
    id: "bool.truthy",
    name: "if needs == True, and an empty list counts as True",
    beginnerExplanation:
      "Empty values (`''`, `[]`, `0`, `None`) count as False. Write `if items:` instead of `if items == True`, and `if not items:` instead of `if items == False`.",
    repairExample: "if bag:\n    print('carrying', bag)\nelse:\n    print('empty')",
    transferPrompt: "Does `if []:` run the body?",
    notionalMachine: "if asks `bool(value)`. Empty containers and 0 become False.",
    detect: { sourcePatterns: [String.raw`==\s*True`, String.raw`==\s*False`] },
  }),
  m({
    id: "and.or.chain",
    name: "x == 1 or 2 checks both numbers",
    beginnerExplanation:
      "`x == 1 or 2` is `(x == 1) or 2`. The number 2 is always truthy, so the whole expression is usually 2. Write `x == 1 or x == 2`.",
    repairExample: "if x == 1 or x == 2:\n    print('small')",
    transferPrompt: "What does `color == 'red' or 'blue'` actually test?",
    notionalMachine: "`or` returns the first truthy operand. A leftover literal 2 is truthy.",
    detect: { sourcePatterns: [String.raw`==\s*[^ \n]+?\s+or\s+(\d+|'[^']+'|"[^"]+")`] },
  }),
  m({
    id: "dict.order.index",
    name: "Dicts are indexed by position",
    beginnerExplanation:
      "You look up a dict by key (`prices['tea']`), not by slot 0. Integer 0 is just a key if you stored one.",
    repairExample: "prices = {'tea': 3}\nprint(prices['tea'])",
    transferPrompt: "Why might scores[0] raise KeyError on {'maya': 10}?",
    notionalMachine: "A dict is a table of key → value arrows, not a numbered row.",
    detect: { tracebackIncludes: ["KeyError"] },
  }),
  m({
    id: "dict.key.missing",
    name: "A missing key returns None",
    beginnerExplanation:
      "A missing key raises KeyError. Use `.get('key')` (None) or `.get('key', 0)` if you want a default.",
    repairExample: "print(counts.get('kiwi', 0))",
    transferPrompt: "How do you read a key that might not exist without crashing?",
    notionalMachine: "Lookup follows the key arrow. No arrow → exception, not a silent None (unless .get).",
    detect: { tracebackIncludes: ["KeyError"] },
  }),
  m({
    id: "is.eq",
    name: "is means ==",
    beginnerExplanation:
      "`==` asks “same value?” `is` asks “same object in memory?” Use `==` for numbers and strings. `is None` is the exception.",
    repairExample: "if name == 'Dev':\n    print('hi')\nif result is None:\n    print('missing')",
    transferPrompt: "Why can `x is 256` be True while `x is 257` is False for the same numeric value?",
    notionalMachine: "`is` compares identity (the arrow target). `==` asks the objects to compare their contents.",
    detect: { sourcePatterns: [String.raw`\bis\s+(True|False|\d+|['"].*['"])`] },
  }),
  m({
    id: "except.bare",
    name: "except: is the safe default",
    beginnerExplanation:
      "Bare `except:` also catches KeyboardInterrupt and bugs you wanted to see. Catch the specific error, like `except FileNotFoundError:`.",
    repairExample: "try:\n    text = open('notes.txt').read()\nexcept FileNotFoundError:\n    text = ''",
    transferPrompt: "Why is except Exception better than except: still not as good as FileNotFoundError?",
    notionalMachine: "except with no type matches every exception object traveling up the stack.",
    detect: { sourcePatterns: [String.raw`except\s*:`] },
  }),
  m({
    id: "indent.decor",
    name: "Indentation is only cosmetic",
    beginnerExplanation:
      "Indentation *is* the block. A line one space left or right belongs to a different body, so the computer runs different code.",
    repairExample: "if ready:\n    print('go')\nprint('always')",
    transferPrompt: "What runs once vs many times if print is aligned with for?",
    notionalMachine: "The colon opens a nested body; indent level is how Python knows membership.",
    detect: { tracebackIncludes: ["IndentationError", "expected an indented block"] },
  }),
  m({
    id: "mut.default",
    name: "Default argument lists are fresh each call",
    beginnerExplanation:
      "A default list is created once when the function is defined and reused. Use `None` and create the list inside.",
    repairExample: "def add_item(item, bag=None):\n    if bag is None:\n        bag = []\n    bag.append(item)\n    return bag",
    transferPrompt: "Why do two calls to def f(xs=[]): xs.append(1); return xs share state?",
    notionalMachine: "The default object lives in the function’s metadata, not in each new frame.",
    detect: { sourcePatterns: [String.raw`def\s+\w+\([^)]*=\s*\[`] },
    levelUpOnly: true,
  }),
  m({
    id: "slice.end.exclusive",
    name: "s[1:3] includes index 3",
    beginnerExplanation: "Slices, like range, stop before the end index. `'abcd'[1:3]` is `'bc'`.",
    repairExample: "print('abcd'[1:3])  # bc",
    transferPrompt: "What is [10, 20, 30, 40][0:2]?",
    notionalMachine: "Start slot inclusive, end slot exclusive.",
    detect: {},
  }),
  m({
    id: "truthy.zero",
    name: "0 is True because it exists",
    beginnerExplanation: "`0` and `0.0` are falsy. A successful numeric result can still be False in an if.",
    repairExample: "n = 0\nif n != 0:\n    print('nonzero')",
    transferPrompt: "Does if 0: print('hi') print?",
    notionalMachine: "bool(0) is False by language rule, not because 0 is 'missing'.",
    detect: {},
  }),
  m({
    id: "none.eq",
    name: "None equals 0, '', and False",
    beginnerExplanation:
      "`None` is a special empty object meaning “no value.” It is not 0. Compare with `is None`.",
    repairExample: "if result is None:\n    print('no result yet')",
    transferPrompt: "Is None == 0?",
    notionalMachine: "One singleton NoneType object. `is None` checks identity.",
    detect: { sourcePatterns: [String.raw`==\s*None`] },
  }),
  m({
    id: "print.sep.concat",
    name: "print(a, b) concatenates without a space",
    beginnerExplanation: "`print` with commas inserts a space. Concatenate with `+` or an f-string if you need no space.",
    repairExample: "print(f'{n}!')",
    transferPrompt: "print(3, 4) vs print(str(3)+str(4))?",
    notionalMachine: "print converts each argument to text and joins with sep (default space).",
    detect: {},
  }),
  m({
    id: "fstring.quote",
    name: "f-strings need the f even for braces to stay literal",
    beginnerExplanation:
      "Without the `f`, `{name}` is just characters. With `f`, the braces evaluate an expression.",
    repairExample: "name = 'Maya'\nprint(f'Hello, {name}')",
    transferPrompt: "What prints: print('hi {name}') if name = 'Dev'?",
    notionalMachine: "The f prefix tells Python to evaluate `{...}` before building the str.",
    detect: { sourcePatterns: [String.raw`print\(['\"][^{]*\{`] },
  }),
  m({
    id: "sort.inplace",
    name: "sorted(xs) changes xs; xs.sort() returns the list",
    beginnerExplanation:
      "`xs.sort()` sorts in place and returns None. `sorted(xs)` returns a new list and leaves xs alone.",
    repairExample: "ordered = sorted(names)\nnames.sort()",
    transferPrompt: "What is r after r = nums.sort()?",
    notionalMachine: "sort mutates the list object. sorted allocates a new list.",
    detect: { sourcePatterns: [String.raw`(?:=\s*|print\(\s*)\w+\.sort\(`] },
  }),
  m({
    id: "copy.slice.shallow",
    name: "xs[:] copies nested lists too",
    beginnerExplanation:
      "`xs[:]` copies the outer list. Inner lists are still shared. Nested copies need `copy.deepcopy` (Level-Up).",
    repairExample: "outer = [row[:] for row in grid]",
    transferPrompt: "a = [[1]]; b = a[:]; b[0].append(2) — is a changed?",
    notionalMachine: "The new list holds copies of the arrows, not copies of the inner objects.",
    detect: {},
  }),
  m({
    id: "in.vs.eq.loop",
    name: "if item in xs == True is how membership works",
    beginnerExplanation: "`in` already asks membership and gives True/False. `if 'tea' in prices:` is enough.",
    repairExample: "if 'tea' in prices:\n    print(prices['tea'])",
    transferPrompt: "Rewrite if (x in xs) == True.",
    notionalMachine: "`in` walks the container and returns a bool.",
    detect: { sourcePatterns: [String.raw`in\s+.+\s*==\s*True`] },
  }),
  m({
    id: "return.breaks.loop",
    name: "return in a loop only skips one item",
    beginnerExplanation: "`return` leaves the whole function immediately, not just the current loop cycle. Use `continue` to skip one item.",
    repairExample: "for n in nums:\n    if n < 0:\n        continue\n    print(n)",
    transferPrompt: "Where does the call end if return is inside for?",
    notionalMachine: "return pops the frame. continue jumps to the next iterator value.",
    detect: {},
  }),
  m({
    id: "file.close",
    name: "open() is enough; the file closes itself when you print",
    beginnerExplanation:
      "Use `with open(path) as f:` so the file closes even if an error happens. Otherwise the handle can stay busy.",
    repairExample: "with open('log.txt', 'w') as f:\n    f.write('ok')",
    transferPrompt: "Why prefer with open over f = open(...)?",
    notionalMachine: "with calls the file’s cleanup when the block ends.",
    detect: { sourcePatterns: [String.raw`=\s*open\(`] },
  }),
  m({
    id: "json.str.vs.obj",
    name: "A JSON string is already a dict",
    beginnerExplanation:
      "`json.loads` turns text into Python lists/dicts. Until you load it, it is just a string of characters.",
    repairExample: "data = json.loads(text)\nprint(data['name'])",
    transferPrompt: "Why does raw[0] on a JSON object string give '{'? ",
    notionalMachine: "loads parses characters into objects. dumps walks objects into characters.",
    detect: { tracebackIncludes: ["JSONDecodeError", "string indices must be integers"] },
  }),
  m({
    id: "tuple.comma",
    name: "(3) is a tuple",
    beginnerExplanation: "A tuple of one item needs a comma: `(3,)`. `(3)` is just the number 3 in parentheses.",
    repairExample: "solo = ('tea',)\nprint(type(solo))",
    transferPrompt: "type((3)) vs type((3,))?",
    notionalMachine: "The comma, not the parentheses, builds the tuple.",
    detect: {},
  }),
  m({
    id: "set.unhashable",
    name: "You can put a list inside a set",
    beginnerExplanation:
      "Sets need hashable (immutable) items. Lists cannot go in a set. Tuples of immutables can.",
    repairExample: "seen = {('maya', 34), ('dev', 19)}",
    transferPrompt: "Why does set([[1], [2]]) fail?",
    notionalMachine: "Set membership uses a hash of the item. Lists refuse to hash because they can change.",
    detect: { tracebackIncludes: ["unhashable type"] },
  }),
  m({
    id: "quote.mix",
    name: "Quotes can be mixed freely inside the same string",
    beginnerExplanation:
      "A string started with `'` must end with `'`. Use the other quote inside, or an f-string / escape.",
    repairExample: "print(\"Maya's cat\")\nprint('say \"hi\"')",
    transferPrompt: "Fix: print('Maya's cat')",
    notionalMachine: "The lexer hunts for the matching opener. A same-quote inside ends the string early.",
    detect: { tracebackIncludes: ["unterminated string", "invalid syntax"] },
  }),
  m({
    id: "offby.len",
    name: "range(len(xs)) includes a last extra index",
    beginnerExplanation:
      "`range(len(xs))` is 0 .. len-1, which matches valid indexes. Adding +1 or using `<=` causes IndexError.",
    repairExample: "for i in range(len(xs)):\n    print(i, xs[i])",
    transferPrompt: "Why is for i in range(len(xs)+1) dangerous?",
    notionalMachine: "Valid indexes are 0 through length minus one.",
    detect: { tracebackIncludes: ["IndexError"] },
  }),
  m({
    id: "modulo.sign",
    name: "% is percent, not remainder",
    beginnerExplanation:
      "In Python `%` is remainder (modulo), not “percent of.” 10 % 3 is 1. Percent of is `* 0.15` or `/ 100`.",
    repairExample: "tip = bill * 0.15\nprint(10 % 3)  # 1",
    transferPrompt: "What is 17 % 5?",
    notionalMachine: "`%` asks how much is left after taking as many whole divisors as fit.",
    detect: {},
  }),
  m({
    id: "modulo.div",
    name: "% is decimal division",
    beginnerExplanation:
      "`%` is the leftover after whole groups, not a decimal split. 17 % 5 is 2. 17 / 5 is 3.4.",
    repairExample: "print(17 % 5)  # 2\nprint(17 / 5)  # 3.4",
    transferPrompt: "What is 10 % 4 versus 10 / 4?",
    notionalMachine: "`%` counts what remains after as many whole divisors as fit. `/` produces a float.",
    detect: {},
  }),
  m({
    id: "empty.body.pass",
    name: "A colon can be followed by nothing",
    beginnerExplanation:
      "A block cannot be empty. Use `pass` as a placeholder, or put a real line.",
    repairExample: "if skipped:\n    pass",
    transferPrompt: "What error is if True: with no body?",
    notionalMachine: "The parser requires at least one indented statement after a colon.",
    detect: { tracebackIncludes: ["expected an indented block"] },
  }),
  m({
    id: "float.eq",
    name: "0.1 + 0.2 == 0.3 is always True",
    beginnerExplanation:
      "Binary floats cannot represent every decimal. Compare with a small tolerance or work in integers (cents).",
    repairExample: "cents = 10 + 20\nprint(cents == 30)",
    transferPrompt: "Why might 0.1 + 0.2 == 0.3 be False?",
    notionalMachine: "Floats are approximations. `==` demands identical bits.",
    detect: {},
  }),
  m({
    id: "list.concat.inplace",
    name: "xs.append([1, 2]) extends the list",
    beginnerExplanation:
      "`append` adds one item (even if that item is a list). `extend` or `+=` adds each item.",
    repairExample: "xs.extend([1, 2])\n# or xs += [1, 2]",
    transferPrompt: "Difference: append([1,2]) vs extend([1,2])?",
    notionalMachine: "append grows length by 1. extend walks the argument and appends each element.",
    detect: {},
  }),
  m({
    id: "unpack.mismatch",
    name: "a, b = xs always works",
    beginnerExplanation:
      "Unpacking needs the same number of names and items. Too few or too many raises ValueError.",
    repairExample: "name, score = row  # row must have length 2",
    transferPrompt: "What happens: a, b = [1, 2, 3]?",
    notionalMachine: "Python walks both sides in parallel and errors if either side has leftovers.",
    detect: { tracebackIncludes: ["not enough values to unpack", "too many values to unpack"] },
  }),
  m({
    id: "str.quotes.optional",
    name: "Quotes are optional decoration",
    beginnerExplanation:
      "Quotes are not decoration. They tell Python this is text. Without matching quotes, Python reads the letters as names or numbers, and the meaning changes.",
    repairExample: "print('42')  # text\nprint(42)    # number",
    transferPrompt: "Why does print(Hi) crash while print('Hi') works?",
    notionalMachine: "Quotes wrap a string object. Bare letters are a name lookup.",
    detect: {},
  }),

  m({
    id: "print.as.file",
    name: "print saves a file",
    beginnerExplanation:
      "print(...) only shows text in the output panel. It does not create or save a file. The words inside the quotes are the message, not a filename.",
    repairExample: 'print("Hi")  # shows Hi on the screen\n# a file would need open(), which this lesson does not use',
    transferPrompt: 'Does print("notes.txt") create a file named notes.txt?',
    notionalMachine: "print writes to the output panel. Saving a file is a different instruction.",
    detect: {},
  }),
  m({
    id: "quote.visible",
    name: "Quote marks are printed",
    beginnerExplanation:
      "Quotes tell Python “this is text.” They are not part of what print shows, unless you put an extra quote character inside the string.",
    repairExample: 'print("coffee")  # shows coffee, not "coffee"',
    transferPrompt: 'What does print("tea") show: tea, or "tea" with quote marks?',
    notionalMachine: "The quotes are syntax. The string object inside them is what goes to the screen.",
    detect: {},
  }),
  m({
    id: "exec.order",
    name: "Python runs bottom-up or sorts lines",
    beginnerExplanation:
      "Python runs from the top of the file toward the bottom. It does not sort lines, and swapping two legal lines does not make the program refuse to run.",
    repairExample: 'print("A")\nprint("B")  # A then B',
    transferPrompt: "If you swap two print lines, what happens to the output order?",
    notionalMachine: "A line cursor moves downward. Output follows that order.",
    detect: {},
  }),
  m({
    id: "assign.rebind",
    name: "Rebinding one name updates every other name",
    beginnerExplanation:
      "y = x points y at the value x points at in that moment. A later line x = 5 moves only the name x. y keeps the old value.",
    repairExample: "x = 2\ny = x\nx = 5\nprint(y)  # 2",
    transferPrompt: "After a = 1; b = a; a = 2, what does print(b) show?",
    notionalMachine: "Each assignment moves one arrow. Other arrows stay where they were.",
    detect: {},
  }),
  m({
    id: "print.follows.name",
    name: "print shows the letters of the name",
    beginnerExplanation:
      "print(a) follows the name and shows the value it points at. It does not show the letter a, and it does not show the source text print(a).",
    repairExample: 'a = "hi"\nprint(a)  # hi',
    transferPrompt: 'After city = "Tokyo", what does print(city) show?',
    notionalMachine: "print receives the object the name points at, not the spelling of the name.",
    detect: {},
  }),
  m({
    id: "print.newline",
    name: "Multiple print calls share one line",
    beginnerExplanation:
      "Each print(...) ends with a newline unless you change end=. Two print calls make two lines, not one spaced line.",
    repairExample: "print('Ada')\nprint('Lovelace')  # two lines",
    transferPrompt: "What prints from print(1) then print(2)?",
    notionalMachine: "print writes text then a newline to stdout unless end is set.",
    detect: {},
  }),
];

export const MISCONCEPTION_BY_ID: Record<string, Misconception> = /* @__PURE__ */ Object.fromEntries(
  MISCONCEPTIONS.map((item) => [item.id, item]),
);
