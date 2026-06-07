import assert from 'assert';
import fs from 'fs';
import path from 'path';

const BASE_URL = 'http://localhost:5000/api';
const USERS_FILE = path.resolve('data/users.json');
const LEADS_FILE = path.resolve('data/leads.json');

// We will backup the files at the start and restore them at the end.
let usersBackup = null;
let leadsBackup = null;

function backupData() {
  if (fs.existsSync(USERS_FILE)) {
    usersBackup = fs.readFileSync(USERS_FILE, 'utf-8');
  }
  if (fs.existsSync(LEADS_FILE)) {
    leadsBackup = fs.readFileSync(LEADS_FILE, 'utf-8');
  }
  console.log('📦 Data files backed up.');
}

function restoreData() {
  if (usersBackup !== null) {
    fs.writeFileSync(USERS_FILE, usersBackup, 'utf-8');
  } else if (fs.existsSync(USERS_FILE)) {
    fs.unlinkSync(USERS_FILE);
  }
  
  if (leadsBackup !== null) {
    fs.writeFileSync(LEADS_FILE, leadsBackup, 'utf-8');
  } else if (fs.existsSync(LEADS_FILE)) {
    fs.unlinkSync(LEADS_FILE);
  }
  console.log('🔄 Data files restored.');
}

async function runTests() {
  console.log('🧪 Starting CRM Authentication & Multi-Tenant Isolation E2E API Tests...');
  
  backupData();

  try {
    // Set up a controlled state for legacy leads
    const testLegacyLeads = [
      {
        _id: "legacy_lead_1",
        name: "Legacy Lead One",
        email: "legacy1@example.com",
        phone: "+15550000001",
        company: "Legacy Corp 1",
        status: "New",
        notes: "Historical legacy lead.",
        createdAt: "2026-06-01T00:00:00.000Z"
      },
      {
        _id: "legacy_lead_2",
        name: "Legacy Lead Two",
        email: "legacy2@example.com",
        phone: "+15550000002",
        company: "Legacy Corp 2",
        status: "Contacted",
        notes: "Historical legacy lead 2.",
        createdAt: "2026-06-02T00:00:00.000Z"
      }
    ];

    // Initialize files: users empty, leads with legacy data
    fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2), 'utf-8');
    fs.writeFileSync(LEADS_FILE, JSON.stringify(testLegacyLeads, null, 2), 'utf-8');
    console.log('🧹 Test database initialized with 0 users and 2 legacy leads.');

    // 1. Test unprotected route access (should return 401)
    console.log('\n1. Verifying Route Protection...');
    const unauthResponse = await fetch(`${BASE_URL}/leads`);
    console.log(`- GET /api/leads status: ${unauthResponse.status}`);
    assert.strictEqual(unauthResponse.status, 401, 'Unauthenticated request should return 401');
    const unauthData = await unauthResponse.json();
    assert.strictEqual(unauthData.success, false);
    console.log('✅ Route Protection verified (rejected unauthenticated user).');

    // 2. Register first user (User A)
    console.log('\n2. Testing First User Registration (User A)...');
    const emailA = `usera_${Math.random().toString(36).substr(2, 5)}@example.com`;
    const password = 'Password123!';
    const registerAResponse = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'User A', email: emailA, password })
    });
    console.log(`- POST /api/auth/register (User A) status: ${registerAResponse.status}`);
    assert.strictEqual(registerAResponse.status, 201, 'User A registration should succeed (201)');
    const registerAData = await registerAResponse.json();
    assert.ok(registerAData.token, 'Token should be returned on registration');
    const tokenA = registerAData.token;
    const userIdA = registerAData.user.id || registerAData.user._id;
    console.log(`✅ User A registered. ID: ${userIdA}`);

    // 3. Verify First-User Migration of Legacy Leads
    console.log('\n3. Verifying Legacy Leads Migration...');
    // Let's read the leads file directly first to see if createdBy is updated
    const leadsOnDisk = JSON.parse(fs.readFileSync(LEADS_FILE, 'utf-8'));
    leadsOnDisk.forEach(l => {
      assert.strictEqual(l.createdBy, userIdA, `Legacy lead ${l._id} should be migrated to User A`);
    });
    console.log('✅ Legacy leads on disk successfully updated with User A\'s owner ID.');

    // 4. Fetch leads list as User A
    console.log('\n4. Verifying User A Dashboard Leads...');
    const leadsAResponse = await fetch(`${BASE_URL}/leads`, {
      headers: { 'Authorization': `Bearer ${tokenA}` }
    });
    assert.strictEqual(leadsAResponse.status, 200);
    const leadsAData = await leadsAResponse.json();
    assert.strictEqual(leadsAData.totalLeads, 2, 'User A should see the 2 migrated legacy leads');
    assert.strictEqual(leadsAData.leads[0].createdBy, userIdA);
    console.log('✅ User A dashboard loaded 2 adopted leads.');

    // 5. Verify stats as User A
    console.log('\n5. Verifying User A Stats...');
    const statsAResponse = await fetch(`${BASE_URL}/leads/stats`, {
      headers: { 'Authorization': `Bearer ${tokenA}` }
    });
    assert.strictEqual(statsAResponse.status, 200);
    const statsAData = await statsAResponse.json();
    assert.strictEqual(statsAData.data.totalLeads, 2);
    assert.strictEqual(statsAData.data.statusCounts.New, 1);
    assert.strictEqual(statsAData.data.statusCounts.Contacted, 1);
    console.log('✅ User A stats verified (total 2 leads).');

    // 6. Register User B (second user)
    console.log('\n6. Testing Second User Registration (User B)...');
    const emailB = `userb_${Math.random().toString(36).substr(2, 5)}@example.com`;
    const registerBResponse = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'User B', email: emailB, password })
    });
    assert.strictEqual(registerBResponse.status, 201, 'User B registration should succeed (201)');
    const registerBData = await registerBResponse.json();
    const tokenB = registerBData.token;
    const userIdB = registerBData.user.id || registerBData.user._id;
    console.log(`✅ User B registered. ID: ${userIdB}`);

    // 7. Verify User B starts with an empty dashboard
    console.log('\n7. Verifying User B Dashboard (Empty)...');
    const leadsBResponse = await fetch(`${BASE_URL}/leads`, {
      headers: { 'Authorization': `Bearer ${tokenB}` }
    });
    assert.strictEqual(leadsBResponse.status, 200);
    const leadsBData = await leadsBResponse.json();
    assert.strictEqual(leadsBData.totalLeads, 0, 'User B should see 0 leads');
    assert.strictEqual(leadsBData.leads.length, 0);
    console.log('✅ User B dashboard is empty.');

    // 8. Verify stats as User B (Empty)
    console.log('\n8. Verifying User B Stats (Zero)...');
    const statsBResponse = await fetch(`${BASE_URL}/leads/stats`, {
      headers: { 'Authorization': `Bearer ${tokenB}` }
    });
    assert.strictEqual(statsBResponse.status, 200);
    const statsBData = await statsBResponse.json();
    assert.strictEqual(statsBData.data.totalLeads, 0);
    assert.strictEqual(statsBData.data.statusCounts.New, 0);
    console.log('✅ User B stats are all zero.');

    // 9. Verify User B cannot access User A's leads (Security / Isolation)
    console.log('\n9. Testing Multi-Tenant Access Control (Security Isolation)...');
    // Try to get User A's lead as User B
    const getLeadBResponse = await fetch(`${BASE_URL}/leads/legacy_lead_1`, {
      headers: { 'Authorization': `Bearer ${tokenB}` }
    });
    console.log(`- GET User A's lead as User B status: ${getLeadBResponse.status}`);
    assert.ok(getLeadBResponse.status === 400 || getLeadBResponse.status === 404, 'User B should be blocked (400 or 404)');
    
    // Try to update User A's lead as User B
    const updateLeadBResponse = await fetch(`${BASE_URL}/leads/legacy_lead_1`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokenB}`
      },
      body: JSON.stringify({ status: 'Qualified' })
    });
    console.log(`- PUT User A's lead as User B status: ${updateLeadBResponse.status}`);
    assert.ok(updateLeadBResponse.status === 400 || updateLeadBResponse.status === 404, 'User B update attempt should be blocked');

    // Try to delete User A's lead as User B
    const deleteLeadBResponse = await fetch(`${BASE_URL}/leads/legacy_lead_1`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${tokenB}` }
    });
    console.log(`- DELETE User A's lead as User B status: ${deleteLeadBResponse.status}`);
    assert.ok(deleteLeadBResponse.status === 400 || deleteLeadBResponse.status === 404, 'User B delete attempt should be blocked');
    console.log('✅ Multi-tenant isolation verified (User B blocked from accessing User A\'s leads).');

    // 10. User B creates a lead
    console.log('\n10. User B Creating a New Lead...');
    const createBResponse = await fetch(`${BASE_URL}/leads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokenB}`
      },
      body: JSON.stringify({
        name: 'Lead of User B',
        email: 'b_lead@example.com',
        phone: '+15559990000',
        company: 'User B Company',
        status: 'New',
        notes: 'Lead created by User B.'
      })
    });
    assert.strictEqual(createBResponse.status, 201);
    const createBData = await createBResponse.json();
    const leadIdB = createBData.data._id;
    console.log(`✅ Lead B created successfully. ID: ${leadIdB}`);

    // 11. Verify User B can see only Lead B
    console.log('\n11. Verifying User B Dashboard contains only their lead...');
    const leadsBRefetched = await (await fetch(`${BASE_URL}/leads`, {
      headers: { 'Authorization': `Bearer ${tokenB}` }
    })).json();
    assert.strictEqual(leadsBRefetched.totalLeads, 1);
    assert.strictEqual(leadsBRefetched.leads[0]._id, leadIdB);
    console.log('✅ User B dashboard contains exactly 1 lead.');

    // 12. Verify User A cannot see Lead B
    console.log('\n12. Verifying User A Dashboard remains isolated...');
    const leadsARefetched = await (await fetch(`${BASE_URL}/leads`, {
      headers: { 'Authorization': `Bearer ${tokenA}` }
    })).json();
    assert.strictEqual(leadsARefetched.totalLeads, 2);
    const hasLeadB = leadsARefetched.leads.some(l => l._id === leadIdB);
    assert.strictEqual(hasLeadB, false, 'User A should NOT see User B\'s lead');
    console.log('✅ User A dashboard remains isolated (does not show User B\'s lead).');

    console.log('\n🎉 ALL SECURITY, ISOLATION, AND MIGRATION TESTS PASSED SUCCESSFULLY! 🎉');
  } catch (err) {
    console.error('\n❌ TEST SUITE FAILURE:', err.message);
    restoreData();
    process.exit(1);
  }

  restoreData();
}

runTests();
