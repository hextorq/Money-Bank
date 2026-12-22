import express from "express";
import cors from "cors";
import pool from "./db.js";

const app = express();

// Parse JSON request bodies
app.use(express.json());

// Configure frontend access
const allowedOrigins = [
  "http://localhost:5173",
  // Add your production frontend URL here
];

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Validate transaction ID
const isValidId = (id) => /^\d+$/.test(id);

// Validate transaction details
const validateTransaction = (data) => {
  const {
    transaction_name,
    amount,
    transaction_type,
  } = data;

  if (
    typeof transaction_name !== "string" ||
    !transaction_name.trim() ||
    amount === undefined ||
    amount === null ||
    amount === "" ||
    !Number.isFinite(Number(amount)) ||
    Number(amount) <= 0 ||
    !["income", "expense"].includes(
      String(transaction_type).toLowerCase()
    )
  ) {
    return false;
  }

  return true;
};

// ========================================
// GET ALL TRANSACTIONS
// ========================================
app.get("/api/transactions", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM public.hextorq_transactions
       ORDER BY created_at DESC`
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Failed to fetch transactions:", error);

    res.status(500).json({
      message: "Failed to fetch transactions",
    });
  }
});

// ========================================
// GET TRANSACTION BY ID
// ========================================
app.get("/api/transactions/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid transaction ID",
      });
    }

    const result = await pool.query(
      `SELECT *
       FROM public.hextorq_transactions
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Failed to fetch transaction:", error);

    res.status(500).json({
      message: "Failed to fetch transaction",
    });
  }
});

// ========================================
// ADD TRANSACTION
// ========================================
app.post("/api/transactions", async (req, res) => {
  try {
    const {
      transaction_name,
      amount,
      description,
      transaction_type,
      created_at,
    } = req.body;

    if (!validateTransaction(req.body)) {
      return res.status(400).json({
        message: "Invalid transaction name, amount or type",
      });
    }

    if (
      created_at &&
      Number.isNaN(Date.parse(created_at))
    ) {
      return res.status(400).json({
        message: "Invalid creation date",
      });
    }

    const result = await pool.query(
      `INSERT INTO public.hextorq_transactions
       (
         transaction_name,
         amount,
         description,
         transaction_type,
         created_at
       )
       VALUES ($1, $2, $3, $4, COALESCE($5::timestamp, CURRENT_TIMESTAMP))
       RETURNING *`,
      [
        transaction_name.trim(),
        amount,
        description || null,
        transaction_type.toLowerCase(),
        created_at || null,
      ]
    );

    res.status(201).json({
      message: "Transaction added successfully",
      transaction: result.rows[0],
    });
  } catch (error) {
    console.error("Failed to add transaction:", error);

    res.status(500).json({
      message: "Failed to add transaction",
    });
  }
});

// ========================================
// UPDATE TRANSACTION
// ========================================
app.put("/api/transactions/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const {
      transaction_name,
      amount,
      description,
      transaction_type,
      created_at,
    } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid transaction ID",
      });
    }

    if (!validateTransaction(req.body)) {
      return res.status(400).json({
        message: "Invalid transaction details",
      });
    }

    if (
      created_at &&
      Number.isNaN(Date.parse(created_at))
    ) {
      return res.status(400).json({
        message: "Invalid creation date",
      });
    }

    const result = await pool.query(
      `UPDATE public.hextorq_transactions
       SET
         transaction_name = $1,
         amount = $2,
         description = $3,
         transaction_type = $4,
         created_at = COALESCE($5::timestamp, created_at)
       WHERE id = $6
       RETURNING *`,
      [
        transaction_name.trim(),
        amount,
        description || null,
        transaction_type.toLowerCase(),
        created_at || null,
        id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    res.status(200).json({
      message: "Transaction updated successfully",
      transaction: result.rows[0],
    });
  } catch (error) {
    console.error("Failed to update transaction:", error);

    res.status(500).json({
      message: "Failed to update transaction",
    });
  }
});

// ========================================
// DELETE TRANSACTION
// ========================================
app.delete("/api/transactions/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid transaction ID",
      });
    }

    const result = await pool.query(
      `DELETE FROM public.hextorq_transactions
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    res.status(200).json({
      message: "Transaction deleted successfully",
      transaction: result.rows[0],
    });
  } catch (error) {
    console.error("Failed to delete transaction:", error);

    res.status(500).json({
      message: "Failed to delete transaction",
    });
  }
});

// ========================================
// SERVER
// ========================================
const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

