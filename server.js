const express = require("express");
const path = require("path");
const { spawnSync } = require("child_process");

const app = express();
const PORT = process.env.PORT || 3000;
const cobolProgram = path.join(__dirname, "bin", "shin-game-store");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const products = [
  { id: "nba", name: "NBA2k26", price: 1500.00, stock: 20, category: "Sports" },
  { id: "valorant", name: "Valorant", price: 2000.00, stock: 20, category: "Action" },
  { id: "gta", name: "GTA 6", price: 4350.50, stock: 20, category: "Adventure" },
  { id: "forza", name: "FORZA 6", price: 1250.75, stock: 20, category: "Racing" }
];

app.get("/api/products", (req, res) => {
  res.json(products);
});

app.post("/api/order", (req, res) => {
  const { quantities, payment = 0 } = req.body || {};
  const ids = ["nba", "valorant", "gta", "forza"];

  if (!quantities || typeof quantities !== "object") {
    return res.status(400).json({ error: "Please provide product quantities." });
  }

  const values = ids.map(id => quantities[id] ?? 0);
  if (values.some(q => !Number.isInteger(q) || q < 0)) {
    return res.status(400).json({ error: "Quantities must be whole numbers of zero or more." });
  }
  if (typeof payment !== "number" || !Number.isFinite(payment) || payment < 0) {
    return res.status(400).json({ error: "Payment must be a valid amount of zero or more." });
  }

  const input = [...values, payment.toFixed(2)].join("\n") + "\n";
  const result = spawnSync(cobolProgram, [], {
    input,
    encoding: "utf8",
    timeout: 5000
  });

  if (result.error) {
    return res.status(500).json({
      error: "The COBOL program could not run. Please build it using: npm run build:cobol"
    });
  }
  if (result.status !== 0 || !result.stdout.trim()) {
    return res.status(500).json({ error: "The COBOL program returned an unexpected result." });
  }

  const parts = result.stdout.trim().split("|").map(part => part.trim());
  if (parts[0] === "ERROR") {
    return res.status(400).json({ error: parts.slice(1).join(" ") });
  }
  if (parts[0] !== "OK" || parts.length < 7) {
    return res.status(500).json({ error: "Could not read the COBOL calculation result." });
  }

  const cents = value => Number(value) / 100;
  res.json({
    message: "Order calculated by the COBOL backend.",
    itemCount: Number(parts[1]),
    subtotal: cents(parts[2]),
    discount: cents(parts[3]),
    total: cents(parts[4]),
    paymentStatus: parts[5],
    change: cents(parts[6] || 0)
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Shin Game Store is running on port ${PORT}`);
});
