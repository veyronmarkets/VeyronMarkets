const { supabaseAdmin } = require('../supabaseAdmin')

exports.handler = async function(event, context) {
  try {
    const body = JSON.parse(event.body || '{}')
    const { user_id, wallet_id, amount, currency = 'USD', metadata = {} } = body

    if (!user_id || !wallet_id || !amount) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Missing required fields' }) }
    }

    // Create a pending transaction
    const { data, error } = await supabaseAdmin
      .from('transactions')
      .insert([{ wallet_id, user_id, type: 'deposit', amount, currency, status: 'pending', metadata }])
      .select('*')

    if (error) {
      console.error('Create transaction error', error)
      return { statusCode: 500, body: JSON.stringify({ error: error.message }) }
    }

    const tx = data[0]

    // Return a mock client token for frontend to simulate a payment flow
    const clientToken = `mock_payment_${tx.id}`

    return {
      statusCode: 200,
      body: JSON.stringify({ transaction: tx, clientToken })
    }
  } catch (err) {
    console.error(err)
    return { statusCode: 500, body: JSON.stringify({ error: 'Internal error' }) }
  }
}
