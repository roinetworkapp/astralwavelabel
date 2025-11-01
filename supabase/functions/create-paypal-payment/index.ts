import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PayPalAccessTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

interface PayPalOrder {
  id: string;
  status: string;
  links: Array<{
    href: string;
    rel: string;
    method: string;
  }>;
}

serve(async (req) => {
  console.log("PayPal payment function called");

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Create Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get user from auth header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("No authorization header");
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error("User not authenticated");
    }

    // Parse request body
    const { trackId, amount, currency = "BRL" } = await req.json();
    
    if (!trackId || !amount) {
      throw new Error("Track ID and amount are required");
    }

    // Get PayPal settings from database
    const { data: settings, error: settingsError } = await supabase
      .from('shopping_settings')
      .select('paypal_client_id, paypal_client_secret, paypal_environment, payment_success_url, payment_cancel_url')
      .single();

    if (settingsError || !settings) {
      throw new Error("PayPal settings not configured");
    }

    const { paypal_client_id, paypal_client_secret, paypal_environment } = settings;
    
    if (!paypal_client_id || !paypal_client_secret) {
      throw new Error("PayPal credentials not configured");
    }

    // PayPal API URLs
    const baseUrl = paypal_environment === 'live' 
      ? 'https://api-m.paypal.com'
      : 'https://api-m.sandbox.paypal.com';

    // Get PayPal access token
    const tokenResponse = await fetch(`${baseUrl}/v1/oauth2/token`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Accept-Language': 'en_US',
        'Authorization': `Basic ${btoa(`${paypal_client_id}:${paypal_client_secret}`)}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    });

    if (!tokenResponse.ok) {
      throw new Error(`Failed to get PayPal access token: ${tokenResponse.statusText}`);
    }

    const tokenData: PayPalAccessTokenResponse = await tokenResponse.json();

    // Get track details
    const { data: track, error: trackError } = await supabase
      .from('tracks')
      .select('title')
      .eq('id', trackId)
      .single();

    if (trackError || !track) {
      throw new Error("Track not found");
    }

    // Create PayPal order
    const orderPayload = {
      intent: 'CAPTURE',
      purchase_units: [
        {
          amount: {
            currency_code: currency,
            value: (amount / 100).toFixed(2), // Convert cents to currency unit
          },
          description: `Download: ${track.title}`,
        },
      ],
      application_context: {
        return_url: settings.payment_success_url || `${new URL(req.url).origin}/payment-success`,
        cancel_url: settings.payment_cancel_url || `${new URL(req.url).origin}/payment-cancel`,
      },
    };

    const orderResponse = await fetch(`${baseUrl}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokenData.access_token}`,
      },
      body: JSON.stringify(orderPayload),
    });

    if (!orderResponse.ok) {
      throw new Error(`Failed to create PayPal order: ${orderResponse.statusText}`);
    }

    const order: PayPalOrder = await orderResponse.json();

    // Store order in database
    const { error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        track_id: trackId,
        paypal_order_id: order.id,
        amount,
        currency,
        status: 'pending',
        payment_method: 'paypal',
      });

    if (orderError) {
      console.error('Error storing order:', orderError);
      throw new Error("Failed to store order");
    }

    // Find the approval URL
    const approvalUrl = order.links.find(link => link.rel === 'approve')?.href;
    
    if (!approvalUrl) {
      throw new Error("No approval URL found in PayPal response");
    }

    console.log("PayPal order created successfully:", order.id);

    return new Response(
      JSON.stringify({ 
        paypal_order_id: order.id,
        approval_url: approvalUrl,
        status: order.status 
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );

  } catch (error) {
    console.error("Error in PayPal payment function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});