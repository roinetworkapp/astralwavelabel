import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Text,
  Section,
  Row,
  Column,
  Img,
} from 'npm:@react-email/components@0.0.22'
import * as React from 'npm:react@18.3.1'

interface VerificationEmailProps {
  supabase_url: string
  email_action_type: string
  redirect_to: string
  token_hash: string
  token: string
  user_email: string
}

export const VerificationEmail = ({
  token,
  supabase_url,
  email_action_type,
  redirect_to,
  token_hash,
  user_email,
}: VerificationEmailProps) => (
  <Html>
    <Head />
    <Preview>Confirme seu cadastro na Astral Wave</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Row>
            <Column>
              <Heading style={h1}>Bem-vindo à Astral Wave!</Heading>
            </Column>
          </Row>
        </Section>

        <Section style={content}>
          <Text style={text}>
            Olá! Obrigado por se cadastrar na <strong>Astral Wave</strong>.
          </Text>
          
          <Text style={text}>
            Para completar seu cadastro e ter acesso completo à plataforma, confirme seu email clicando no botão abaixo:
          </Text>

          <Section style={buttonContainer}>
            <Link
              href={`${supabase_url}/auth/v1/verify?token=${token_hash}&type=${email_action_type}&redirect_to=${redirect_to}`}
              style={button}
            >
              Confirmar Email
            </Link>
          </Section>

          <Text style={smallText}>
            Ou copie e cole este código de verificação temporário:
          </Text>
          
          <Section style={codeContainer}>
            <Text style={code}>{token}</Text>
          </Section>

          <Text style={footerText}>
            Se você não se cadastrou na Astral Wave, pode ignorar este email com segurança.
          </Text>
        </Section>

        <Section style={footer}>
          <Text style={footerLink}>
            <Link href="https://astralwave.com" style={link}>
              Astral Wave
            </Link>
            <br />
            Sua plataforma de música eletrônica
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export default VerificationEmail

const main = {
  backgroundColor: '#0a0a0a',
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif',
}

const container = {
  margin: '0 auto',
  padding: '20px 0 48px',
  maxWidth: '600px',
}

const header = {
  padding: '32px 24px',
  textAlign: 'center' as const,
  background: 'linear-gradient(135deg, #8B5CF6, #06B6D4)',
  borderRadius: '12px 12px 0 0',
}

const content = {
  padding: '32px 24px',
  backgroundColor: '#111111',
  borderRadius: '0 0 12px 12px',
}

const h1 = {
  color: '#ffffff',
  fontSize: '28px',
  fontWeight: 'bold',
  margin: '0',
  textAlign: 'center' as const,
}

const text = {
  color: '#e5e5e5',
  fontSize: '16px',
  lineHeight: '26px',
  margin: '16px 0',
}

const smallText = {
  color: '#a3a3a3',
  fontSize: '14px',
  lineHeight: '24px',
  margin: '16px 0 8px',
}

const buttonContainer = {
  textAlign: 'center' as const,
  margin: '32px 0',
}

const button = {
  backgroundColor: '#8B5CF6',
  borderRadius: '8px',
  color: '#ffffff',
  fontSize: '16px',
  fontWeight: 'bold',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '16px 32px',
  border: 'none',
  cursor: 'pointer',
}

const codeContainer = {
  backgroundColor: '#1a1a1a',
  border: '1px solid #333333',
  borderRadius: '8px',
  padding: '16px',
  margin: '16px 0',
  textAlign: 'center' as const,
}

const code = {
  color: '#8B5CF6',
  fontSize: '18px',
  fontWeight: 'bold',
  letterSpacing: '2px',
  margin: '0',
}

const footerText = {
  color: '#a3a3a3',
  fontSize: '14px',
  lineHeight: '24px',
  margin: '32px 0 16px',
}

const footer = {
  borderTop: '1px solid #333333',
  padding: '24px 24px 0',
  textAlign: 'center' as const,
}

const footerLink = {
  color: '#a3a3a3',
  fontSize: '12px',
  lineHeight: '20px',
  margin: '0',
}

const link = {
  color: '#8B5CF6',
  textDecoration: 'none',
}