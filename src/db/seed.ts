import { closePool, getDb } from "./index";

async function main() {
  try {
    await getDb();
    console.log("PostgreSQL schema verified and initial content seeded.");
  } finally {
    await closePool();
  }
}

main().catch((err) => {
  console.error("Failed to seed PostgreSQL:", err);
  process.exit(1);
});
