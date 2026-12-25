import { useState } from "react";
import { createPortal } from "react-dom";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { getTransactions } from "../api/transactions";

const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD

// Monday to Sunday of the week that contains this day
const weekRange = (day) => {
  const start = new Date(`${day}T00:00:00Z`);
  start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 6);
  return [start.toISOString().slice(0, 10), end.toISOString().slice(0, 10)];
};

// The PDF's built-in font has no ₹ symbol, so "Rs." is used
const rupees = (value) =>
  `Rs. ${value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function ExportPdf() {
  const [open, setOpen] = useState(false);
  const [period, setPeriod] = useState("month");
  const [week, setWeek] = useState(today());
  const [month, setMonth] = useState(today().slice(0, 7));
  const [year, setYear] = useState(today().slice(0, 4));
  const [type, setType] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const download = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      let inPeriod = () => true;
      let label = "All transactions";

      if (period === "week") {
        const [from, to] = weekRange(week);
        inPeriod = (day) => day >= from && day <= to;
        label = `Week ${from} to ${to}`;
      } else if (period === "month") {
        inPeriod = (day) => day.startsWith(month);
        label = `Month ${month}`;
      } else if (period === "year") {
        inPeriod = (day) => day.startsWith(year);
        label = `Year ${year}`;
      }

      const rows = (await getTransactions())
        .map((item) => ({ ...item, day: item.created_at.slice(0, 10) }))
        .filter((item) => inPeriod(item.day))
        .filter((item) => !type || item.transaction_type === type)
        .sort((a, b) => a.day.localeCompare(b.day));

      if (rows.length === 0) {
        setError("No transactions for this choice.");
        return;
      }

      const total = (kind) =>
        rows
          .filter((item) => item.transaction_type === kind)
          .reduce((sum, item) => sum + Number(item.amount), 0);

      const doc = new jsPDF();
      doc.setFontSize(18);
      doc.text("Money & Monkey Report", 14, 18);
      doc.setFontSize(11);
      doc.text(`${label} | Type: ${type || "all"}`, 14, 26);
      doc.text(
        `Income: ${rupees(total("income"))}   Expense: ${rupees(
          total("expense")
        )}   Net: ${rupees(total("income") - total("expense"))}`,
        14,
        33
      );

      autoTable(doc, {
        startY: 39,
        head: [["Date", "Name", "Type", "Amount", "Remarks"]],
        body: rows.map((item) => [
          item.day,
          item.transaction_name,
          item.transaction_type,
          rupees(Number(item.amount)),
          item.description || "-",
        ]),
        headStyles: { fillColor: [36, 67, 49] },
        styles: { fontSize: 9 },
        columnStyles: { 0: { cellWidth: 24 }, 3: { halign: "right" } },
      });

      doc.save(`money-monkey-${label.toLowerCase().replaceAll(" ", "-")}.pdf`);
      setOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" className="nav-add-button" onClick={() => setOpen(true)}>
        Export PDF
      </button>

      {/* Drawn on the page body so sidebar styles don't affect it */}
      {open &&
        createPortal(
          <div className="transaction-modal-backdrop">
            <section className="transaction-container">
              <div className="transaction-modal-heading">
                <h2>Export PDF</h2>
                <button type="button" className="transaction-modal-close"
                  onClick={() => setOpen(false)} aria-label="Close">
                  ×
                </button>
              </div>

              <form className="transaction-form" onSubmit={download}>
                <label className="transaction-field">
                  <span>Report</span>
                  <select value={period} onChange={(e) => setPeriod(e.target.value)}>
                    <option value="week">Weekly</option>
                    <option value="month">Monthly</option>
                    <option value="year">Yearly</option>
                    <option value="all">All</option>
                  </select>
                </label>

                <label className="transaction-field">
                  <span>Type</span>
                  <select value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="">All</option>
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                  </select>
                </label>

                {period === "week" && (
                  <label className="transaction-field transaction-field-wide">
                    <span>Any day in the week</span>
                    <input type="date" value={week} required
                      onChange={(e) => setWeek(e.target.value)} />
                  </label>
                )}

                {period === "month" && (
                  <label className="transaction-field transaction-field-wide">
                    <span>Month</span>
                    <input type="month" value={month} required
                      onChange={(e) => setMonth(e.target.value)} />
                  </label>
                )}

                {period === "year" && (
                  <label className="transaction-field transaction-field-wide">
                    <span>Year</span>
                    <input type="number" min="2000" max="2100" value={year}
                      required onChange={(e) => setYear(e.target.value)} />
                  </label>
                )}

                {error && <p className="error-message" role="alert">{error}</p>}

                <div className="transaction-form-actions">
                  <button type="submit" className="transaction-submit-button" disabled={busy}>
                    {busy ? "Preparing..." : "Download PDF"}
                  </button>
                </div>
              </form>
            </section>
          </div>,
          document.body
        )}
    </>
  );
}

export default ExportPdf;