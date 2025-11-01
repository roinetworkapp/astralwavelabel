-- Create shopping_settings table for payment and cart configuration
CREATE TABLE public.shopping_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stripe_public_key TEXT,
  stripe_secret_key TEXT,
  payment_success_url TEXT,
  payment_cancel_url TEXT,
  currency TEXT DEFAULT 'BRL',
  tax_rate NUMERIC DEFAULT 0.00,
  shipping_cost NUMERIC DEFAULT 0.00,
  free_shipping_threshold NUMERIC DEFAULT 0.00,
  terms_url TEXT,
  privacy_url TEXT,
  return_policy_url TEXT,
  contact_email TEXT,
  webhook_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.shopping_settings ENABLE ROW LEVEL SECURITY;

-- Create policy for admins to manage shopping settings
CREATE POLICY "Admins can manage shopping settings" 
ON public.shopping_settings 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Add trigger for automatic timestamp updates
CREATE TRIGGER update_shopping_settings_updated_at
BEFORE UPDATE ON public.shopping_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();