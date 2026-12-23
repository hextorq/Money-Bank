import { useEffect, useState } from "react";
import AddTransaction from "../Components/AddNewTrans";

function MonkeyBookTrans() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState("edit");
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [searchValue, setSearchValue] = useState("");

  // GET all transactions
  const getTransactions = async () => {
    try {
      setError("");

      const response = await fetch(
        "http://103.135.230.175:5001/api/transactions"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch transactions");
      }

      setTransactions(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTransactions();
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

      const response = await fetch(
        `http://103.135.230.175:5001/api/transactions/${id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete transaction");
      }

      setTransactions((prev) =>
        prev.filter((item) => item.id !== id)
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // Search
  const normalizedSearch = searchValue.trim().toLowerCase();

  const filteredTransactions = transactions.filter((item) =>
    [
      item.created_at?.slice(0, 10),
      item.transaction_name,
      item.amount,
      item.transaction_type,
      item.description,
    ].some((value) =>
      String(value ?? "").toLowerCase().includes(normalizedSearch)
    )
  );

  if (loading) return <p>Loading transactions...</p>;


 return (
  <section id="MonkeyBookTrans">
    <div className="monkey-book-panel">
      {error && <p className="error-message" role="alert">{error}</p>}
      <div className="transaction-list-toolbar">
        <h1 className="monkey-book-title">
          Monkey Transactions
        </h1>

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
            placeholder="Search by date, description, amount..."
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
        </form>
      </div>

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
            {filteredTransactions.map((item) => (
              <tr key={item.id}>
                <td>{item.created_at?.slice(0, 10)}</td>

                <td>{item.transaction_name}</td>

                <td className="amount">
                  ₹{Number(item.amount).toFixed(2)}
                </td>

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

      {transactions.length === 0 && (
        <p className="transaction-empty">
          No transactions found.
        </p>
      )}

      {transactions.length > 0 && filteredTransactions.length === 0 && (
        <p className="transaction-empty">
          No transactions match “{searchValue.trim()}”.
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
