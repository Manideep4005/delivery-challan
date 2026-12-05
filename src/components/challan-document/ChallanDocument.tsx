import type { Challan, CompanySettings } from "../../types/challan.types";
import {
  calculateChallanTotals,
  calculateTankerTotals,
  formatQuantity,
} from "../../utils/calculations";
import { formatDate } from "../../utils/date";

interface Props {
  challan: Challan;
  company: CompanySettings;
}

export default function ChallanDocument({ challan, company }: Props) {
  const totals = calculateChallanTotals(challan);

  return (
    <article className="challan-paper mx-auto bg-white text-slate-900">
      <header className="challan-company-header">
        {company.logoUrl && (
          <img
            src={company.logoUrl}
            alt="Company logo"
            className="challan-logo"
          />
        )}

        <div className="challan-company-name">
          <h1>{company.companyName}</h1>
          {company.operatingAs && <h2>Operating as {company.operatingAs}</h2>}
          {company.certifications && <p>{company.certifications}</p>}
          {company.registeredOffice && <p>{company.registeredOffice}</p>}
          <p>
            {[
              company.cin && `CIN: ${company.cin}`,
              company.udyam && `UDYAM: ${company.udyam}`,
              company.startupIndia && `Startup India: ${company.startupIndia}`,
            ]
              .filter(Boolean)
              .join(" | ")}
          </p>
        </div>
      </header>

      <div className="challan-document-title">DELIVERY CHALLAN</div>

      <section className="challan-meta-grid">
        <div>
          <strong>DC Number:</strong> {challan.dcNumber}
        </div>
        <div>
          <strong>Challan Date:</strong> {formatDate(challan.challanDate)}
        </div>
      </section>

      <section className="challan-customer">
        <h3>Customer Details</h3>
        <p>
          <strong>Name:</strong> {challan.customerName}
        </p>
        <p>
          <strong>Address:</strong> {challan.customerAddress}
        </p>
        <p>
          <strong>GSTN:</strong> {challan.gstNumber || "—"}
        </p>
      </section>

      {challan.tankers.map((tanker, index) => {
        const tankerTotals = calculateTankerTotals(tanker);

        return (
          <section className="challan-tanker-section" key={tanker.id ?? index}>
            <div className="challan-tanker-heading">
              <h3>
                Tanker {index + 1}: {tanker.tankerNumber}
              </h3>
              <span>
                Capacity: {formatQuantity(Number(tanker.capacityKL))} KL
              </span>
            </div>

            <table className="challan-table">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Item</th>
                  <th>Trips</th>
                  <th>Delivery Location</th>
                  <th>Delivery Date</th>
                  <th>Voucher Number(s)</th>
                  <th>Quantity (KL)</th>
                </tr>
              </thead>
              <tbody>
                {tanker.entries.map((entry, entryIndex) => (
                  <tr key={entry.id ?? entryIndex}>
                    <td>{entryIndex + 1}</td>
                    <td>{tanker.item}</td>
                    <td>{entry.trips}</td>
                    <td>{entry.location}</td>
                    <td>{formatDate(entry.deliveryDate)}</td>
                    <td>{entry.voucherNumbers || "—"}</td>
                    <td>
                      {formatQuantity(entry.trips * Number(tanker.capacityKL))}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={2}>Tanker Total</td>
                  <td>{tankerTotals.trips}</td>
                  <td colSpan={3}></td>
                  <td>{formatQuantity(tankerTotals.quantity)}</td>
                </tr>
              </tfoot>
            </table>
          </section>
        );
      })}

      <section className="challan-grand-total">
        <h3>Grand Total</h3>
        <div>
          <strong>Total Tankers:</strong> {totals.tankers}
        </div>
        <div>
          <strong>Total Trips:</strong> {totals.trips}
        </div>
        <div>
          <strong>Total Quantity:</strong> {formatQuantity(totals.quantity)} KL
        </div>
      </section>

      <section className="challan-signatures">
        {["Prepared By", "Checked By", "Verified By", "Approved By"].map(
          (label) => (
            <div key={label}>
              <div className="challan-signature-line" />
              <strong>{label}</strong>
            </div>
          ),
        )}
      </section>
    </article>
  );
}
