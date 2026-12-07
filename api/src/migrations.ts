import { fileURLToPath } from "node:url";
import { coreMigrations, type MigrationSource } from "@speccore/core";

/** Core tables first, then this product's own. */
export const migrations: MigrationSource[] = [
  coreMigrations,
  { namespace: "easydocparse", dir: fileURLToPath(new URL("../migrations", import.meta.url)) },
];
