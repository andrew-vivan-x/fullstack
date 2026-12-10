import dotenv from "dotenv";
import { resolve } from "path";
import * as readline from "readline";
import bcrypt from "bcryptjs";

// Load environment variables FIRST
dotenv.config({ path: resolve(process.cwd(), ".env") });

// The readline interface is closed before returning, so it cannot echo the password later
function question(query: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((done) =>
    rl.question(query, (answer) => {
      rl.close();
      done(answer);
    })
  );
}

// Hidden password input (nothing echoed)
function questionSecret(query: string): Promise<string> {
  return new Promise((done) => {
    const stdin = process.stdin;
    const stdout = process.stdout;

    stdout.write(query);
    if (stdin.isTTY) stdin.setRawMode(true);
    stdin.setEncoding("utf8");

    let password = "";

    const onData = (chunk: string) => {
      for (const c of chunk) {
        switch (c) {
          case "\n":
          case "\r":
          case "\u0004": // Ctrl+D
            stdin.removeListener("data", onData);
            if (stdin.isTTY) stdin.setRawMode(false);
            stdin.pause();
            stdout.write("\n");
            done(password);
            return;
          case "\u0003": // Ctrl+C
            if (stdin.isTTY) stdin.setRawMode(false);
            stdout.write("\n");
            process.exit(130);
          case "\u007f": // Backspace
          case "\b":
            password = password.slice(0, -1);
            break;
          default:
            if (c >= " " && c <= "~") password += c;
        }
      }
    };

    stdin.on("data", onData);
    stdin.resume();
  });
}

function validate(email: string, password: string, confirm: string): string | null {
  if (!email || !password) return "All fields are required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Invalid email address";
  if (password !== confirm) return "Passwords do not match";
  if (password.length < 8) return "Password must be at least 8 characters";
  // bcrypt only uses the first 72 bytes
  if (Buffer.byteLength(password, "utf8") > 72) return "Password must be at most 72 characters";
  return null;
}

async function createAdmin() {
  // Import AFTER env variables are loaded
  const { db } = await import("@/prisma/db");

  try {
    console.log("Create Superadmin User\n");

    const email = (await question("Email: ")).trim().toLowerCase();
    const password = await questionSecret("Password: ");
    const passwordConfirm = await questionSecret("Password (again): ");

    const problem = validate(email, password, passwordConfirm);
    if (problem) {
      console.error(`\nError: ${problem}`);
      process.exitCode = 1;
      return;
    }

    const existing = await db.orm.public.User.first({ email });
    if (existing) {
      console.error("\nError: A user with this email already exists");
      process.exitCode = 1;
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await db.orm.public.User.create({
      email,
      passwordHash,
      role: "superadmin", // explicit, since the schema default is "user"
    });

    console.log("\nSuperadmin user created successfully");
    console.log("Login URL: /login");
  } catch (error) {
    console.error("\nError creating admin:", error);
    process.exitCode = 1;
  } finally {
    await db.close();
    process.exit();
  }
}

createAdmin();