// WorkSetu Supabase Edge Function: Isolated Future Payment Gateway Adapter (Razorpay)
// Disabled by default until RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are configured.
// Never simulates successful financial transactions.

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const keyId = Deno.env.get('RAZORPAY_KEY_ID');
  const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET');

  if (!keyId || !keySecret) {
    return new Response(
      JSON.stringify({
        configured: false,
        message: 'Online payment gateway is not configured. Use direct Cash/UPI/Bank Transfer recording.',
      }),
      { status: 501, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  return new Response(
    JSON.stringify({ configured: true, provider: 'razorpay' }),
    { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
});
