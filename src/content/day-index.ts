import type { DayKind } from "../interfaces/content";
import type { CheckpointId } from "../interfaces/learner";

/** Lightweight day cards for roadmap/today/projects. Full day bodies lazy-load via pack.loadDay. */
export interface DaySummary {
  id: number;
  week: 1 | 2 | 3 | 4;
  kind: DayKind;
  title: string;
  subtitle: string;
  skills: string[];
  conceptIds: string[];
  estimatedMinutes: { core: number; levelUp: number };
  checkpoint?: CheckpointId;
}

export const DAY_SUMMARIES: DaySummary[] = [
  { id: 1, week: 1, kind: "lesson", title: "The computer talks back", subtitle: "print, quotes, and your first real program", skills: ["print", "strings", "running a program"], conceptIds: ["print.basic", "str.quotes", "program.run"], estimatedMinutes: { core: 35, levelUp: 15 } },
  { id: 2, week: 1, kind: "lesson", title: "Names that point", subtitle: "Variables as names, not boxes", skills: ["variables", "assignment", "names-and-values"], conceptIds: ["var.name", "assign.basic"], estimatedMinutes: { core: 40, levelUp: 12 } },
  { id: 3, week: 1, kind: "lesson", title: "Numbers that compute", subtitle: "Divide, leftover, power — int versus float", skills: ["arithmetic", "int-vs-float", "floor-division", "modulo"], conceptIds: ["num.ops", "int.div", "modulo.sign"], estimatedMinutes: { core: 42, levelUp: 12 } },
  { id: 4, week: 1, kind: "lesson", title: "The keyboard types text", subtitle: "input() is a string until you convert", skills: ["input", "int-conversion", "float-conversion", "types"], conceptIds: ["input.basic", "input.str", "convert.int"], estimatedMinutes: { core: 43, levelUp: 12 } },
  { id: 5, week: 1, kind: "lesson", title: "Yes, no, and which path", subtitle: "Comparisons, True/False, and if/else", skills: ["booleans", "comparisons", "if-else", "and-or"], conceptIds: ["bool.compare", "assign.eq", "bool.truthy", "and.or.chain", "if.else"], estimatedMinutes: { core: 44, levelUp: 12 } },
  { id: 6, week: 1, kind: "project", title: "Project: a tiny adventure", subtitle: "Mad Libs, then a fork in the trail", skills: ["project", "input", "variables", "conditionals", "print"], conceptIds: ["project.story", "if.else", "input.str"], estimatedMinutes: { core: 45, levelUp: 12 } },
  { id: 7, week: 1, kind: "checkpoint", title: "Checkpoint: week 1 tools", subtitle: "Convert, compute, branch — then prove it", skills: ["checkpoint", "input", "arithmetic", "conditionals", "debugging"], conceptIds: ["checkpoint.d7", "input.str", "if.else", "int.div"], estimatedMinutes: { core: 45, levelUp: 10 }, checkpoint: "d7" },
  { id: 8, week: 2, kind: "lesson", title: "Repeat with for and range", subtitle: "Count laps without copy-pasting print", skills: ["for-loops", "range", "loop-body"], conceptIds: ["loop.for", "loop.range"], estimatedMinutes: { core: 42, levelUp: 12 } },
  { id: 9, week: 2, kind: "lesson", title: "while and how to leave", subtitle: "Repeat until the condition flips", skills: ["while-loops", "loop-exit", "updating-a-counter"], conceptIds: ["loop.while", "loop.exit"], estimatedMinutes: { core: 43, levelUp: 12 } },
  { id: 10, week: 2, kind: "lesson", title: "Lists, indexes, slices", subtitle: "Pick ingredients by position", skills: ["lists", "indexing", "slicing"], conceptIds: ["list.index", "list.slice"], estimatedMinutes: { core: 44, levelUp: 12 } },
  { id: 11, week: 2, kind: "lesson", title: "List methods and aliasing", subtitle: "Two names, one pet roster", skills: ["list-methods", "aliasing", "copy-vs-name"], conceptIds: ["list.methods", "list.alias"], estimatedMinutes: { core: 40, levelUp: 16 } },
  { id: 12, week: 2, kind: "lesson", title: "Dictionaries: lookup by name", subtitle: "City weather is not slot zero", skills: ["dicts", "keys", "get-vs-brackets"], conceptIds: ["dict.lookup", "dict.update"], estimatedMinutes: { core: 44, levelUp: 12 } },
  { id: 13, week: 2, kind: "project", title: "Project: corner-shop tracker", subtitle: "Loop a cart through a price book", skills: ["project", "loops-plus-dicts", "running-total"], conceptIds: ["project.shop", "dict.lookup", "loop.for"], estimatedMinutes: { core: 45, levelUp: 15 } },
  { id: 14, week: 2, kind: "checkpoint", title: "Checkpoint: lists, loops, dicts", subtitle: "Prove week 2 under a light clock", skills: ["checkpoint", "loops", "lists", "dicts", "aliasing"], conceptIds: ["checkpoint.d14", "loop.for", "list.alias", "dict.lookup"], estimatedMinutes: { core: 45, levelUp: 10 }, checkpoint: "d14" },
  { id: 15, week: 3, kind: "lesson", title: "Functions: parameters and return", subtitle: "Hand a value back, don't just print it", skills: ["def", "parameters", "return"], conceptIds: ["func.def", "func.return"], estimatedMinutes: { core: 44, levelUp: 12 } },
  { id: 16, week: 3, kind: "lesson", title: "Scope: frames, not mind-reading", subtitle: "The mixer knob inside the function is a different knob", skills: ["scope", "local-names", "return-to-update"], conceptIds: ["func.scope", "func.return"], estimatedMinutes: { core: 43, levelUp: 12 } },
  { id: 17, week: 3, kind: "lesson", title: "String methods", subtitle: "Clean ticket codes without rewriting the old text", skills: ["str-methods", "immutability", "strip-replace"], conceptIds: ["str.methods", "str.immutable"], estimatedMinutes: { core: 42, levelUp: 12 } },
  { id: 18, week: 3, kind: "lesson", title: "Modules: math, random, datetime", subtitle: "Borrow a toolbox; don't invent square root", skills: ["import", "math", "random", "datetime"], conceptIds: ["mod.import", "mod.math", "mod.random", "mod.datetime"], estimatedMinutes: { core: 44, levelUp: 12 } },
  { id: 19, week: 3, kind: "lesson", title: "Files in the sandbox, and exceptions", subtitle: "Journal pages that might not exist yet", skills: ["with-open", "read-write", "FileNotFoundError"], conceptIds: ["file.read", "file.write", "except.handle"], estimatedMinutes: { core: 38, levelUp: 20 } },
  { id: 20, week: 3, kind: "project", title: "Project: expense file", subtitle: "A tiny ledger on disk", skills: ["project", "files", "parsing-lines", "totals"], conceptIds: ["project.expense", "file.read", "except.handle"], estimatedMinutes: { core: 40, levelUp: 18 } },
  { id: 21, week: 3, kind: "checkpoint", title: "Checkpoint: functions, files, debug", subtitle: "Five predicts, a decomposition, three bugs", skills: ["checkpoint", "functions", "files", "debugging"], conceptIds: ["checkpoint.d21", "func.return", "except.handle"], estimatedMinutes: { core: 45, levelUp: 10 }, checkpoint: "d21" },
  { id: 22, week: 4, kind: "lesson", title: "Decompose into functions", subtitle: "One verb per function, kitchen scale edition", skills: ["decomposition", "helpers", "main-script"], conceptIds: ["func.decompose", "func.return"], estimatedMinutes: { core: 43, levelUp: 12 } },
  { id: 23, week: 4, kind: "lesson", title: "Nested collections", subtitle: "A roster is a dict with a list inside", skills: ["nested-lists", "list-of-dicts", "unpacking"], conceptIds: ["nest.list", "nest.dict"], estimatedMinutes: { core: 44, levelUp: 12 } },
  { id: 24, week: 4, kind: "lesson", title: "Comprehensions and sorted keys", subtitle: "Build a playlist, then order by rating", skills: ["list-comprehensions", "sorted", "lambda-key"], conceptIds: ["list.comp", "sorted.key"], estimatedMinutes: { core: 44, levelUp: 12 } },
  { id: 25, week: 4, kind: "lesson", title: "Local JSON and CSV text", subtitle: "A fake ticket API that is just a string", skills: ["json.loads", "json.dumps", "csv-split"], conceptIds: ["json.loads", "csv.parse"], estimatedMinutes: { core: 44, levelUp: 12 } },
  { id: 26, week: 4, kind: "lesson", title: "assert as tiny tests", subtitle: "Contracts for a tax helper, in cents", skills: ["assert", "test-functions", "integer-money"], conceptIds: ["assert.test", "func.return"], estimatedMinutes: { core: 42, levelUp: 12 } },
  { id: 27, week: 4, kind: "capstone", title: "Capstone PLAN: Trail Journal", subtitle: "Name the verbs before you write the hike log", skills: ["planning", "decomposition", "capstone"], conceptIds: ["capstone.plan", "func.decompose"], estimatedMinutes: { core: 40, levelUp: 10 } },
  { id: 28, week: 4, kind: "capstone", title: "Capstone BUILD: Trail Journal", subtitle: "Fill the verbs; keep classes in level-up", skills: ["implementation", "list-of-dicts", "capstone"], conceptIds: ["capstone.build", "func.decompose", "nest.dict"], estimatedMinutes: { core: 40, levelUp: 18 } },
  { id: 29, week: 4, kind: "capstone", title: "Capstone TEST/DEBUG: Trail Journal", subtitle: "Catch None, missing keys, and a missing file", skills: ["debugging", "assert", "json-load"], conceptIds: ["capstone.test", "assert.test", "except.handle"], estimatedMinutes: { core: 38, levelUp: 17 } },
  { id: 30, week: 4, kind: "checkpoint", title: "Polish + checkpoint: Trail Journal", subtitle: "Capstone tests, a short transfer, five review cards", skills: ["checkpoint", "capstone", "json", "functions", "files"], conceptIds: ["checkpoint.d30", "capstone.polish", "json.loads"], estimatedMinutes: { core: 40, levelUp: 22 }, checkpoint: "d30" },
];

export function daySummaryById(id: number): DaySummary | undefined {
  return DAY_SUMMARIES.find((d) => d.id === id);
}