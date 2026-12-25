import { useEffect, useState } from "react";
import AddTransaction from "../Components/AddNewTrans";
import {
  getTransactions as fetchTransactions,
  deleteTransaction,
} from "../api/transactions";

function MonkeyBookTrans() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState("edit");
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [searchValue, setSearchValue] = useState("");

  const [showFilters, setShowFilters] = useState(false);
  const [month, setMonth] = useState(""); // YYYY-MM
  const [type, setType] = useState(""); // "", "income" or "expense"

  const [page, setPage] = useState(1);

  // Back to page 1 when the search or filters change
  useEffect(() => {
    setPage(1);
  }, [searchValue, month, type]);

  // GET all transactions
  const getTransactions = async () => {
    try {
      setError("");

      // Highest id = added last, so it goes on top
      const data = await fetchTransactions();
      setTransactions(data.sort((a, b) => Number(b.id) - Number(a.id)));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTransactions();
    window.addEventListener("transactions-changed", getTransactions);
    return () =>
      window.removeEventListener("transactions-changed", getTransactions);
  }, []);

  // EDIT transaction
  const handleEdit = (item) => {
    setFormMode("edit");
    setSelectedTransaction(item);
    setShowForm(true);
  };

  // DELETE transaction
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;

    try {
      setError("");

      await deleteTransaction(id);

      setTransactions((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  // Search
  const normalizedSearch = searchValue.trim().toLowerCase();

  const isFiltered = Boolean(month || type);

  const clearFilters = () => {
    setMonth("");
    setType("");
  };

  const filteredTransactions = transactions.filter(
    (item) =>
      (!month || item.created_at?.startsWith(month)) &&
      (!type || item.transaction_type?.toLowerCase() === type) &&
      [
        new Date(item.created_at).toLocaleDateString("en-GB", {
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        }), // November 2026
        new Date(item.created_at).toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        }), // Nov 2026
        item.created_at?.slice(0, 10), // 2026-11-17
        item.created_at?.slice(0, 10).split("-").reverse().join("-"), // 17-11-2026
        item.transaction_name,
        item.amount,
        item.transaction_type,
        item.description,
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(normalizedSearch),
      ),
  );

  const ROWS_PER_PAGE = 10;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / ROWS_PER_PAGE),
  );
  const currentPage = Math.min(page, totalPages);
  const pageRows = filteredTransactions.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE,
  );

  if (loading) return <p>Loading transactions...</p>;

  return (
    <section id="MonkeyBookTrans">
      <div className="monkey-book-panel">
        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
        <div className="transaction-list-toolbar">
          <h1 className="monkey-book-title">Monkey Transactions</h1>

          <form
            className="transaction-search"
            role="search"
            onSubmit={(event) => event.preventDefault()}
          >
            <label className="visually-hidden" htmlFor="transaction-search">
              Search transactions
            </label>

            <input
              id="transaction-search"
              type="search"
              placeholder="Search by date, name, description, amount..."
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
            />

            {searchValue && (
              <button
                className="transaction-search-clear"
                type="button"
                onClick={() => setSearchValue("")}
              >
                Clear
              </button>
            )}
            <button
              type="button"
              className={`filter-toggle ${isFiltered ? "filter-toggle--on" : ""}`}
              onClick={() => setShowFilters((open) => !open)}
              aria-expanded={showFilters}
              aria-label="Filter transactions"
              title="Filter"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 5h18l-7 8v6l-4-2v-4z" />
              </svg>
            </button>
          </form>
        </div>

        {showFilters && (
          <div className="filter-panel">
            <label>
              Month
              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
              />
            </label>

            <label>
              Type
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="">All</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </label>

            <button
              type="button"
              className="transaction-search-clear"
              onClick={clearFilters}
            >
              Reset
            </button>
          </div>
        )}

        <div className="transaction-table-wrap">
          <table className="balance-box">
            <thead>
              <tr>
                <th>Date</th>
                <th>Transaction Name</th>
                <th>Amount</th>
                <th>Type</th>
                <th>Remarks</th>
                <th>Edit</th>
                <th>Delete</th>
              </tr>
            </thead>

            <tbody>
              {pageRows.map((item) => (
                <tr key={item.id}>
                  <td>{item.created_at?.slice(0, 10)}</td>

                  <td>{item.transaction_name}</td>

                  <td className="amount">₹{Number(item.amount).toFixed(2)}</td>

                  <td>
                    <span
                      className={`type-badge ${
                        String(item.transaction_type).toLowerCase() === "income"
                          ? "type-badge--income"
                          : "type-badge--expense"
                      }`}
                    >
                      {item.transaction_type}
                    </span>
                  </td>

                  <td className="transaction-remarks">
                    {item.description || "-"}
                  </td>

                  <td>
                    <button
                      type="button"
                      className="edit-btn"
                      onClick={() => handleEdit(item)}
                    >
                      Edit Transaction
                    </button>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete Transaction
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTransactions.length > 0 && (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 12,
              marginTop: 16,
            }}
          >
            <button
              type="button"
              className="transaction-search-clear"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
            >
              Previous
            </button>

            <span>
              Page {currentPage} of {totalPages}
            </span>

            <button
              type="button"
              className="transaction-search-clear"
              disabled={currentPage === totalPages}
              onClick={() => setPage(currentPage + 1)}
            >
              Next
            </button>
          </div>
        )}

        {transactions.length === 0 && (
          <p className="transaction-empty">No transactions found.</p>
        )}

        {transactions.length > 0 && filteredTransactions.length === 0 && (
          <p className="transaction-empty">
            No transactions match your search or filters.
          </p>
        )}

        {showForm && (
          <AddTransaction
            mode={formMode}
            transaction={selectedTransaction}
            onClose={() => setShowForm(false)}
            onSuccess={getTransactions}
          />
        )}
      </div>
    </section>
  );
}

export default MonkeyBookTrans;
