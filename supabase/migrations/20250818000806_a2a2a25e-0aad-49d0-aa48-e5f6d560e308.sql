-- Atualizar tabela shopping_settings para suportar PayPal ao invés de Stripe
ALTER TABLE public.shopping_settings 
DROP COLUMN IF EXISTS stripe_public_key,
DROP COLUMN IF EXISTS stripe_secret_key;

-- Adicionar colunas para PayPal
ALTER TABLE public.shopping_settings 
ADD COLUMN paypal_client_id TEXT,
ADD COLUMN paypal_client_secret TEXT,
ADD COLUMN paypal_environment TEXT DEFAULT 'sandbox' CHECK (paypal_environment IN ('sandbox', 'live'));

-- Criar tabela para configurações de login social
CREATE TABLE public.social_auth_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  google_enabled BOOLEAN DEFAULT false,
  google_client_id TEXT,
  google_client_secret TEXT,
  facebook_enabled BOOLEAN DEFAULT false,
  facebook_app_id TEXT,
  facebook_app_secret TEXT,
  twitter_enabled BOOLEAN DEFAULT false,
  twitter_client_id TEXT,
  twitter_client_secret TEXT,
  linkedin_enabled BOOLEAN DEFAULT false,
  linkedin_client_id TEXT,
  linkedin_client_secret TEXT,
  github_enabled BOOLEAN DEFAULT false,
  github_client_id TEXT,
  github_client_secret TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Habilitar RLS na tabela
ALTER TABLE public.social_auth_settings ENABLE ROW LEVEL SECURITY;

-- Política para admins gerenciarem configurações sociais
CREATE POLICY "Admins can manage social auth settings" ON public.social_auth_settings
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- Trigger para atualizar updated_at
CREATE TRIGGER update_social_auth_settings_updated_at
  BEFORE UPDATE ON public.social_auth_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Atualizar a tabela orders para ter informações sobre processamento PayPal
ALTER TABLE public.orders 
DROP COLUMN IF EXISTS stripe_session_id,
ADD COLUMN paypal_order_id TEXT,
ADD COLUMN payment_method TEXT DEFAULT 'paypal' CHECK (payment_method IN ('paypal', 'pix', 'card'));