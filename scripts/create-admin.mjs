const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const name = process.env.ADMIN_NAME?.trim() || "Bechedaw Admin";

if (!email || !password) {
  throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD before running this script.");
}
if (password.length < 6 || !/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
  throw new Error("ADMIN_PASSWORD must contain at least 6 characters with uppercase and lowercase letters.");
}

const [{ getAuth }, { getDb }] = await Promise.all([
  import("../src/lib/auth.js"),
  import("../src/lib/mongodb.js"),
]);

const auth = getAuth();
let existing = null;
const db = await getDb();
existing = await db.collection("users").findOne({ email });

if (!existing) {
  await auth.api.signUpEmail({
    body: { name, email, password, role: "user" },
  });
  existing = await db.collection("users").findOne({ email });
}

if (!existing) throw new Error("Admin account could not be created.");

await db.collection("users").updateOne(
  { _id: existing._id },
  {
    $set: {
      role: "admin",
      sellerStatus: null,
      isBanned: false,
      name,
      updatedAt: new Date(),
    },
  },
);

console.log(`Admin account ready: ${email}`);
