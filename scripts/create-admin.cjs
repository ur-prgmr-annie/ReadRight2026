
const { initializeApp, applicationDefault } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const readline = require("readline");

initializeApp({
  credential: applicationDefault()
});

const auth = getAuth();
const db = getFirestore();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function ask(question) {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

async function createAdmin() {
  try {
    console.log("\n===== READRIGHT ADMIN SETUP =====\n");

    const email = (await ask("Admin email: ")).trim().toLowerCase();
    const firstName = (await ask("First name: ")).trim();
    const lastName = (await ask("Last name: ")).trim();

    if (!email || !firstName || !lastName) {
      throw new Error("All fields are required.");
    }

    // Find the existing Firebase Authentication account.
    const user = await auth.getUserByEmail(email);

    // Create the Firestore administrator profile.
    await db.collection("users").doc(user.uid).set({
      firstName,
      lastName,
      email: user.email,
      role: "admin",
      status: "active",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });

    // Assign the trusted administrator custom claim.
    await auth.setCustomUserClaims(user.uid, {
      ...(user.customClaims || {}),
      admin: true
    });

    console.log("\nADMIN ACCOUNT CREATED SUCCESSFULLY!");
    console.log("-----------------------------------");
    console.log("Email:", user.email);
    console.log("UID:", user.uid);
    console.log("Role: admin");
    console.log("Status: active");
    console.log("-----------------------------------");

    console.log(
      "\nPlease sign out and sign in again to refresh your admin permissions."
    );

  } catch (error) {
    console.error("\nADMIN SETUP FAILED:", error.message);
  } finally {
    rl.close();
  }
}

createAdmin();
