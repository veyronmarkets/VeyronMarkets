#!/usr/bin/env node
const { supabaseAdmin } = require('../functions/supabaseAdmin')
const { TradingEngine } = require('../src/lib/tradingEngine')

async function run() {
  const eng = new TradingEngine(supabaseAdmin)
  await eng.runOnce()
  console.log('Trading worker executed')
}

run().catch(err=>{ console.error(err); process.exit(1) })
