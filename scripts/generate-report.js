

const fs = require("node:fs");
const path = require("node:path");

const reportsDir = path.join(__dirname, "..", "reports");
const inputFile = path.join(reportsDir, "smoke-local.txt");
const outputFile = path.join(reportsDir, "index.html");

if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

let content = "";
let tests = [];
let nodeVersion = "Inconnue";
let globalStatus = "NOT RUN";

if (fs.existsSync(inputFile)) {
    content = fs.readFileSync(inputFile, "utf8");

    const versionMatch = content.match(/Smoke test \(node (v[\d.]+)\)/);
    if (versionMatch) nodeVersion = versionMatch[1];

    tests = content
        .split(/\r?\n/)
        .filter(line => /^(PASSED|FAILED) - /.test(line))
        .map(line => ({
            status: line.startsWith("PASSED") ? "PASSED" : "FAILED",
            name: line.replace(/^(PASSED|FAILED) - /, "")
        }));

    if (content.includes("RESULT: FAILED") ||
        tests.some(test => test.status === "FAILED")) {
        globalStatus = "FAILED";
    } else if (
        content.includes("RESULT: PASSED") &&
        tests.length > 0
    ) {
        globalStatus = "PASSED";
    }
}

const total = tests.length;
const passed = tests.filter(test => test.status === "PASSED").length;
const failed = tests.filter(test => test.status === "FAILED").length;

const rows = tests.map(test => `
    <tr>
        <td>${escapeHtml(test.name)}</td>
        <td>
            <span class="badge ${test.status.toLowerCase()}">
                ${test.status}
            </span>
        </td>
    </tr>
`).join("");

const date = new Date().toLocaleString("fr-FR");

const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>DevOps Task Manager - Smoke Test Report</title>

<style>
* { box-sizing: border-box; }

body {
    margin: 0;
    padding: 30px;
    font-family: Arial, sans-serif;
    background: #f1f5f9;
    color: #1e293b;
}

header {
    background: #172554;
    color: white;
    padding: 30px;
    border-radius: 14px;
    margin-bottom: 25px;
}

header p { color: #cbd5e1; }

.summary {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 15px;
    margin-bottom: 25px;
}

.card, .version-card {
    background: white;
    padding: 20px;
    border-radius: 12px;
    box-shadow: 0 2px 8px #0000000d;
}

.card strong {
    display: block;
    font-size: 30px;
    margin-top: 10px;
}

.version-card { margin-bottom: 20px; }

.badge {
    display: inline-block;
    padding: 6px 10px;
    border-radius: 20px;
    font-weight: bold;
    font-size: 12px;
}

.passed { background: #dcfce7; color: #166534; }
.failed { background: #fee2e2; color: #991b1b; }
.not-run { background: #fef3c7; color: #92400e; }

table {
    width: 100%;
    border-collapse: collapse;
}

th, td {
    text-align: left;
    padding: 12px;
    border-bottom: 1px solid #e2e8f0;
}

th { background: #f8fafc; }

footer {
    text-align: center;
    color: #64748b;
    margin-top: 30px;
}

@media(max-width: 600px) {
    body { padding: 15px; }
}
</style>
</head>

<body>

<header>
    <h1>DevOps Task Manager</h1>
    <p>Smoke Tests - Artifacts - Passed / Failed</p>

    <h2>Résultat global :
        <span class="badge ${globalStatus.toLowerCase().replace(" ", "-")}">
            ${globalStatus}
        </span>
    </h2>

    <p>Version Node.js : ${escapeHtml(nodeVersion)}</p>
    <p>Date d'exécution : ${escapeHtml(date)}</p>
</header>

<div class="summary">
    <div class="card">
        Total des tests
        <strong>${total}</strong>
    </div>

    <div class="card">
        Tests réussis
        <strong>${passed}</strong>
    </div>

    <div class="card">
        Tests échoués
        <strong>${failed}</strong>
    </div>
</div>

<section class="version-card">
    <h2>Résultats des Smoke Tests</h2>

    <table>
        <thead>
            <tr>
                <th>Test</th>
                <th>Résultat</th>
            </tr>
        </thead>

        <tbody>
            ${rows || '<tr><td colspan="2">Aucun rapport disponible</td></tr>'}
        </tbody>
    </table>
</section>

<footer>
    DevOps Task Manager | Rapport généré automatiquement
</footer>

</body>
</html>`;

fs.writeFileSync(outputFile, html, "utf8");

console.log("HTML report generated successfully:");
console.log(outputFile);
console.log(`Global status: ${globalStatus}`);
console.log(`Passed: ${passed} | Failed: ${failed}`);
