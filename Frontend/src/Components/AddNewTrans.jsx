import { useEffect, useState } from "react";

import { addTransaction, updateTransaction } from "../api/transactions";

// Works out + - * /, doing * and / first. NaN if the text isn't valid
const sumAmount = (text) => {
  const sum = String(text).replace(/\s/g, "");
  if (!/^\d+(\.\d+)?([+\-*/]\d+(\.\d+)?)*$/.test(sum)) return NaN;

  const total = sum.match(/[+-]?[^+-]+/g).reduce((result, term) => {
    const [first, ...rest] = term.replace(/^[+-]/, "").split(/([*/])/);
    let value = Number(first);
    for (let i = 0; i < rest.length; i += 2) {
      const next = Number(rest[i + 1]);
      value = rest[i] === "*" ? value * next : value / next;
    }
    return term.startsWith("-") ? result - value : result + value;
  }, 0);

  return Number.isFinite(total) ? Math.round(total * 100) / 100 : NaN;
};

function AddTransaction({ mode, transaction, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    date: "",
    description: "",
    amount: "",
    type: "",
    remarks: "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load selected transaction when editing.
  // Reset the form when adding.
  useEffect(() => {
    if (mode === "edit" && transaction) {
      setFormData({
        date: transaction.created_at?.slice(0, 10) || "",
        description: transaction.transaction_name || "",
        amount: transaction.amount ?? "",
        type: transaction.transaction_type?.toLowerCase() || "",
        remarks: transaction.description || "",
      });
    } else {
      setFormData({
        date: "",
        description: "",
        amount: "",
        type: "",
        remarks: "",
      });
    }

    setError("");
  }, [mode, transaction]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const isEditing = mode === "edit";

      if (isEditing && !transaction?.id) {
        throw new Error("Transaction ID is missing.");
      }

      const total = sumAmount(formData.amount);

      if (!(total > 0)) {
        throw new Error("Enter a valid amount, such as 58 or 12+12+34.");
      }

      const payload = {
        transaction_name: formData.description,
        amount: total,
        transaction_type: formData.type.toLowerCase(),
        description: formData.remarks || null,
        created_at: formData.date,
      };

      if (isEditing) {
        await updateTransaction(transaction.id, payload);
      } else {
        await addTransaction(payload);
      }

      await onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };
  return (
    <div
      className="transaction-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        className="transaction-container"
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-modal-title"
      >
        <div className="transaction-modal-heading">
          <div>
            <p className="transaction-modal-eyebrow">
              {mode === "edit" ? "UPDATE YOUR RECORD" : "KEEP TRACK"}
            </p>
            <h2 id="transaction-modal-title">
              {mode === "edit" ? "Edit Transaction" : "Add Transaction"}
            </h2>
          </div>

          <button
            className="transaction-modal-close"
            type="button"
            onClick={onClose}
            aria-label="Close transaction form"
            disabled={saving}
          >
            ×
          </button>
        </div>

        <form className="transaction-form" onSubmit={handleSubmit}>
          <label className="transaction-field">
            <span>Date</span>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </label>

          <label className="transaction-field">
            <span>Transaction Name</span>
            <input
              type="text"
              name="description"
              placeholder="What was this transaction for?"
              value={formData.description}
              onChange={handleChange}
              required
            />
          </label>

          <label className="transaction-field">
            <span>Amount</span>
            <div className="transaction-amount-input">
              <span aria-hidden="true">₹</span>
              <input
                type="text"
                name="amount"
                placeholder="0.00 or 10+2*5"
                value={formData.amount}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" || !e.shiftKey) return;
                  e.preventDefault(); // don't submit the form

                  const answer = sumAmount(formData.amount);
                  if (answer > 0) {
                    setFormData((previous) => ({
                      ...previous,
                      amount: String(answer),
                    }));
                  }
                }}
                onChange={(e) => {
                  const value = e.target.value;

                  if (!value.trim().endsWith("=")) {
                    handleChange(e);
                    return;
                  }

                  // "=" was typed: replace the calculation with its answer
                  const answer = sumAmount(value.trim().slice(0, -1));
                  setFormData((previous) => ({
                    ...previous,
                    amount: answer > 0 ? String(answer) : value,
                  }));
                }}
                required
              />
            </div>
            {/[+\-*/]/.test(formData.amount) &&
              sumAmount(formData.amount) > 0 && (
                <small>Total: ₹{sumAmount(formData.amount)}</small>
              )}
          </label>

          <label className="transaction-field">
            <span>Type</span>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
            >
              <option value="">Select type</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </label>

          <label className="transaction-field transaction-field-wide">
            <span>
              Remarks <small>(optional)</small>
            </span>
            <textarea
              rows={6}
              name="remarks"
              placeholder="Add a note"
              value={formData.remarks}
              onChange={handleChange}
            />
          </label>

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}

          <div className="transaction-form-actions">
            <button
              className="transaction-cancel-button"
              type="button"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              className="transaction-submit-button"
              type="submit"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : mode === "edit"
                  ? "Save Changes"
                  : "Add Transaction"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
export default AddTransaction;
