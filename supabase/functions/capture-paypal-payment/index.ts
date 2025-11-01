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

interface PayPalCaptureResponse {
  id: string;
  status: string;
  purchase_units: Array<{
    payments: {
      captures: Array<{
        id: string;
        status: string;
        amount: {
          currency_code: string;
          value: string;
        };
      }>;
    };
  }>;
}

serve(async (req) => {
  console.log("PayPal capture function called");

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Create Supabase client with service role key for admin operations
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Parse request body
    const { paypal_order_id } = await req.json();
    
    if (!paypal_order_id) {
      throw new Error("PayPal order ID is required");
    }

    console.log("Processing PayPal order:", paypal_order_id);

    // Get order from database
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('paypal_order_id', paypal_order_id)
      .single();

    if (orderError || !order) {
      throw new Error("Order not found");
    }

    // Get PayPal settings
    const { data: settings, error: settingsError } = await supabase
      .from('shopping_settings')
      .select('paypal_client_id, paypal_client_secret, paypal_environment')
      .single();

    if (settingsError || !settings) {
      throw new Error("PayPal settings not configured");
    }

    const { paypal_client_id, paypal_client_secret, paypal_environment } = settings;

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

    // Capture the PayPal order
    const captureResponse = await fetch(`${baseUrl}/v2/checkout/orders/${paypal_order_id}/capture`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokenData.access_token}`,
      },
    });

    if (!captureResponse.ok) {
      throw new Error(`Failed to capture PayPal order: ${captureResponse.statusText}`);
    }

    const captureData: PayPalCaptureResponse = await captureResponse.json();
    console.log("PayPal capture response:", captureData);

    // Check if capture was successful
    const captureStatus = captureData.status;
    const isSuccess = captureStatus === 'COMPLETED';

    // Get track details for generating download URL
    const { data: track, error: trackError } = await supabase
      .from('tracks')
      .select('audio_url, title')
      .eq('id', order.track_id)
      .single();

    if (trackError || !track) {
      throw new Error("Track not found");
    }

    // Update order status and add download URL if successful
    const updateData: any = {
      status: isSuccess ? 'paid' : 'failed',
      updated_at: new Date().toISOString(),
    };

    // Generate download URL for successful payments
    if (isSuccess && track.audio_url) {
      updateData.download_url = track.audio_url;
    }

    const { error: updateError } = await supabase
      .from('orders')
      .update(updateData)
      .eq('id', order.id);

    if (updateError) {
      console.error('Error updating order:', updateError);
      throw new Error("Failed to update order status");
    }

    console.log(`Order ${order.id} updated with status: ${updateData.status}`);

    return new Response(
      JSON.stringify({
        success: isSuccess,
        order_id: order.id,
        paypal_order_id,
        status: captureStatus,
        download_url: updateData.download_url || null,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );

  } catch (error) {
    console.error("Error in PayPal capture function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});