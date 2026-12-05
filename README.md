# Inventory and Billing System

Web application for a small shop: products, customers, stock, invoices and reports.
CSE 3206 Software Engineering Sessional project.

**Stack:** React (Vite), Node.js + Express, SQLite, Jest, Selenium, GitHub Actions, Swagger/OpenAPI.

## Run on macOS

Needs Node.js 22 (`brew install node@22` or the installer from nodejs.org), Git and Google Chrome.

```bash
npm run setup    # install packages
npm run build    # build the React app
npm start        # start the server
```

- Application: http://localhost:4000
- API documentation (Swagger UI): http://localhost:4000/api-docs

Demo accounts: `admin` / `admin123` and `cashier` / `cashier123`. They are for demonstration only.
Data is saved in `server/inventory.db`.

## Test

```bash
npm test             # Jest unit and API tests with coverage (server/coverage/index.html)
npm run test:e2e     # Selenium tests; keep `npm start` running in another terminal
HEADED=1 npm run test:e2e    # watch the browser during the demo
```

The Selenium run adds sample records to the database it tests.

## Using Swagger UI

1. Open `/api-docs`, run `POST /auth/login`, copy the `token`.
2. Press **Authorize**, paste the token, then try any endpoint.

## Modules

| Module | Admin | Cashier |
|---|---|---|
| Authentication | yes | yes |
| Products | manage | view |
| Customers | add, view | add, view |
| Stock | adjust, view | view |
| Billing | create, view | create, view |
| Reports | view | no |

## Design patterns

| Pattern | Category | File |
|---|---|---|
| Singleton | Creational | `server/src/patterns/database.js` |
| Factory Method | Creational | `server/src/patterns/invoiceFactory.js` |
| Decorator | Structural | `server/src/patterns/priceDecorators.js` |
| Observer | Behavioral | `server/src/patterns/stockSubject.js` |

## Structure

```
client/   React app (one file per module in src/pages)
server/   Express API: routes -> services -> repositories -> SQLite
e2e/      Selenium tests
docs/     UML, mock-up, screenshots, Git guide, learning log, reflection
```

## Git conventions

Branches: `feature/<name>`, `fix/<name>`, `docs/<name>`.
Commits: `type: short description` (feat, fix, test, docs, ci, refactor).

## Known limits

Login sessions are kept in memory, so restarting the server logs everyone out.

## AI use

The initial version of this project was generated with Claude (Anthropic). See the project report.
