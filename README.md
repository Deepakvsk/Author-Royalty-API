# Author Royalty API

This is a REST API for a simplified author royalty system, built as part of a backend assignment.

## Tech Stack
- **Node.js + Express**: Chosen for simplicity and fast REST API development.
- **In-memory storage**: Used to keep the setup lightweight and avoid external database configuration.

## Features
- Calculate author earnings based on book sales and royalty rates
- View authors, books, and sales data
- Create and track withdrawal requests with business rule validation
- CORS enabled for cross-origin access

## Assumptions
- All data is stored in memory and resets when the server restarts.
- `total_earnings` and `current_balance` are calculated dynamically from sales and withdrawals.
- All withdrawal requests are created with status `pending`.

## Time Spent
Approximately **4–5 hours**, including logic implementation, testing, and deployment setup.

## Running Locally
```bash
npm install
node index.js
