import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";
import { MANDATORY_DISCLAIMER } from "../src/constants/validationMessages";

describe("App integration", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders mandatory disclaimer, accessible input, and empty state", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: /FileSure CIN & LLPIN Checker/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(MANDATORY_DISCLAIMER).length).toBeGreaterThanOrEqual(
      1,
    );
    expect(
      screen.getByLabelText(/Corporate identifiers \(one per line\)/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Validate and decode Indian CINs and LLPINs/i),
    ).toBeInTheDocument();
  });

  it("handles empty submission gracefully without crashing", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(
      screen.getByRole("button", { name: /Validate identifiers/i }),
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      /Enter at least one CIN or LLPIN to validate/i,
    );
  });

  it("validates mixed batch, renders summary and decoded results, and supports modal, search, copy, CSV export, and clear", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    const createObjectURL = vi.fn().mockReturnValue("blob:test-csv");
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, "createObjectURL", {
      value: createObjectURL,
      configurable: true,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      value: revokeObjectURL,
      configurable: true,
    });
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    render(<App />);

    const textarea = screen.getByLabelText(
      /Corporate identifiers \(one per line\)/i,
    );
    await user.type(
      textarea,
      "L17110MH1973PLC019786\nAAA-1234\nX17A10ZZ1973XYZ01978A",
    );
    await user.click(
      screen.getByRole("button", { name: /Validate identifiers/i }),
    );

    const summary = screen.getByRole("region", { name: /Validation summary/i });
    expect(within(summary).getByText("Total submitted").parentElement).toHaveTextContent("3");
    expect(within(summary).getByText("Valid").parentElement).toHaveTextContent("2");
    expect(within(summary).getByText("Invalid").parentElement).toHaveTextContent("1");
    expect(within(summary).getByText("Companies (CIN)").parentElement).toHaveTextContent("2");
    expect(within(summary).getByText("LLPs (LLPIN)").parentElement).toHaveTextContent("1");
    expect(
      within(summary).queryByText("Duplicates found"),
    ).not.toBeInTheDocument();

    expect(screen.getAllByText("Maharashtra").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Partial info").length).toBeGreaterThanOrEqual(1);

    await user.click(
      screen.getAllByRole("button", {
        name: /Inspect details for L17110MH1973PLC019786/i,
      })[0],
    );
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByLabelText("CIN structure breakdown")).toBeInTheDocument();
    expect(within(dialog).getAllByText("17110").length).toBeGreaterThanOrEqual(2);
    expect(within(dialog).getAllByText("019786").length).toBeGreaterThanOrEqual(2);
    await user.click(
      within(dialog).getByRole("button", { name: /Close detail dialog/i }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(
      screen.getAllByRole("button", {
        name: /Copy result for L17110MH1973PLC019786/i,
      })[0],
    );
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0][0]).toContain("L17110MH1973PLC019786");

    await user.click(screen.getByRole("button", { name: /Copy summary/i }));
    expect(writeText).toHaveBeenCalledTimes(2);

    await user.click(screen.getByRole("button", { name: /Export CSV/i }));
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:test-csv");

    await user.selectOptions(
      screen.getByLabelText(/Filter by validation status/i),
      "INVALID",
    );
    expect(screen.getByText(/Showing 1–1 of 1 matching/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Clear input/i }));
    expect(
      screen.getByText(/Validate and decode Indian CINs and LLPINs/i),
    ).toBeInTheDocument();
  });

  it("loads sample batch, validates all 7 entries, and closes modal on Escape", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(
      screen.getByRole("button", { name: /Load sample batch/i }),
    );

    const summary = screen.getByRole("region", { name: /Validation summary/i });
    expect(within(summary).getByText("Total submitted").parentElement).toHaveTextContent("7");
    expect(within(summary).getByText("Valid").parentElement).toHaveTextContent("4");
    expect(within(summary).getByText("Invalid").parentElement).toHaveTextContent("3");
    expect(within(summary).getByText("Unrecognised codes").parentElement).toHaveTextContent("1");
    expect(within(summary).getByText("Companies (CIN)").parentElement).toHaveTextContent("5");
    expect(within(summary).getByText("LLPs (LLPIN)").parentElement).toHaveTextContent("2");

    await user.click(
      screen.getAllByRole("button", {
        name: /Inspect details for L17110MH1973PLC019786/i,
      })[0],
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("uploads a multi-column CSV, switches header option, and triggers Excel and JSON exports", async () => {
    const user = userEvent.setup();
    const createObjectURL = vi.fn().mockReturnValue("blob:test-export");
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, "createObjectURL", {
      value: createObjectURL,
      configurable: true,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      value: revokeObjectURL,
      configurable: true,
    });
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    render(<App />);

    const fileInput = screen.getByLabelText(
      /Upload Excel, CSV, TSV, TXT, or JSON file/i,
    ) as HTMLInputElement;
    const csvFile = new File(
      [
        "Company,CIN\nAlpha Corp,L17110MH1973PLC019786\nBeta LLP,AAA-1234",
      ],
      "clients.csv",
      { type: "text/csv" },
    );

    await user.upload(fileInput, csvFile);

    const summary = await screen.findByRole("region", {
      name: /Validation summary/i,
    });
    expect(
      within(summary).getByText("Total submitted").parentElement,
    ).toHaveTextContent("2");
    expect(within(summary).getByText("Valid").parentElement).toHaveTextContent(
      "2",
    );
    expect(screen.getByText("clients.csv")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Export JSON/i }));
    await user.click(screen.getByRole("button", { name: /Export Excel/i }));
    expect(createObjectURL).toHaveBeenCalledTimes(2);
    expect(clickSpy).toHaveBeenCalledTimes(2);
  });

  it("enforces the 5,000 identifier limit cleanly", async () => {
    const user = userEvent.setup();
    render(<App />);

    const textarea = screen.getByLabelText(
      /Corporate identifiers \(one per line\)/i,
    ) as HTMLTextAreaElement;
    const oversized = Array.from({ length: 5001 }, () => "AAA-1234").join("\n");
    await user.click(textarea);
    await user.paste(oversized);
    await user.click(
      screen.getByRole("button", { name: /Validate identifiers/i }),
    );

    expect(screen.getByRole("alert")).toHaveTextContent(/5,000/);
  });

  it("supports clicking summary cards to filter and Ctrl+Enter to validate", async () => {
    const user = userEvent.setup();
    render(<App />);

    const textarea = screen.getByLabelText(
      /Corporate identifiers \(one per line\)/i,
    );
    await user.type(textarea, "L17110MH1973PLC019786\nAAA-12AB");
    await user.keyboard("{Control>}{Enter}{/Control}");

    const summary = screen.getByRole("region", { name: /Validation summary/i });
    const invalidCard = within(summary)
      .getByText("Invalid")
      .closest("button") as HTMLButtonElement;
    await user.click(invalidCard);

    expect(screen.getByText(/Exporting 1 filtered/i)).toBeInTheDocument();
    expect(screen.getByText(/Showing 1–1 of 1 matching/i)).toBeInTheDocument();

    const totalCard = within(summary)
      .getByText("Total submitted")
      .closest("button") as HTMLButtonElement;
    await user.click(totalCard);

    expect(screen.queryByText(/Exporting 1 filtered/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Showing 1–2 of 2 matching/i)).toBeInTheDocument();
  });

  it("provides deterministic external company lookup links only for eligible identifiers", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);

    render(<App />);

    const textarea = screen.getByLabelText(
      /Corporate identifiers \(one per line\)/i,
    );
    await user.type(textarea, "L17110MH1973PLC019786\nAAA-12AB");
    await user.click(
      screen.getByRole("button", { name: /Validate identifiers/i }),
    );

    const profileLinks = screen.getAllByRole("link", {
      name: /Open external company profile for L17110MH1973PLC019786/i,
    });
    expect(profileLinks[0]).toHaveAttribute(
      "href",
      "https://www.tofler.in/company/L17110MH1973PLC019786",
    );
    expect(
      screen.queryByRole("link", {
        name: /Open external company profile for AAA-12AB/i,
      }),
    ).not.toBeInTheDocument();

    await user.click(
      screen.getAllByRole("button", {
        name: /Inspect details for L17110MH1973PLC019786/i,
      })[0],
    );
    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByRole("link", { name: /Company profile/i }),
    ).toHaveAttribute(
      "href",
      "https://www.tofler.in/company/L17110MH1973PLC019786",
    );
    expect(
      within(dialog).getByRole("link", { name: /Find official website/i }),
    ).toHaveAttribute(
      "href",
      "https://www.google.com/search?udm=14&q=%22L17110MH1973PLC019786%22",
    );

    await user.click(
      within(dialog).getByRole("button", { name: /Copy ID & open MCA/i }),
    );
    expect(openSpy).toHaveBeenCalledWith(
      "https://www.mca.gov.in/content/mca/global/en/mca/master-data/MDS.html",
      "_blank",
      "noopener,noreferrer",
    );
    expect(writeText).toHaveBeenCalledWith("L17110MH1973PLC019786");

    await user.click(
      within(dialog).getByRole("button", { name: /Close detail dialog/i }),
    );
    await user.click(
      screen.getAllByRole("button", {
        name: /Inspect details for AAA-12AB/i,
      })[0],
    );
    const invalidDialog = screen.getByRole("dialog");
    expect(
      within(invalidDialog).queryByRole("link", { name: /Company profile/i }),
    ).not.toBeInTheDocument();
  });

  it("collapses duplicate entries into a single row and displays the Duplicates found KPI only when duplicates exist", async () => {
    const user = userEvent.setup();
    render(<App />);

    const textarea = screen.getByLabelText(
      /Corporate identifiers \(one per line\)/i,
    );
    await user.type(
      textarea,
      "L17110MH1973PLC019786\nAAA-1234\n  l17110mh1973plc019786  ",
    );
    await user.click(
      screen.getByRole("button", { name: /Validate identifiers/i }),
    );

    const summary = screen.getByRole("region", { name: /Validation summary/i });
    expect(
      within(summary).getByText("Total unique").parentElement,
    ).toHaveTextContent("2");
    expect(
      within(summary).getByText("Duplicates found").parentElement,
    ).toHaveTextContent("1");
    expect(within(summary).getByText("Valid").parentElement).toHaveTextContent(
      "2",
    );
    expect(
      screen.getAllByText(/Duplicate ×2/i).length,
    ).toBeGreaterThanOrEqual(1);

    const dupCard = within(summary)
      .getByText("Duplicates found")
      .closest("button") as HTMLButtonElement;
    await user.click(dupCard);

    expect(screen.getByText(/Showing 1–1 of 1 matching/i)).toBeInTheDocument();
  });
});
