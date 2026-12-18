import { describe, expect, it } from "vitest";
import { toListQuery } from "@/lib/list-query";

describe("toListQuery", () => {
  it("defaults to the first page of 15", () => {
    expect(toListQuery({})).toEqual({ page: 1, limit: 15, search: undefined, sort: undefined });
  });

  it("keeps valid paging, search, sort and whitelisted filters", () => {
    const query = toListQuery(
      {
        page: "3",
        limit: "50",
        search: "  an  ",
        sort: "createdAt:desc",
        status: "LOCKED",
        other: "x",
      },
      ["status"],
    );
    expect(query).toEqual({
      page: 3,
      limit: 50,
      search: "an",
      sort: "createdAt:desc",
      status: "LOCKED",
    });
  });

  it("drops values a hand-edited URL could use to break the API call", () => {
    const query = toListQuery({ page: "-2", limit: "1000", sort: "email;drop", search: "   " });
    expect(query).toEqual({ page: 1, limit: 15, search: undefined, sort: undefined });
  });

  it("ignores repeated params instead of picking one", () => {
    expect(toListQuery({ status: ["A", "B"] }, ["status"]).status).toBeUndefined();
  });
});
