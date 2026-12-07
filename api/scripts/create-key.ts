// Creates an account (if needed) and prints a new API key for it.
// Usage: npm run create-key -w @easydocparse/api -- you@example.com [plan]
import { createAccount, createApiKey, createDb, findAccountByEmail, migrate, registerProduct, setPlan } from "@speccore/core";
import { loadConfig, PRODUCT, productDefinition } from "../src/config";
import { migrations } from "../src/migrations";

const [email, plan = "free"] = process.argv.slice(2);
if (!email) {
  console.error("Usage: create-key <email> [plan]");
  process.exit(1);
}

const config = loadConfig();
const db = createDb(config.databaseUrl);
await migrate(db, migrations);
await registerProduct(db, productDefinition(config.plans));
const account = (await findAccountByEmail(db, email)) ?? (await createAccount(db, email));
await setPlan(db, account.id, PRODUCT, plan);
const { key } = await createApiKey(db, account.id, PRODUCT, "default");
console.log(`Account: ${account.id} (${account.email}, ${plan} plan)`);
console.log(`API key: ${key}`);
console.log("Store it now. Only its hash is saved, so it cannot be shown again.");
await db.end();
