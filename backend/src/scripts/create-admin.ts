import 'dotenv/config';
import * as readline from 'node:readline';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { UsersService, type UserRole } from '../users/users.service.js';

// Usage: npm run create-admin            -> creates a superadmin
//        npm run create-admin -- --role=admin

function question(query: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((done) =>
    rl.question(query, (answer) => {
      rl.close();
      done(answer);
    }),
  );
}

// Hidden password input (nothing echoed)
function questionSecret(query: string): Promise<string> {
  return new Promise((done) => {
    const stdin = process.stdin;
    const stdout = process.stdout;

    stdout.write(query);
    if (stdin.isTTY) stdin.setRawMode(true);
    stdin.setEncoding('utf8');

    let password = '';

    const onData = (chunk: string) => {
      for (const c of chunk) {
        switch (c) {
          case '\n':
          case '\r':
          case '\u0004': // Ctrl+D
            stdin.removeListener('data', onData);
            if (stdin.isTTY) stdin.setRawMode(false);
            stdin.pause();
            stdout.write('\n');
            done(password);
            return;
          case '\u0003': // Ctrl+C
            if (stdin.isTTY) stdin.setRawMode(false);
            stdout.write('\n');
            process.exit(130);
          // falls through (unreachable, process.exit never returns)
          case '\u007f': // Backspace
          case '\b':
            password = password.slice(0, -1);
            break;
          default:
            if (c >= ' ' && c <= '~') password += c;
        }
      }
    };

    stdin.on('data', onData);
    stdin.resume();
  });
}

function validate(email: string, password: string, confirm: string): string | null {
  if (!email || !password) return 'All fields are required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Invalid email address';
  if (password !== confirm) return 'Passwords do not match';
  if (password.length < 8) return 'Password must be at least 8 characters';
  // bcrypt only uses the first 72 bytes
  if (Buffer.byteLength(password, 'utf8') > 72) return 'Password must be at most 72 characters';
  return null;
}

function parseRole(): UserRole {
  const arg = process.argv.find((a) => a.startsWith('--role='));
  const role = arg?.slice('--role='.length) ?? 'superadmin';
  if (role !== 'admin' && role !== 'superadmin') {
    console.error('Error: --role must be "admin" or "superadmin"');
    process.exit(1);
  }
  return role;
}

async function createAdmin() {
  const role = parseRole();
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });

  try {
    const users = app.get(UsersService);
    console.log(`Create ${role} user\n`);

    const email = (await question('Email: ')).trim().toLowerCase();
    const password = await questionSecret('Password: ');
    const passwordConfirm = await questionSecret('Password (again): ');

    const problem = validate(email, password, passwordConfirm);
    if (problem) {
      console.error(`\nError: ${problem}`);
      process.exitCode = 1;
      return;
    }

    if (await users.findByEmail(email)) {
      console.error('\nError: A user with this email already exists');
      process.exitCode = 1;
      return;
    }

    await users.create({ email, password, role });
    console.log(`\n${role} user created successfully`);
  } catch (error) {
    console.error('\nError creating admin:', error);
    process.exitCode = 1;
  } finally {
    await app.close(); // runs onModuleDestroy -> closes the db connection
  }
}

await createAdmin();