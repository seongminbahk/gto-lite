import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { BoardPicker } from "./BoardPicker";

describe("BoardPicker", () => {
  it("shows the given title/count and disables confirm until count cards are picked", () => {
    const onConfirm = vi.fn();
    render(<BoardPicker count={3} title="Pick the 3 flop cards" confirmLabel="Solve flop" onConfirm={onConfirm} />);

    expect(screen.getByText("Pick the 3 flop cards (0/3).")).toBeInTheDocument();
    const confirmButton = screen.getByRole("button", { name: "Solve flop" });
    expect(confirmButton).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "As" }));
    fireEvent.click(screen.getByRole("button", { name: "Kd" }));
    expect(confirmButton).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Qh" }));

    expect(confirmButton).not.toBeDisabled();
    fireEvent.click(confirmButton);
    expect(onConfirm).toHaveBeenCalledWith(["As", "Kd", "Qh"]);
  });

  it("count=1 enables confirm after a single pick (turn card)", () => {
    const onConfirm = vi.fn();
    render(<BoardPicker count={1} title="Pick the turn card" confirmLabel="Solve turn" onConfirm={onConfirm} />);

    fireEvent.click(screen.getByRole("button", { name: "7c" }));
    fireEvent.click(screen.getByRole("button", { name: "Solve turn" }));
    expect(onConfirm).toHaveBeenCalledWith(["7c"]);
  });

  it("excludedCards are disabled and never selectable", () => {
    render(
      <BoardPicker
        count={1}
        excludedCards={["As", "Kd", "Qh"]}
        title="Pick the turn card"
        confirmLabel="Solve turn"
        onConfirm={() => {}}
      />,
    );

    const excludedButton = screen.getByRole("button", { name: "As" });
    expect(excludedButton).toBeDisabled();
    fireEvent.click(excludedButton);
    expect(screen.getByText("Pick the turn card (0/1).")).toBeInTheDocument();
  });

  it("the preview strip fills as cards are picked and empties again when a pick is undone", () => {
    render(<BoardPicker count={2} title="Pick the 2 cards" confirmLabel="Solve" onConfirm={() => {}} />);
    const previewSlots = () => screen.getByTestId("card-preview-strip").querySelectorAll("[data-card]");

    expect(previewSlots()).toHaveLength(0); // nothing picked yet, both slots are empty placeholders

    fireEvent.click(screen.getByRole("button", { name: "As" }));
    expect(previewSlots()).toHaveLength(1);
    expect(previewSlots()[0]).toHaveAttribute("data-card", "As");

    fireEvent.click(screen.getByRole("button", { name: "Kd" }));
    expect(previewSlots()).toHaveLength(2);

    // Re-clicking an already-picked card toggles it back off.
    fireEvent.click(screen.getByRole("button", { name: "As" }));
    expect(previewSlots()).toHaveLength(1);
    expect(previewSlots()[0]).toHaveAttribute("data-card", "Kd");
  });
  it("lays the deck out seven across on a phone, each suit on its own pair of rows, and thirteen across from sm up", () => {
    render(<BoardPicker count={3} title="Pick the 3 flop cards" confirmLabel="Solve flop" onConfirm={() => {}} />);
    const grid = screen.getByTestId("board-picker-grid");
    expect(grid).toHaveClass("grid-cols-7", "sm:grid-cols-13");
    // 13 cards and one phone-only blank per suit, so each suit starts a new row of seven.
    const cells = Array.from(grid.children);
    expect(cells).toHaveLength(56);
    expect(cells.map((c, i) => (i % 14 === 13 ? c.getAttribute("aria-hidden") : c.getAttribute("aria-label"))).filter((_, i) => i % 7 === 0)).toEqual([
      "As", "7s", "Ah", "7h", "Ad", "7d", "Ac", "7c",
    ]);
    expect(cells.filter((c) => c.tagName === "SPAN").every((c) => c.classList.contains("sm:hidden"))).toBe(true);
  });
});
