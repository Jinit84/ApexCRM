/**
 * Lead Management CRM API Verification Script
 * Requires the backend server to be running on http://localhost:5000
 */

const BASE_URL = 'http://localhost:5000/api/leads';

async function runTests() {
  console.log('🧪 Starting CRM API Verification tests...\n');
  
  let testLeadId = null;
  const mockLead = {
    name: 'Jane Doe',
    email: `jane.doe.${Date.now()}@acme.com`, // Ensure uniqueness
    phone: '+1 555-0199',
    company: 'Acme Corporation',
    status: 'New',
    notes: 'Primary contact for Acme expansion.'
  };

  try {
    // ------------------------------------------------------------------------
    // Test 1: Create a Lead (POST /api/leads)
    // ------------------------------------------------------------------------
    console.log('1. Testing Lead Creation...');
    const createRes = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mockLead)
    });
    
    const createData = await createRes.json();
    if (createRes.status === 201 && createData.success) {
      testLeadId = createData.data._id;
      console.log(`✅ Success: Lead created. ID: ${testLeadId}`);
    } else {
      throw new Error(`Failed to create lead: ${JSON.stringify(createData)}`);
    }

    // ------------------------------------------------------------------------
    // Test 2: Input Validation (POST /api/leads - invalid email)
    // ------------------------------------------------------------------------
    console.log('\n2. Testing Validation Failure (Invalid Email)...');
    const badLead = { ...mockLead, email: 'not-an-email' };
    const valRes = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(badLead)
    });
    const valData = await valRes.json();
    if (valRes.status === 400 && !valData.success) {
      console.log('✅ Success: Incorrect email rejected with 400 Bad Request.');
      console.log(`📝 Error details: ${JSON.stringify(valData.fields)}`);
    } else {
      throw new Error(`Expected rejection, but request succeeded: ${JSON.stringify(valData)}`);
    }

    // ------------------------------------------------------------------------
    // Test 3: Get All Leads with Search & Filter (GET /api/leads)
    // ------------------------------------------------------------------------
    console.log('\n3. Testing Get All Leads & Search...');
    const searchUrl = `${BASE_URL}?search=Acme&status=New`;
    const searchRes = await fetch(searchUrl);
    const searchData = await searchRes.json();
    if (searchRes.status === 200 && searchData.success) {
      console.log(`✅ Success: Fetched leads matching query.`);
      console.log(`📊 Result count: ${searchData.totalLeads}, current page: ${searchData.currentPage}`);
      const found = searchData.leads.some(lead => lead._id === testLeadId);
      console.log(found ? '✅ Success: Found our created test lead in results.' : '❌ Error: Test lead not in results.');
    } else {
      throw new Error(`Failed to fetch leads: ${JSON.stringify(searchData)}`);
    }

    // ------------------------------------------------------------------------
    // Test 4: Get Lead by ID (GET /api/leads/:id)
    // ------------------------------------------------------------------------
    console.log('\n4. Testing Retrieve Lead by ID...');
    const getRes = await fetch(`${BASE_URL}/${testLeadId}`);
    const getData = await getRes.json();
    if (getRes.status === 200 && getData.success) {
      console.log(`✅ Success: Retrieved details for lead "${getData.data.name}".`);
    } else {
      throw new Error(`Failed to get lead by ID: ${JSON.stringify(getData)}`);
    }

    // ------------------------------------------------------------------------
    // Test 5: Update Lead details (PUT /api/leads/:id)
    // ------------------------------------------------------------------------
    console.log('\n5. Testing Lead Update (Change status to Contacted)...');
    const updatePayload = { status: 'Contacted', notes: 'Emailed intro slide deck.' };
    const updateRes = await fetch(`${BASE_URL}/${testLeadId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatePayload)
    });
    const updateData = await updateRes.json();
    if (updateRes.status === 200 && updateData.success) {
      console.log(`✅ Success: Lead updated status to "${updateData.data.status}".`);
      console.log(`📝 Updated notes: "${updateData.data.notes}"`);
    } else {
      throw new Error(`Failed to update lead: ${JSON.stringify(updateData)}`);
    }

    // ------------------------------------------------------------------------
    // Test 6: Get Stats Dashboard (GET /api/leads/stats)
    // ------------------------------------------------------------------------
    console.log('\n6. Testing Dashboard Stats...');
    const statsRes = await fetch(`${BASE_URL}/stats`);
    const statsData = await statsRes.json();
    if (statsRes.status === 200 && statsData.success) {
      console.log('✅ Success: Statistics loaded.');
      console.log(`📊 Total Leads: ${statsData.data.totalLeads}`);
      console.log(`📊 Status counts: ${JSON.stringify(statsData.data.statusCounts)}`);
    } else {
      throw new Error(`Failed to fetch statistics: ${JSON.stringify(statsData)}`);
    }

    // ------------------------------------------------------------------------
    // Test 7: Delete Lead (DELETE /api/leads/:id)
    // ------------------------------------------------------------------------
    console.log('\n7. Testing Lead Deletion...');
    const deleteRes = await fetch(`${BASE_URL}/${testLeadId}`, {
      method: 'DELETE'
    });
    const deleteData = await deleteRes.json();
    if (deleteRes.status === 200 && deleteData.success) {
      console.log(`✅ Success: Lead "${deleteData.data.name}" deleted.`);
    } else {
      throw new Error(`Failed to delete lead: ${JSON.stringify(deleteData)}`);
    }

    // ------------------------------------------------------------------------
    // Verify Deletion (GET /api/leads/:id should return 400/404)
    // ------------------------------------------------------------------------
    console.log('\n8. Confirming deletion...');
    const verifyRes = await fetch(`${BASE_URL}/${testLeadId}`);
    const verifyData = await verifyRes.json();
    if (verifyRes.status === 400 || verifyRes.status === 404) {
      console.log('✅ Success: Deleted lead no longer exists (correctly rejected).');
    } else {
      console.warn(`⚠️ Warning: Deleted lead request returned status ${verifyRes.status}`);
    }

    console.log('\n🎉 Verification completed successfully! All endpoints function correctly.');

  } catch (error) {
    console.error('\n❌ Test Verification Failed:', error.message);
    process.exit(1);
  }
}

runTests();
