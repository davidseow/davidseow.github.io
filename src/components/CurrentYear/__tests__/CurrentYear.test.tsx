/** @jest-environment-options {"customExportConditions": ["node"]} */
import React from "react";
import { act } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { useStaticQuery } from "gatsby";
import CurrentYear from "../CurrentYear";

describe("CurrentYear", () => {
  afterEach(() => jest.useRealTimers());

  it("should move on from the build year without a hydration mismatch", () => {
    (useStaticQuery as jest.Mock).mockReturnValue({
      site: { buildTime: "2026" },
    });
    jest.useFakeTimers({ now: new Date("2027-06-01") });

    const container = document.createElement("div");
    container.innerHTML = renderToString(<CurrentYear />);
    expect(container.textContent).toBe("2026");

    const onRecoverableError = jest.fn();
    act(() => {
      hydrateRoot(container, <CurrentYear />, { onRecoverableError });
    });

    expect(container.textContent).toBe("2027");
    expect(onRecoverableError).not.toHaveBeenCalled();
  });
});
