import { expect, test } from "vitest";
import { render } from "vitest-browser-lit";
import { html } from "lit";
import "../src/ilw-card";

const content = html`
    <ilw-card>
        <h3>Plain Card</h3>
        <p>A minimal card with a <a href="#">link to something</a>.</p>
    </ilw-card>
`;

test("renders slotted heading", async () => {
    const screen = render(content);
    const element = screen.getByText("Plain Card");
    await expect.element(element).toBeInTheDocument();
});

test("renders slotted paragraph", async () => {
    let screen = render(content);
    const element = screen.getByText("A minimal card");
    await expect.element(element).toBeInTheDocument();
});

const clickable = html`
    <ilw-card clickable>
        <h3><a href="#destination"><span>Destination</span></a></h3>
        <p>Selectable text</p>
    </ilw-card>
`;

test("selecting text does not follow the card link", async () => {
    const screen = render(clickable);
    const text = screen.getByText("Selectable text").element() as HTMLElement;
    const link = screen.getByRole("link");
    await expect.element(link).toBeInTheDocument();
    let clicks = 0;
    link.element().addEventListener("click", (event) => {
        event.preventDefault();
        clicks++;
    });

    const selection = window.getSelection()!;
    selection.selectAllChildren(text);
    try {
        text.click();
        expect(clicks).toBe(0);
    } finally {
        selection.removeAllRanges();
    }

    text.click();
    expect(clicks).toBe(1);
});

test("a modified click on nested link content is not forwarded again", async () => {
    const screen = render(clickable);
    const link = screen.getByRole("link");
    await expect.element(link).toBeInTheDocument();
    const clicks: boolean[] = [];
    link.element().addEventListener("click", (event) => {
        event.preventDefault();
        clicks.push((event as MouseEvent).ctrlKey);
    });

    screen.getByText("Destination").element().dispatchEvent(
        new MouseEvent("click", { bubbles: true, composed: true, ctrlKey: true }),
    );
    expect(clicks).toEqual([true]);
});
