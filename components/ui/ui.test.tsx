import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { BoardCards } from "./BoardCards";
import { Card, DisclosureCard } from "./Card";
import { Chip } from "./Chip";
import { Segmented } from "./Segmented";
import { StatTile } from "./StatTile";

describe("shared reading-page UI primitives", () => {
  it("renders StatTile with label, value, and optional subtitle", () => {
    render(<StatTile label="Raise" value="40.2%" sub="533 combos" dotColor="#d3a24a" />);
    expect(screen.getByText("Raise")).toBeInTheDocument();
    expect(screen.getByText("40.2%")).toBeInTheDocument();
    expect(screen.getByText("533 combos")).toBeInTheDocument();
  });

  it("renders Chip as a link, button, or static badge without monospace styling", () => {
    const onClick = vi.fn();
    render(
      <>
        <Chip href="/ranges/mtt/20bb/btn-open">20bb</Chip>
        <Chip href="#icm">ICM</Chip>
        <Chip onClick={onClick} active>
          100bb
        </Chip>
        <Chip>KJo 55%</Chip>
      </>,
    );
    expect(screen.getByRole("link", { name: "20bb" })).toHaveAttribute("href", "/ranges/mtt/20bb/btn-open");
    expect(screen.getByRole("link", { name: "ICM" })).toHaveAttribute("href", "#icm");
    const button = screen.getByRole("button", { name: "100bb" });
    expect(button).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText("KJo 55%").className).not.toContain("font-mono");
  });

  it("switches Segmented tabs and updates aria-selected", () => {
    const onChange = vi.fn();
    render(
      <Segmented
        ariaLabel="Format"
        value="mtt"
        onChange={onChange}
        options={[
          { value: "mtt", label: "MTT" },
          { value: "cash-6max", label: "6-Max Cash" },
        ]}
      />,
    );
    expect(screen.getByRole("tab", { name: "MTT" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("tab", { name: "6-Max Cash" }));
    expect(onChange).toHaveBeenCalledWith("cash-6max");
  });

  it("renders BoardCards with suit symbols and data-card attributes", () => {
    const { container } = render(<BoardCards cards={["Ks", "7d", "2c"]} size="md" />);
    const cards = [...container.querySelectorAll("[data-card]")].map((el) => el.getAttribute("data-card"));
    expect(cards).toEqual(["Ks", "7d", "2c"]);
    expect(container.textContent).toContain("K♠7♦2♣");
  });

  it("renders Card and DisclosureCard with native details markup", () => {
    render(
      <>
        <Card>
          <p>Inside card</p>
        </Card>
        <DisclosureCard title="More details">
          <p>Hidden until opened</p>
        </DisclosureCard>
      </>,
    );
    expect(screen.getByText("Inside card")).toBeInTheDocument();
    expect(screen.getByText("More details")).toBeInTheDocument();
    expect(screen.getByText("Hidden until opened")).toBeInTheDocument();
  });
});
