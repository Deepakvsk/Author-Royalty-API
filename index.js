const express = require("express");
const cors = require("cors");
const app = express();

const { authors, books, sales, withdrawals } = require("./data");

app.use(cors());
app.use(express.json());

// Helper functions
function getAuthorEarnings(authorId) {
  let total = 0;

  books
    .filter(b => b.author_id === authorId)
    .forEach(book => {
      sales
        .filter(s => s.book_id === book.id)
        .forEach(sale => {
          total += sale.quantity * book.royalty;
        });
    });

  return total;
}

function getWithdrawnAmount(authorId) {
  return withdrawals
    .filter(w => w.author_id === authorId)
    .reduce((sum, w) => sum + w.amount, 0);
}

// 1️⃣ GET /authors
app.get("/authors", (req, res) => {
  const result = authors.map(a => {
    const total = getAuthorEarnings(a.id);
    const withdrawn = getWithdrawnAmount(a.id);

    return {
      id: a.id,
      name: a.name,
      total_earnings: total,
      current_balance: total - withdrawn
    };
  });

  res.json(result);
});

// 2️⃣ GET /authors/:id
app.get("/authors/:id", (req, res) => {
  const authorId = parseInt(req.params.id);
  const author = authors.find(a => a.id === authorId);

  if (!author) {
    return res.status(404).json({ error: "Author not found" });
  }

  const authorBooks = books.filter(b => b.author_id === authorId);

  const booksData = authorBooks.map(book => {
    const bookSales = sales.filter(s => s.book_id === book.id);
    const totalSold = bookSales.reduce((sum, s) => sum + s.quantity, 0);

    return {
      id: book.id,
      title: book.title,
      royalty_per_sale: book.royalty,
      total_sold: totalSold,
      total_royalty: totalSold * book.royalty
    };
  });

  const totalEarnings = getAuthorEarnings(authorId);
  const withdrawn = getWithdrawnAmount(authorId);

  res.json({
    id: author.id,
    name: author.name,
    email: author.email,
    total_books: booksData.length,
    total_earnings: totalEarnings,
    current_balance: totalEarnings - withdrawn,
    books: booksData
  });
});

// 3️⃣ GET /authors/:id/sales
app.get("/authors/:id/sales", (req, res) => {
  const authorId = parseInt(req.params.id);
  const author = authors.find(a => a.id === authorId);

  if (!author) {
    return res.status(404).json({ error: "Author not found" });
  }

  const authorBookIds = books
    .filter(b => b.author_id === authorId)
    .map(b => b.id);

  const result = sales
    .filter(s => authorBookIds.includes(s.book_id))
    .map(s => {
      const book = books.find(b => b.id === s.book_id);
      return {
        book_title: book.title,
        quantity: s.quantity,
        royalty_earned: s.quantity * book.royalty,
        sale_date: s.date
      };
    })
    .sort((a, b) => new Date(b.sale_date) - new Date(a.sale_date));

  res.json(result);
});

// 4️⃣ POST /withdrawals
app.post("/withdrawals", (req, res) => {
  const { author_id, amount } = req.body;
  const author = authors.find(a => a.id === author_id);

  if (!author) {
    return res.status(404).json({ error: "Author not found" });
  }

  if (amount < 500) {
    return res.status(400).json({ error: "Minimum withdrawal amount is ₹500" });
  }

  const total = getAuthorEarnings(author_id);
  const withdrawn = getWithdrawnAmount(author_id);
  const balance = total - withdrawn;

  if (amount > balance) {
    return res.status(400).json({ error: "Amount exceeds current balance" });
  }

  const withdrawal = {
    id: withdrawals.length + 1,
    author_id,
    amount,
    status: "pending",
    created_at: new Date().toISOString()
  };

  withdrawals.push(withdrawal);

  res.status(201).json({
    ...withdrawal,
    new_balance: balance - amount
  });
});

// 5️⃣ GET /authors/:id/withdrawals
app.get("/authors/:id/withdrawals", (req, res) => {
  const authorId = parseInt(req.params.id);
  const author = authors.find(a => a.id === authorId);

  if (!author) {
    return res.status(404).json({ error: "Author not found" });
  }

  const result = withdrawals
    .filter(w => w.author_id === authorId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  res.json(result);
});

// Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
