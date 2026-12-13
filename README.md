# Shin Game Store

A simple online game store based on the supplied `main.cob` program. The application uses HTML, CSS, and JavaScript for the UI, Node.js/Express for the API, and GnuCOBOL for the actual order calculations.

## Games and prices

| Game | Price | Initial available quantity |
|---|---:|---:|
| NBA2k26 | PHP 1,500.00 | 20 |
| Valorant | PHP 2,000.00 | 20 |
| GTA 6 | PHP 4,350.50 | 20 |
| FORZA 6 | PHP 1,250.75 | 20 |

The original COBOL rules are retained: a 10% discount applies when the subtotal is PHP 3,000 or more. The supplied program did not specify stock quantities; this web version adds an initial stock of 20 per game and checks those limits in COBOL.

## Run in GitHub Codespaces

1. Upload all project files and folders to a public GitHub repository.
2. Open the repository and choose **Code → Codespaces → Create codespace on main**.
3. Wait for the environment setup to finish. It installs Node.js, GnuCOBOL, and the Node dependencies.
4. In the Codespaces terminal, build the COBOL program:

   ```bash
   npm run build:cobol
   ```

5. Start the web application:

   ```bash
   npm start
   ```

6. Open port 3000 when Codespaces shows the forwarded-port notification. The store should open in a browser tab.

## How the three parts work

- **UI:** `public/index.html`, `public/styles.css`, and `public/app.js` show the games, prices, stock, quantity fields, and order result.
- **API:** `server.js` provides `GET /api/products` and `POST /api/order`. It passes the selected quantities and payment amount to the COBOL executable.
- **COBOL:** `cobol/main.cob` checks quantities against stock, calculates item count, subtotal, discount, total due, payment sufficiency, and change. Its result is returned by the API and displayed on the page.

## API test

`POST /api/order` JSON example:

```json
{
  "quantities": {
    "nba": 1,
    "valorant": 1,
    "gta": 0,
    "forza": 0
  },
  "payment": 4000
}
```

The API runs the compiled COBOL program for each order. If the COBOL executable has not been built, run `npm run build:cobol` first.
