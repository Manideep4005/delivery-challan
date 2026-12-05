import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  ImageRun,
  PageBreak,
  PageNumber,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";

import type { Challan, CompanySettings, Tanker } from "../types/challan.types";

import {
  calculateChallanTotals,
  calculateTankerTotals,
  formatQuantity,
} from "./calculations";

const PAGE_WIDTH = 11906;
const CONTENT_WIDTH = 10400;

const thinBorder = {
  style: BorderStyle.SINGLE,
  size: 5,
  color: "333333",
};

const noBorder = {
  style: BorderStyle.NONE,
  size: 0,
  color: "FFFFFF",
};

const cellMargins = {
  top: 65,
  bottom: 65,
  left: 65,
  right: 65,
};

function dateDDMMYYYY(value: string): string {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${day}/${month}/${date.getFullYear()}`;
}

function text(
  value: string,
  options: {
    bold?: boolean;
    size?: number;
    color?: string;
  } = {},
): TextRun {
  return new TextRun({
    text: value,
    bold: options.bold ?? false,
    size: options.size ?? 17,
    color: options.color ?? "111111",
    font: "Calibri",
  });
}

function paragraph(
  value: string,
  options: {
    bold?: boolean;
    size?: number;
    alignment?: (typeof AlignmentType)[keyof typeof AlignmentType];
    before?: number;
    after?: number;
  } = {},
): Paragraph {
  return new Paragraph({
    alignment: options.alignment ?? AlignmentType.LEFT,
    spacing: {
      before: options.before ?? 0,
      after: options.after ?? 65,
    },
    children: [
      text(value, {
        bold: options.bold,
        size: options.size,
      }),
    ],
  });
}

function makeCell(
  value: string,
  options: {
    bold?: boolean;
    fill?: string;
    size?: number;
    alignment?: (typeof AlignmentType)[keyof typeof AlignmentType];
  } = {},
): TableCell {
  return new TableCell({
    width: { size: 1, type: WidthType.AUTO },
    margins: cellMargins,
    shading: options.fill
      ? {
          type: ShadingType.CLEAR,
          fill: options.fill,
          color: "auto",
        }
      : undefined,
    borders: {
      top: thinBorder,
      bottom: thinBorder,
      left: thinBorder,
      right: thinBorder,
    },
    verticalAlign: "center",
    children: [
      new Paragraph({
        alignment: options.alignment ?? AlignmentType.CENTER,
        spacing: { before: 0, after: 0 },
        children: [
          text(value, {
            bold: options.bold,
            size: options.size ?? 16,
          }),
        ],
      }),
    ],
  });
}

function makeTable(
  headers: string[],
  rows: string[][],
  widths: number[],
): Table {
  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map((header) =>
      makeCell(header, {
        bold: true,
        fill: "E9E9E9",
        size: 15,
      }),
    ),
  });

  const dataRows = rows.map(
    (row) =>
      new TableRow({
        cantSplit: true,
        children: row.map((value) => makeCell(value)),
      }),
  );

  return new Table({
    width: {
      size: CONTENT_WIDTH,
      type: WidthType.DXA,
    },
    columnWidths: widths,
    rows: [headerRow, ...dataRows],
    borders: {
      top: thinBorder,
      bottom: thinBorder,
      left: thinBorder,
      right: thinBorder,
      insideHorizontal: thinBorder,
      insideVertical: thinBorder,
    },
  });
}

function makeTankerDetailTable(tanker: Tanker): Table {
  const capacity = Number(tanker.capacityKL) || 0;

  const rows = tanker.entries.map((entry, index) => [
    String(index + 1),
    `${tanker.item} (${formatQuantity(capacity * 1000)} Lts)`,
    tanker.tankerNumber.replace(/\s+/g, ""),
    String(entry.trips),
    entry.location,
    dateDDMMYYYY(entry.deliveryDate),
    entry.voucherNumbers || "",
  ]);

  return makeTable(
    [
      "S.NO",
      "ITEM",
      "Tanker No",
      "Trips",
      "Location",
      "DELIVERY DATE",
      "Voucher NO",
    ],
    rows,
    [650, 1750, 1550, 700, 1750, 1750, 2250],
  );
}

function makeTankerSummaryTable(tanker: Tanker): Table {
  const totals = calculateTankerTotals(tanker);
  const capacity = Number(tanker.capacityKL) || 0;

  return makeTable(
    ["S.NO", "Tanker No", "Trips", "QTY"],
    [
      [
        "1",
        `${tanker.tankerNumber.replace(/\s+/g, "")} (${formatQuantity(capacity)}KL)`,
        String(totals.trips),
        formatQuantity(totals.quantity),
      ],
    ],
    [1600, 3900, 2200, 2700],
  );
}

function makeGrandSummaryTable(challan: Challan): Table {
  const rows = challan.tankers.map((tanker, index) => {
    const totals = calculateTankerTotals(tanker);
    const capacity = Number(tanker.capacityKL) || 0;

    return [
      String(index + 1),
      `${tanker.tankerNumber.replace(/\s+/g, "")} (${formatQuantity(capacity)}KL)`,
      String(totals.trips),
      formatQuantity(totals.quantity),
    ];
  });

  const grand = calculateChallanTotals(challan);

  rows.push(["", "Total", String(grand.trips), formatQuantity(grand.quantity)]);

  return makeTable(
    ["S.NO", "Tanker No", "Trips", "QTY"],
    rows,
    [1600, 3900, 2200, 2700],
  );
}

function makeSignatureTable(): Table {
  const labels = ["Prepared By", "Checked By", "Verified By", "Approved By"];

  const header = new TableRow({
    tableHeader: true,
    children: labels.map((label) =>
      makeCell(label, {
        bold: true,
        fill: "E9E9E9",
        size: 18,
      }),
    ),
  });

  const blankArea = new TableRow({
    cantSplit: true,
    height: {
      value: 2600,
      rule: "atLeast",
    },
    children: labels.map(
      () =>
        new TableCell({
          borders: {
            top: thinBorder,
            bottom: thinBorder,
            left: thinBorder,
            right: thinBorder,
          },
          children: [new Paragraph({ text: "" })],
        }),
    ),
  });

  return new Table({
    width: {
      size: CONTENT_WIDTH,
      type: WidthType.DXA,
    },
    columnWidths: [2600, 2600, 2600, 2600],
    rows: [header, blankArea],
  });
}

async function loadLogo(logoUrl?: string): Promise<Uint8Array | null> {
  if (!logoUrl) return null;

  try {
    const response = await fetch(logoUrl);
    if (!response.ok) return null;

    return new Uint8Array(await response.arrayBuffer());
  } catch {
    console.warn("Could not load company logo:", logoUrl);
    return null;
  }
}

function makeHeader(company: CompanySettings, logo: Uint8Array | null): Header {
  const leftContent = logo
    ? [
        new Paragraph({
          alignment: AlignmentType.LEFT,
          spacing: { before: 0, after: 0 },
          children: [
            new ImageRun({
              data: logo,
              transformation: {
                width: 115,
                height: 55,
              },
            }),
          ],
        }),
      ]
    : [
        paragraph("ETERNAL", {
          bold: true,
          size: 22,
          alignment: AlignmentType.LEFT,
        }),
        paragraph("INFRA TECH", {
          size: 11,
          alignment: AlignmentType.LEFT,
        }),
      ];

  const rightContent = [
    paragraph(company.companyName.toUpperCase(), {
      bold: true,
      size: 18,
      alignment: AlignmentType.RIGHT,
      after: 35,
    }),
    paragraph(
      company.operatingAs ? `operating as ${company.operatingAs}` : "",
      {
        size: 15,
        alignment: AlignmentType.RIGHT,
        after: 35,
      },
    ),
    paragraph(company.certifications || "", {
      size: 12,
      alignment: AlignmentType.RIGHT,
      after: 0,
    }),
  ];

  const headerTable = new Table({
    width: {
      size: CONTENT_WIDTH,
      type: WidthType.DXA,
    },
    columnWidths: [3000, 7400],
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: 3000, type: WidthType.DXA },
            margins: {
              top: 50,
              bottom: 100,
              left: 0,
              right: 100,
            },
            borders: {
              top: noBorder,
              bottom: noBorder,
              left: noBorder,
              right: noBorder,
            },
            verticalAlign: "center",
            children: leftContent,
          }),
          new TableCell({
            width: { size: 7400, type: WidthType.DXA },
            margins: {
              top: 50,
              bottom: 100,
              left: 100,
              right: 0,
            },
            borders: {
              top: noBorder,
              bottom: noBorder,
              left: noBorder,
              right: noBorder,
            },
            verticalAlign: "center",
            children: rightContent,
          }),
        ],
      }),
    ],
  });

  // Separate divider: it no longer shares the logo's table border.
  const divider = new Paragraph({
    border: {
      bottom: {
        style: BorderStyle.SINGLE,
        size: 8,
        color: "333333",
        space: 1,
      },
    },
    spacing: {
      before: 0,
      after: 220,
    },
    children: [text("", { size: 2 })],
  });

  return new Header({
    children: [headerTable, divider],
  });
}

function makeFooter(company: CompanySettings): Footer {
  const office = company.registeredOffice || "";
  const registration = [
    company.cin && `CIN: ${company.cin}`,
    company.udyam && `Udyam MSME: ${company.udyam}`,
    company.startupIndia && `Startup India: ${company.startupIndia}`,
  ]
    .filter(Boolean)
    .join("  |  ");

  const footerLine = {
    style: BorderStyle.SINGLE,
    size: 5,
    color: "333333",
  };

  return new Footer({
    children: [
      new Paragraph({
        border: {
          top: footerLine,
        },
        spacing: { before: 100, after: 70 },
        children: [text("", { size: 5 })],
      }),
      paragraph(office, {
        size: 13,
        alignment: AlignmentType.CENTER,
        after: 25,
      }),
      paragraph(registration, {
        size: 12,
        alignment: AlignmentType.CENTER,
        after: 0,
      }),
    ],
  });
}

export async function generateChallanWordBlob(
  challan: Challan,
  company: CompanySettings,
): Promise<Blob> {
  const logo = await loadLogo(company.logoUrl);

  const children: (Paragraph | Table)[] = [];

  // Main document heading
  // Compact black title banner
  children.push(
    new Table({
      alignment: AlignmentType.CENTER,
      width: {
        size: 3300,
        type: WidthType.DXA,
      },
      columnWidths: [3300],
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: {
                size: 3300,
                type: WidthType.DXA,
              },
              shading: {
                type: ShadingType.CLEAR,
                fill: "000000",
                color: "000000",
              },
              margins: {
                top: 65,
                bottom: 65,
                left: 100,
                right: 100,
              },
              borders: {
                top: noBorder,
                bottom: noBorder,
                left: noBorder,
                right: noBorder,
              },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: {
                    before: 0,
                    after: 0,
                  },
                  children: [
                    text("DELIVERY CHALLAN", {
                      bold: true,
                      size: 26,
                      color: "FFFFFF",
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
      borders: {
        top: noBorder,
        bottom: noBorder,
        left: noBorder,
        right: noBorder,
      },
    }),
    new Paragraph({
      spacing: {
        after: 180,
      },
      children: [text("", { size: 2 })],
    }),
  );

  // DC date and number aligned to the right
  children.push(
    paragraph(`Date: ${dateDDMMYYYY(challan.challanDate)}`, {
      bold: true,
      size: 19,
      alignment: AlignmentType.RIGHT,
      after: 35,
    }),
    paragraph(`DC NO: ${challan.dcNumber}`, {
      bold: true,
      size: 19,
      alignment: AlignmentType.RIGHT,
      after: 350,
    }),
  );

  // Customer address block
  children.push(
    paragraph("To,", {
      bold: true,
      size: 19,
      after: 100,
    }),
    paragraph(`${challan.customerName},`, {
      size: 19,
      after: 35,
    }),
    ...challan.customerAddress
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) =>
        paragraph(line, {
          size: 19,
          after: 35,
        }),
      ),
    paragraph(`GSTN: ${challan.gstNumber || ""}`, {
      size: 19,
      after: 350,
    }),
  );

  // Individual tanker sections
  challan.tankers.forEach((tanker, index) => {
    children.push(
      paragraph(`Tanker No : ${tanker.tankerNumber}`, {
        bold: true,
        size: 23,
        alignment: AlignmentType.CENTER,
        before: 250,
        after: 150,
      }),
    );

    children.push(makeTankerDetailTable(tanker));

    children.push(
      new Paragraph({
        spacing: { before: 150, after: 100 },
        children: [text("", { size: 5 })],
      }),
    );

    children.push(makeTankerSummaryTable(tanker));

    children.push(
      new Paragraph({
        spacing: { before: 200, after: 100 },
        children: [text("", { size: 5 })],
      }),
    );
  });

  // Consolidated summary starts on its own page, as in the reference
  children.push(
    new Paragraph({
      children: [new PageBreak()],
    }),
  );

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 300, after: 350 },
      children: [
        text("DELIVERY CHALLAN SUMMARY", {
          bold: true,
          size: 25,
        }),
      ],
    }),
    makeGrandSummaryTable(challan),
  );

  // Large signature boxes
  children.push(
    new Paragraph({
      spacing: { before: 550, after: 150 },
      children: [text("", { size: 5 })],
    }),
    makeSignatureTable(),
  );

  const doc = new Document({
    creator: company.companyName,
    title: `Delivery Challan ${challan.dcNumber}`,
    description: "Delivery Challan Document",
    sections: [
      {
        properties: {
          page: {
            size: {
              width: PAGE_WIDTH,
              height: 16838,
            },
            margin: {
              top: 1450,
              bottom: 1100,
              left: 750,
              right: 750,
              header: 400,
              footer: 400,
            },
          },
        },
        headers: {
          default: makeHeader(company, logo),
        },
        footers: {
          default: makeFooter(company),
        },
        children,
      },
    ],
  });

  return await Packer.toBlob(doc);
}
export async function exportChallanWord(
  challan: Challan,
  company: CompanySettings,
): Promise<void> {
  const blob = await generateChallanWordBlob(challan, company);

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `DC-${challan.dcNumber}.docx`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
