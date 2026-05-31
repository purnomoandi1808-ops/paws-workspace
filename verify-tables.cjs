const { Client } = require('pg');

const projectRef = 'thubncrhgruvcjxodvtl';
const password = process.env.SUPABASE_DB_PASSWORD || '';

(async () => {
  const client = new Client({
    host: `db.${projectRef}.supabase.co`,
    port: 5432,
    user: 'postgres',
    password: password,
    database: 'postgres',
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 5000,
  });

  try {
    await client.connect();
    console.log('✅ Connected to Supabase\n');

    const { rows } = await client.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name"
    );
    console.log('📋 All public tables:\n');
    rows.forEach(r => console.log(`   🟢 ${r.table_name}`));

    // Check our required tables
    const required = ['profiles', 'sessions', 'messages', 'settings'];
    const tableNames = rows.map(r => r.table_name);
    console.log('\n🔍 Required tables status:');
    required.forEach(t => {
      const found = tableNames.includes(t);
      console.log(`   ${found ? '✅' : '❌'} ${t}`);
    });

    // Count RLS policies
    const { rows: pols } = await client.query("SELECT tablename, policyname FROM pg_policies WHERE schemaname='public'");
    console.log(`\n🔒 RLS Policies: ${pols.length}`);
    pols.forEach(p => console.log(`   🛡️ ${p.tablename}: ${p.policyname}`));

    // Check triggers
    const { rows: trigs } = await client.query(
      "SELECT trigger_name, event_object_table FROM information_schema.triggers WHERE trigger_schema='public'"
    );
    console.log(`\n⚡ Triggers: ${trigs.length}`);
    trigs.forEach(t => console.log(`   ⚙️ ${t.trigger_name} → ${t.event_object_table}`));

  } catch (err) {
    console.error('❌', err.message);
  } finally {
    await client.end();
  }
})().catch(err => console.error('FATAL:', err.message));
