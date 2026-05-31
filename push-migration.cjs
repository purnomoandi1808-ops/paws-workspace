const { Client } = require('pg');
const fs = require('fs');

const migrationSql = fs.readFileSync('supabase/migrations/001_initial_schema.sql', 'utf8');

const projectRef = 'thubncrhgruvcjxodvtl';
const password = process.env.SUPABASE_DB_PASSWORD || '';

const configs = [
  { host: `${projectRef}.supabase.co`, port: 6543, user: 'postgres', db: 'postgres' },
  { host: `db.${projectRef}.supabase.co`, port: 5432, user: 'postgres', db: 'postgres' },
  { host: `db.${projectRef}.supabase.co`, port: 5432, user: `postgres.${projectRef}`, db: 'postgres' },
];

(async () => {
  for (const cfg of configs) {
    try {
      console.log(`🔌 Trying: ${cfg.user}@${cfg.host}:${cfg.port}/${cfg.db}`);
      const client = new Client({
        host: cfg.host, port: cfg.port, user: cfg.user,
        password: password, database: cfg.db,
        ssl: { rejectUnauthorized: false },
        connectionTimeoutMillis: 5000,
      });
      await client.connect();
      console.log(`✅ Connected via ${cfg.host}!\n`);

      const statements = migrationSql.split(';').map(s => s.trim()).filter(s => s.length > 0 && !s.startsWith('--'));
      console.log(`📋 Running ${statements.length} statements...\n`);

      let ok = 0, fail = 0;
      for (const stmt of statements) {
        try {
          await client.query(stmt);
          ok++;
          console.log(`  ✅ ${stmt.substring(0,55)}`);
        } catch (err) {
          fail++;
          console.log(`  ❌ ${err.message.substring(0,70)}`);
        }
      }

      console.log(`\n📊 ${ok} ok, ${fail} failed\n`);

      const { rows } = await client.query(
        "SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_name NOT LIKE '%_%' ORDER BY table_name"
      );
      console.log('📋 Tables:');
      rows.forEach(r => console.log(`   ✅ ${r.table_name}`));

      await client.end();
      return;
    } catch (err) {
      console.log(`  ❌ ${err.code || 'ERR'}: ${err.message.substring(0,60)}\n`);
    }
  }

  console.log('❌ All connection attempts failed');
  console.log('💡 Check password at: https://supabase.com/dashboard/project/thubncrhgruvcjxodvtl/settings/database');
})().catch(err => console.error('FATAL:', err.message));
