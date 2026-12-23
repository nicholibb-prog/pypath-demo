import { describe, expect, it } from "vitest";
import { downloadJson } from "./download-json";

describe("downloadJson", () => {
  it("clicks a download anchor and revokes the object URL", () => {
    const revoked: string[] = [];
    const clicks: string[] = [];
    const doc = document.implementation.createHTMLDocument("download");
    const realCreate = doc.createElement.bind(doc);
    doc.createElement = ((tag: string) => {
      const el = realCreate(tag);
      if (tag === "a") {
        el.click = () => clicks.push((el as HTMLAnchorElement).download);
      }
      return el;
    }) as typeof doc.createElement;

    downloadJson("pypath-learner.json", '{"version":1}', {
      createObjectURL: () => "blob:pypath",
      revokeObjectURL: (url) => revoked.push(url),
      doc,
    });

    expect(clicks).toEqual(["pypath-learner.json"]);
    expect(revoked).toEqual(["blob:pypath"]);
    expect(doc.body.querySelector("a")).toBeNull();
  });
});
