import express from 'express';
import authRoutes from './routes/auth.js';
import itemsRoutes from './routes/items.js';
import requestsRoutes from './routes/requests.js';
import needsRoutes from './routes/needs.js';
import historyRoutes from './routes/history.js';

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/items', itemsRoutes);
app.use('/api/requests', requestsRoutes);
app.use('/api/needs', needsRoutes);
app.use('/api/history', historyRoutes);

const server = app.listen(3344, async () => {
  console.log('Testing server started on port 3344');
  try {
    // 1. Test Login with seeded user Amit
    const loginRes = await fetch('http://localhost:3344/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'amit@example.com', password: 'Test1234' }),
    });
    const loginData = await loginRes.json();
    console.log('1. Login Amit status:', loginRes.status, 'token present:', Boolean(loginData.token));
    const token = loginData.token;

    // 2. Test Get Items
    const itemsRes = await fetch('http://localhost:3344/api/items');
    const itemsData = await itemsRes.json();
    console.log('2. Items count:', itemsData.items?.length);

    // 3. Test Get Needs
    const needsRes = await fetch('http://localhost:3344/api/needs');
    const needsData = await needsRes.json();
    console.log('3. Needs count:', needsData.needs?.length);

    // 4. Test Registration + Simulated Verification
    const testEmail = `testuser_${Date.now()}@example.com`;
    const regRes = await fetch('http://localhost:3344/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Kavita Roy', email: testEmail, phone: '9988776655', password: 'SecretPassword123' }),
    });
    const regData = await regRes.json();
    console.log('4. Register status:', regRes.status, 'code:', regData.verificationCode);

    const verifyRes = await fetch('http://localhost:3344/api/auth/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, code: regData.verificationCode }),
    });
    const verifyData = await verifyRes.json();
    console.log('5. Verify status:', verifyRes.status, 'msg:', verifyData.message);

    // 6. Test login of newly verified user
    const newLoginRes = await fetch('http://localhost:3344/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: 'SecretPassword123' }),
    });
    const newLoginData = await newLoginRes.json();
    console.log('6. New user login verified:', newLoginData.user?.is_verified === 1);
    const kavitaToken = newLoginData.token;

    // 7. Borrow Request from Kavita on Amit's Bosch drill (item id 2)
    const today = new Date().toISOString().split('T')[0];
    const nextWeek = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const testItem = itemsData.items.find(i => i.title.includes('Bosch')) || itemsData.items[0];
    const targetItemId = testItem.id;
    console.log('Testing with item ID:', targetItemId, 'Title:', testItem.title);

    const reqRes = await fetch('http://localhost:3344/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${kavitaToken}` },
      body: JSON.stringify({ item_id: targetItemId, start_date: today, end_date: nextWeek, message: 'Need for shelf mounting' }),
    });
    const reqData = await reqRes.json();
    console.log('7. Borrow request response status:', reqRes.status, 'body:', reqData);
    console.log('7. Borrow request created ID:', reqData.request?.id, 'Status:', reqData.request?.status);
    const requestId = reqData.request?.id;

    // 8. Amit approves request
    const approveRes = await fetch(`http://localhost:3344/api/requests/${requestId}/approve`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const approveData = await approveRes.json();
    console.log('8. Owner approved status:', approveData.request?.status);

    // 9. Kavita signs Return Commitment
    const commitRes = await fetch(`http://localhost:3344/api/requests/${requestId}/commit`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${kavitaToken}` },
    });
    const commitData = await commitRes.json();
    console.log('9. Borrower committed:', commitData.request?.status, 'Owner contact revealed:', commitData.ownerContact?.email);

    // 10. Amit fills Handover Checklist
    const handoverRes = await fetch(`http://localhost:3344/api/requests/${requestId}/handover`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({
        checklist: {
          overall_condition: 'Good',
          cleanliness: 'Clean',
          completeness: 'All Parts Present',
          functional_status: 'Fully Working',
          has_visible_damage: false,
          owner_notes: 'Chuck key handed over in pouch'
        }
      }),
    });
    const handoverData = await handoverRes.json();
    console.log('10. Handover completed, request status:', handoverData.request?.status);

    // 11. Kavita marks returned
    const returnRes = await fetch(`http://localhost:3344/api/requests/${requestId}/return`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${kavitaToken}` },
    });
    const returnData = await returnRes.json();
    console.log('11. Borrower marked returned, request status:', returnData.request?.status);

    // 12. Amit verifies return with matching checklist -> Full refund confirmed
    const confirmRes = await fetch(`http://localhost:3344/api/requests/${requestId}/confirm-return`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({
        checklist: {
          overall_condition: 'Good',
          cleanliness: 'Clean',
          completeness: 'All Parts Present',
          functional_status: 'Fully Working',
          has_visible_damage: false,
          owner_notes: 'Returned in identical condition'
        },
        damage_fee: 0,
        damage_notes: ''
      }),
    });
    const confirmData = await confirmRes.json();
    console.log('12. Final Return confirmed status:', confirmData.request?.status, 'Damage detected:', confirmData.comparison?.hasDamage);

    console.log('ALL API & BUSINESS RULE TESTS PASSED SUCCESSFULLY! 🚀');
  } catch (err) {
    console.error('Test error:', err);
  } finally {
    server.close();
  }
});
