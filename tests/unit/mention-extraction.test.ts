import { describe, it, expect } from "vitest";
import { extractMentionedUserIds } from "../../src/lib/utils/mentions";

describe("extractMentionedUserIds", () => {
  it("should extract a single mention missing surrounding tags", () => {
    const html = `<span data-type="mention" data-id="cltq7xyz123" class="mention-chip">@Ahmed Al-Rashidi</span>`;
    const ids = extractMentionedUserIds(html);
    expect(ids).toEqual(["cltq7xyz123"]);
  });

  it("should parse multiple distinct mentions", () => {
    const html = `
      <p>Hey <span data-type="mention" data-id="user_1">@User1</span>, please check with <span data-type="mention" data-id="user_2">@User2</span>.</p>
    `;
    const ids = extractMentionedUserIds(html);
    expect(ids).toEqual(["user_1", "user_2"]);
  });

  it("should deduplicate multiple mentions of the same user", () => {
    const html = `
      <p>Hey <span data-type="mention" data-id="user_1">@User1</span>, I saw your chat. Also <span data-type="mention" data-id="user_1">@User1</span> did you finish?</p>
    `;
    const ids = extractMentionedUserIds(html);
    expect(ids).toEqual(["user_1"]);
  });

  it("should return empty array if no mentions", () => {
    const html = `<p>Just some regular text without mentions</p>`;
    const ids = extractMentionedUserIds(html);
    expect(ids).toEqual([]);
  });
});
