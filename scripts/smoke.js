// Smoke test - execute DANS le conteneur : docker exec <conteneur> node /tmp/smoke.js
// Code de sortie : 0 = PASSED, 1 = FAILED. Fonctionne sous Linux et Windows (aucun shell requis).
const BASE = `http://localhost:${process.env.PORT || 3000}`;
let failed = 0;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForApp(maxSeconds = 20) {
  for (let i = 0; i < maxSeconds; i++) {
    try {
      const res = await fetch(`${BASE}/health`);
      if (res.ok) return true;
    } catch (_) { /* l'app demarre encore */ }
    await sleep(1000);
  }
  return false;
}

async function check(name, fn) {
  try {
    await fn();
    console.log(`PASSED - ${name}`);
  } catch (err) {
    failed++;
    console.log(`FAILED - ${name} (${err.message})`);
  }
}

function expect(cond, msg) { if (!cond) throw new Error(msg); }

(async () => {
  console.log(`=== Smoke test (node ${process.version}) ===`);
  if (!(await waitForApp())) {
    console.log("FAILED - application inaccessible apres 20 s");
    console.log(`RESULT: FAILED (node ${process.version})`);
    process.exit(1);
  }

  await check("GET /", async () => {
    const res = await fetch(`${BASE}/`);
    const body = await res.text();
    expect(res.status === 200, `status ${res.status}`);
    expect(body.includes("Welcome to DevOps Task Manager"), `recu: ${body}`);
  });

  await check("GET /health", async () => {
    const res = await fetch(`${BASE}/health`);
    const body = await res.json();
    expect(res.status === 200 && body.status === "OK", `recu: ${JSON.stringify(body)}`);
  });

  await check("GET /tasks", async () => {
    const res = await fetch(`${BASE}/tasks`);
    const body = await res.text();
    expect(res.status === 200, `status ${res.status}`);
    expect(body.includes("Learn DevOps"), `tache 'Learn DevOps' absente, recu: ${body}`);
  });

  await check("POST /tasks", async () => {
    const res = await fetch(`${BASE}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "smoke" }),
    });
    const body = await res.json();
    expect(res.status === 201 && body.title === "smoke", `status ${res.status}, recu: ${JSON.stringify(body)}`);
  });

  await check("POST /tasks (titre vide -> 400)", async () => {
    const res = await fetch(`${BASE}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "  " }),
    });
    expect(res.status === 400, `status ${res.status}`);
  });

  console.log(failed === 0
    ? `RESULT: PASSED (node ${process.version})`
    : `RESULT: FAILED (node ${process.version}) - ${failed} verification(s) en echec`);
  process.exit(failed === 0 ? 0 : 1);
})();
