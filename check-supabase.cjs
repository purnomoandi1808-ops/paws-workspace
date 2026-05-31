const { createClient } = require('@supabase/supabase-js');
const readline = require('readline');

const supabase = createClient(
  'https://thubncrhgruvcjxodvtl.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRodWJuY3JoZ3J1dmNqeG9kdnRsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTkwODAyNywiZXhwIjoyMDk1NDg0MDI3fQ.mi9U3IgfCJMx46UWkDgykNlbzsZWksu4vfmFqfWtZYI'
);

(async () => {
  console.log('🔍 Checking Supabase tables...\n');

  // Check each table
  const tables = ['profiles', 'sessions', 'messages', 'settings'];
  const results = {};

  for (const table of tables) {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .limit(1);
    
    if (error) {
      results[table] = `❌ MISSING/ERROR: ${error.message}`;
    } else {
      results[table] = `✅ EXISTS (rows: ${data.length})`;
    }
    console.log(`  ${results[table]}`);
  }

  const allExist = Object.values(results).every(r => r.startsWith('✅'));
  
  if (allExist) {
    console.log('\n🎉 Semua tabel sudah ada! Skip migration.');
  } else {
    console.log('\n⚠️  Beberapa tabel belum ada. Perlu push migration.');
    console.log('   Buka: https://supabase.com/dashboard/project/thubncrhgruvcjxodvtl/sql/new');
    console.log('   Paste SQL dari: supabase/migrations/001_initial_schema.sql');
  }
})();
