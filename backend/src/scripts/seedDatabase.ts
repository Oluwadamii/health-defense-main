import bcrypt from 'bcryptjs';
import { db } from '../database/connection.js';
import { users } from '../database/schema.js';
import dotenv from 'dotenv';

dotenv.config();

async function seedDatabase() {
  try {
    console.log('🌱 Seeding database...');

    // Create admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const [admin] = await db
      .insert(users)
      .values({
        email: 'admin@cyberguard.com',
        password: hashedPassword,
        name: 'System Administrator',
        role: 'admin',
        organizationId: 'org-001',
        isActive: true,
      })
      .onConflictDoNothing()
      .returning();

    if (admin) {
      console.log('✅ Admin user created:');
      console.log('   Email: admin@cyberguard.com');
      console.log('   Password: admin123');
      console.log('   Role: admin');
    } else {
      console.log('ℹ️  Admin user already exists');
    }

    // Create analyst user
    const analystPassword = await bcrypt.hash('analyst123', 10);
    
    const [analyst] = await db
      .insert(users)
      .values({
        email: 'analyst@cyberguard.com',
        password: analystPassword,
        name: 'Security Analyst',
        role: 'analyst',
        organizationId: 'org-001',
        isActive: true,
      })
      .onConflictDoNothing()
      .returning();

    if (analyst) {
      console.log('✅ Analyst user created:');
      console.log('   Email: analyst@cyberguard.com');
      console.log('   Password: analyst123');
      console.log('   Role: analyst');
    } else {
      console.log('ℹ️  Analyst user already exists');
    }

    console.log('\n✨ Database seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seedDatabase();

