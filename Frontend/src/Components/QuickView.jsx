import { useEffect, useState } from "react";
import { getTransactions } from "../api/transactions";

const QuickView = () => {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    const load = () =>
      getTransactions().then(setTransactions).catch(console.error);

    load();
    window.addEventListener("transactions-changed", load);
    return () => window.removeEventListener("transactions-changed", load);
  }, []);

  const total = (type) =>
    transactions
      .filter((item) => item.transaction_type === type)
      .reduce((sum, item) => sum + Number(item.amount), 0);

  const format = (value) =>
    value.toLocaleString("en-IN", { maximumFractionDigits: 2 });

  const profit = total("income") - total("expense");

  return (
    <div className="quickview">
      <h1 className="quickview-title">Quick View</h1>

      <div className="quickview-cards">
        <section className="income">
          <span className="card-label">Total Income</span>
          <h2>₹{format(total("income"))}</h2>
          <p>↗ Money received</p>
        </section>

        <section className="expences">
          <span className="card-label">Total Expenses</span>
          <h2>₹{format(total("expense"))}</h2>
          <p>↘ Money spent</p>
        </section>

        <section className="profit">
          <span className="card-label">{profit < 0 ? "Net Loss" : "Net Profit"}</span>
          <h2>₹{format(Math.abs(profit))}</h2>
          <p>Boss i need Bonus</p>
        </section>
      </div>
    </div>
  );
};

export default QuickView;