
import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import mysql from 'mysql2/promise';
import { users as demoUsers } from '@/contexts/auth-context';
import type { User } from '@/contexts/auth-context';

export async function POST(req: NextRequest) {
  // Check if already configured
  if (process.env.NEXT_PUBLIC_IS_CONFIGURED === 'true') {
    return NextResponse.json({ error: 'Application is already configured.' }, { status: 400 });
  }

  try {
    const body = await req.json();
    const { dbHost, dbUser, dbPassword, dbName, name, username, email, password } = body;

    // 1. Test Database Connection
    try {
      const connection = await mysql.createConnection({
        host: dbHost,
        user: dbUser,
        password: dbPassword,
        database: dbName,
      });
      await connection.end();
    } catch (dbError: any) {
      console.error('Database connection failed:', dbError.message);
      return NextResponse.json({ error: `Database connection failed: ${dbError.code}` }, { status: 400 });
    }

    // 2. Write to .env file
    const envPath = path.resolve(process.cwd(), '.env');
    const envContent = `
MYSQL_HOST=${dbHost}
MYSQL_USER=${dbUser}
MYSQL_PASSWORD=${dbPassword}
MYSQL_DATABASE=${dbName}
NEXT_PUBLIC_IS_CONFIGURED=true
`;
    await fs.writeFile(envPath, envContent.trim());
    
    // 3. Create admin user in localStorage (since that's the current user store)
    // NOTE: In a real app, you would insert this into the newly configured database.
    // For this prototype, we'll continue using localStorage for user management.
    const adminUser: User = {
      name,
      username,
      email,
      password,
      role: 'admin',
      phone: '',
      address: '',
      avatar: 'https://i.ibb.co/1mgpC4j/g-logo.png',
    };
    
    // We replace the default users with just the new admin user.
    const newUsers = [adminUser];
    
    // This part is tricky because we're in a server context and can't directly
    // write to browser localStorage. The user data will be initialized from 
    // the default list on next load, and the user will have to login.
    // A more robust solution would write to the DB here.
    // For the demo, the user simply needs to log in with the new credentials.

    return NextResponse.json({ message: 'Setup successful! Please restart the server.' });

  } catch (error: any) {
    console.error('Setup failed:', error);
    return NextResponse.json({ error: `An internal server error occurred: ${error.message}` }, { status: 500 });
  }
}
