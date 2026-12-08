// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KartPartGroup } from "./KartPartGroup";
import { COLOUR_LIST, PROPOSED_GROUPS } from "./config";

afterEach(() => {
  cleanup();
});

const bodyGroup = PROPOSED_GROUPS.find(({ id }) => id === "body")!;

describe("KartPartGroup", () => {
  it("renders the padded group number, label, and selected colour name", () => {
    const { container } = render(
      <KartPartGroup
        index={9}
        group={bodyGroup}
        selectedColourId={4}
        showPremium={true}
        onView={vi.fn()}
        onSelect={vi.fn()}
      />,
    );

    expect(container.querySelector(".group-number")).toHaveTextContent("10");
    expect(container.querySelector(".brand-text")).toHaveTextContent("Body");
    expect(container.querySelector(".selected-color")).toHaveTextContent(
      "White",
    );
  });

  it("shows only free colours and the default option when premium colours are hidden", () => {
    render(
      <KartPartGroup
        index={0}
        group={bodyGroup}
        selectedColourId={null}
        showPremium={false}
        onView={vi.fn()}
        onSelect={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Body: Default" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Body: Black" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Body: Light Grey" }),
    ).not.toBeInTheDocument();
  });

  it("includes premium colours when showPremium is enabled", () => {
    render(
      <KartPartGroup
        index={0}
        group={bodyGroup}
        selectedColourId={null}
        showPremium={true}
        onView={vi.fn()}
        onSelect={vi.fn()}
      />,
    );

    const black = screen.getByRole("button", { name: "Body: Black" });
    const lightGrey = screen.getByRole("button", { name: "Body: Light Grey" });

    expect(black).toHaveAttribute("title", "Black [Premium]");
    expect(lightGrey).toHaveAttribute("title", "Light Grey [Premium]");
    expect(black).toContainHTML('<span class="swatch-premium">$</span>');
  });

  it("keeps a selected premium colour visible and marks it selected", () => {
    render(
      <KartPartGroup
        index={0}
        group={bodyGroup}
        selectedColourId={0}
        showPremium={false}
        onView={vi.fn()}
        onSelect={vi.fn()}
      />,
    );

    const black = screen.getByRole("button", { name: "Body: Black" });

    expect(black).toHaveAttribute("aria-pressed", "true");
    expect(black).toContainHTML(
      '<span class="swatch-check" aria-hidden="true">✓</span>',
    );
    expect(screen.getByText("Black")).toBeInTheDocument();
    expect(screen.getByText("$")).toBeInTheDocument();
  });

  it("calls onView with a copy of the configured view angle", () => {
    const onView = vi.fn();

    render(
      <KartPartGroup
        index={0}
        group={bodyGroup}
        selectedColourId={null}
        showPremium={true}
        onView={onView}
        onSelect={vi.fn()}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "View Body parts in model" }),
    );

    expect(onView).toHaveBeenCalledWith(bodyGroup.viewAngle);
  });

  it("calls onSelect with the swatch colour id, including Default", () => {
    const onSelect = vi.fn();

    render(
      <KartPartGroup
        index={0}
        group={bodyGroup}
        selectedColourId={null}
        showPremium={true}
        onView={vi.fn()}
        onSelect={onSelect}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Body: Black" }));
    expect(onSelect).toHaveBeenLastCalledWith(0);

    fireEvent.click(screen.getByRole("button", { name: "Body: Default" }));
    expect(onSelect).toHaveBeenLastCalledWith(null);
  });

  it("applies swatch CSS variables and contrast text for coloured swatches", () => {
    render(
      <KartPartGroup
        index={0}
        group={bodyGroup}
        selectedColourId={null}
        showPremium={true}
        onView={vi.fn()}
        onSelect={vi.fn()}
      />,
    );

    const black = COLOUR_LIST.find(({ id }) => id === 0)!;
    const blackSwatch = screen.getByRole("button", { name: "Body: Black" });

    expect(blackSwatch).toHaveStyle({
      "--swatch-color": black.hex,
      "--swatch-check-colour": "#ffffff",
    });
  });
});
