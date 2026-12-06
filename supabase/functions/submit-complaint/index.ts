import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { clientIp, rateLimited } from '../_shared/security.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SubmitBody {
  company_id: string;
  reporter_email: string;
  reporter_name?: string;
  title: string;
  description: string;
  category: string;
  severity: number;
  evidence_url?: string;
  incident_date?: string;
}

const VALID_CATEGORIES = ['service_quality', 'support', 'billing', 'downtime', 'cancellation', 'misleading_advertising', 'other'];

async function hashIp(ip: string): Promise<string> {
  const data = new TextEncoder().encode(ip + (Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''));
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function generateToken(): string {
  const arr = new Uint8Array(32);
  crypto.getRandomValues(arr);
  return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
}

const FROM_EMAIL = 'Elige Tu Hosting <onboarding@resend.dev>';
const SITE_URL = 'https://eligetuhosting.cl';

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}

async function sendVerificationEmail(to: string, title: string, verifyUrl: string) {
  const key = Deno.env.get('RESEND_API_KEY');
  if (!key) throw new Error('RESEND_API_KEY not configured');
  const html = `
    <div style="font-family:system-ui,Arial,sans-serif;line-height:1.6">
      <h2>Verifica tu reclamo</h2>
      <p>Recibimos tu reclamo: <strong>${esc(title)}</strong></p>
      <p>Para publicarlo necesitamos confirmar tu correo. Haz clic en el siguiente enlace:</p>
      <p><a href="${verifyUrl}" style="background:#1d4ed8;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">Verificar mi reclamo</a></p>
      <p>O copia esta dirección en tu navegador:<br><span style="word-break:break-all">${verifyUrl}</span></p>
      <p style="color:#666;font-size:13px">Si no enviaste este reclamo, ignora este correo.</p>
    </div>`;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM_EMAIL, to: [to], subject: 'Verifica tu reclamo — Elige Tu Hosting', html }),
  });
  if (!res.ok) {
    const txt = await res.text();
    console.error('Resend error', res.status, txt);
    throw new Error(`Resend failed: ${res.status}`);
  }
  return res.json();
}


Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    // Freno por IP: cada envío dispara un correo, así que se limita la ráfaga.
    if (rateLimited(`complaint:${clientIp(req)}`, 5, 60 * 60_000)) {
      return new Response(JSON.stringify({ error: 'Demasiados envíos. Intenta nuevamente más tarde.' }), { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const body = await req.json() as SubmitBody;

    // Validation
    if (!body.company_id || !body.reporter_email || !body.title || !body.description) {
      return new Response(JSON.stringify({ error: 'Faltan campos obligatorios' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.reporter_email)) {
      return new Response(JSON.stringify({ error: 'Email inválido' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    if (body.title.length < 10 || body.title.length > 200) {
      return new Response(JSON.stringify({ error: 'Título debe tener entre 10 y 200 caracteres' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    if (body.description.length < 50 || body.description.length > 5000) {
      return new Response(JSON.stringify({ error: 'Descripción debe tener entre 50 y 5000 caracteres' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    if (!VALID_CATEGORIES.includes(body.category)) {
      return new Response(JSON.stringify({ error: 'Categoría inválida' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    if (body.severity < 1 || body.severity > 5) {
      return new Response(JSON.stringify({ error: 'Severidad inválida' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown';
    const ip_hash = await hashIp(ip);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Check duplicates by ip_hash + company in last 24h (anti-spam)
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count } = await supabase
      .from('public_complaints')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', body.company_id)
      .eq('ip_hash', ip_hash)
      .gte('created_at', since);

    if ((count ?? 0) >= 3) {
      return new Response(JSON.stringify({ error: 'Has enviado demasiados reclamos sobre esta empresa recientemente' }), { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // Tope por destinatario y por IP en 24 h: impide usar el formulario para
    // bombardear con correos de verificación una dirección ajena.
    const recipient = body.reporter_email.toLowerCase().trim();
    const [{ count: sentToRecipient }, { count: sentFromIp }] = await Promise.all([
      supabase.from('public_complaints').select('id', { count: 'exact', head: true })
        .eq('reporter_email', recipient).gte('created_at', since),
      supabase.from('public_complaints').select('id', { count: 'exact', head: true })
        .eq('ip_hash', ip_hash).gte('created_at', since),
    ]);
    if ((sentToRecipient ?? 0) >= 2 || (sentFromIp ?? 0) >= 5) {
      return new Response(JSON.stringify({ error: 'Ya hay reclamos recientes pendientes de verificación para ese correo. Revisa tu bandeja o intenta mañana.' }), { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // Insert complaint
    const { data: complaint, error: insertError } = await supabase
      .from('public_complaints')
      .insert({
        company_id: body.company_id,
        reporter_email: body.reporter_email.toLowerCase().trim(),
        reporter_name: body.reporter_name?.trim() ?? null,
        title: body.title.trim(),
        description: body.description.trim(),
        category: body.category,
        severity: body.severity,
        evidence_url: body.evidence_url?.trim() ?? null,
        incident_date: body.incident_date ?? null,
        ip_hash,
        status: 'pending_verification',
        email_verified: false,
      })
      .select('id')
      .single();

    if (insertError) throw insertError;

    // Generate verification token (solo viaja por email, nunca en la respuesta)
    const token = generateToken();
    const { error: tokenError } = await supabase.from('complaint_verifications').insert({
      complaint_id: complaint.id,
      token,
      email: body.reporter_email.toLowerCase().trim(),
    });
    if (tokenError) throw tokenError;

    const verifyUrl = `${SITE_URL}/verificar-reclamo?token=${token}`;

    try {
      await sendVerificationEmail(body.reporter_email.toLowerCase().trim(), body.title.trim(), verifyUrl);
    } catch (mailErr) {
      console.error('[submit-complaint] email error', mailErr);
      return new Response(JSON.stringify({
        error: 'No pudimos enviar el correo de verificación. Intenta nuevamente más tarde.',
      }), { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    return new Response(JSON.stringify({
      message: 'Te enviamos un correo con un enlace para verificar el reclamo.',
    }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Error desconocido';
    console.error('[submit-complaint]', msg);
    return new Response(JSON.stringify({ error: msg }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
