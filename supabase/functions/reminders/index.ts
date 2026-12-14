// Supabase Edge Function: Zinapoya reminders (spec S20, 4.6).
//   POST {"action":"public-key"}   → the public push key the website needs to turn phone push on.
//   POST {"action":"telegram-bot"} → the Telegram bot's username, for the "Connect Telegram" link (or null).
//   POST from the hourly pg_cron job (header x-cron-secret) → sends this hour's reminders.
// Each student's settings live in public.reminder_settings (migration 14). Students without a row keep the
// old behaviour: phone push at 19:00 Tashkent time on days with no practice.
// Rules (same as src/features/cefr-speaking/lib/reminders.js — keep the two in step):
//   daily reminder at the chosen hour only if not practised today · streak rescue at 22:00 · exam countdown
//   on Mondays · at most 2 a day · never in quiet hours · after 3 ignored days one calm message a week.
// Channels: phone push (web push) and Telegram (secret TELEGRAM_BOT_TOKEN, same bot as the contact form).
// The Telegram webhook (function "telegram") is registered automatically on the first hourly run.
// No other secrets: push keys and the cron secret live in public.app_secrets (server-only).
// "Verify JWT" must be OFF for this function.
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const BOT = Deno.env.get('TELEGRAM_BOT_TOKEN') ?? '';
const SITE = 'https://zinapoya.vercel.app';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

async function secret(key: string) {
  const { data } = await admin.from('app_secrets').select('value').eq('key', key).maybeSingle();
  return data?.value as string | undefined;
}

// The push keys are made once and then reused forever (changing them would switch off everyone's reminders).
async function vapidKeys() {
  let pub = await secret('vapid_public_key');
  let priv = await secret('vapid_private_key');
  if (!pub || !priv) {
    const k = webpush.generateVAPIDKeys();
    await admin.from('app_secrets').upsert(
      [
        { key: 'vapid_public_key', value: k.publicKey },
        { key: 'vapid_private_key', value: k.privateKey },
      ],
      { onConflict: 'key', ignoreDuplicates: true },
    );
    pub = await secret('vapid_public_key');
    priv = await secret('vapid_private_key');
  }
  return { pub: pub!, priv: priv! };
}

// ---- Telegram ----

async function tg(method: string, body: unknown) {
  const res = await fetch(`https://api.telegram.org/bot${BOT}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

let botName: string | null = null;
async function botUsername() {
  if (!BOT) return null;
  if (!botName) botName = (await tg('getMe', {}))?.result?.username ?? null;
  return botName;
}

// Point the bot at the "telegram" function once, with a secret only Telegram and that function know.
async function ensureWebhook() {
  if (!BOT || (await secret('telegram_webhook_secret'))) return;
  const token = crypto.randomUUID().replace(/-/g, '');
  const url = `${Deno.env.get('SUPABASE_URL')}/functions/v1/telegram`;
  const r = await tg('setWebhook', { url, secret_token: token, allowed_updates: ['message'] });
  if (r?.ok) await admin.from('app_secrets').upsert({ key: 'telegram_webhook_secret', value: token }, { onConflict: 'key' });
  else console.warn('setWebhook failed', r);
}

// ---- Rules (copy of src/features/cefr-speaking/lib/reminders.js) ----

type Settings = {
  enabled: boolean;
  time: string;
  channels: string[];
  quietFrom: string;
  quietTo: string;
  streakRescue: boolean;
  examCountdown: boolean;
};
type Ctx = {
  hour: number;
  weekday: number;
  practisedToday: boolean;
  streak: number;
  sentToday: string[];
  ignoredDays: number;
  lastCalm: string | null;
  today: string;
  practiceHours: number[];
  examWeeks: number | null;
};

const RESCUE_HOUR = 22;
const MAX_PER_DAY = 2;
const CALM_AFTER = 3;
const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
};
const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
function inQuiet(minute: number, from: string, to: string) {
  const a = toMin(from);
  const b = toMin(to);
  if (a === b) return false;
  return a < b ? minute >= a && minute < b : minute >= a || minute < b;
}
function smartHour(hours: number[]) {
  if (!hours.length) return 19;
  const count = new Map<number, number>();
  for (const h of hours) count.set(h, (count.get(h) || 0) + 1);
  const best = [...count.entries()].sort((x, y) => y[1] - x[1] || x[0] - y[0])[0][0];
  return Math.min(21, Math.max(8, best - 1));
}
const reminderHour = (s: Settings, hours: number[]) => (s.time === 'smart' ? smartHour(hours) : toMin(s.time) / 60);

function decide(s: Settings, c: Ctx): string | null {
  if (!s.enabled || !s.channels.length) return null;
  if (c.practisedToday) return null;
  if (c.sentToday.length >= MAX_PER_DAY) return null;
  if (inQuiet(c.hour * 60, s.quietFrom, s.quietTo)) return null;
  const at = reminderHour(s, c.practiceHours);
  if (c.ignoredDays >= CALM_AFTER) {
    const calmDue = !c.lastCalm || addDays(c.lastCalm, 7) <= c.today;
    return c.hour === at && calmDue && !c.sentToday.includes('calm') ? 'calm' : null;
  }
  if (c.hour === at && s.examCountdown && c.weekday === 1 && c.examWeeks != null && !c.sentToday.includes('exam')) return 'exam';
  if (c.hour === at && !c.sentToday.includes('daily')) return 'daily';
  if (c.hour === RESCUE_HOUR && s.streakRescue && c.streak > 0 && !c.sentToday.includes('rescue')) return 'rescue';
  return null;
}

function messageFor(kind: string, info: { name: string; streak: number; examWeeks: number | null }) {
  const first = (info.name || '').split(' ')[0];
  switch (kind) {
    case 'daily':
      return { title: 'Your next step is waiting · 4 min', body: 'One short step keeps you moving up.' };
    case 'rescue':
      return { title: `Your ${info.streak}-day streak ends tonight`, body: 'One step keeps it. The quickest is a 2-min game.' };
    case 'exam':
      return { title: `${info.examWeeks} weeks to your exam`, body: 'This week: 7 steps keeps you on plan.' };
    case 'calm':
      return { title: first ? `We saved your place, ${first}` : 'We saved your place', body: 'Your stair is where you left it. One step takes about 4 minutes.' };
    default:
      return null;
  }
}

// ---- Sending ----

const TASHKENT = 5 * 3600e3;
const local = (d: string | number | Date) => new Date(new Date(d).getTime() + TASHKENT);
const dayKey = (d: string | number | Date) => local(d).toISOString().slice(0, 10);

const LEGACY: Settings = { enabled: true, time: '19:00', channels: ['push'], quietFrom: '22:30', quietTo: '08:00', streakRescue: false, examCountdown: false };

async function sendReminders() {
  await ensureWebhook().catch((e) => console.warn('webhook', e));
  const keys = await vapidKeys();
  webpush.setVapidDetails('mailto:speakup@example.com', keys.pub, keys.priv);

  const now = new Date();
  const here = local(now);
  const hour = here.getUTCHours();
  const weekday = here.getUTCDay();
  const today = dayKey(now);

  const [{ data: subs, error }, { data: rows }] = await Promise.all([
    admin.from('push_subscriptions').select('id, user_id, endpoint, p256dh, auth'),
    admin.from('reminder_settings').select('*'),
  ]);
  if (error) return json({ error: error.message }, 500);

  const settingsOf = new Map((rows ?? []).map((r) => [r.user_id as string, r]));
  const subsOf = new Map<string, typeof subs>();
  for (const s of subs ?? []) {
    if (!subsOf.has(s.user_id)) subsOf.set(s.user_id, []);
    subsOf.get(s.user_id)!.push(s);
  }
  const users = [...new Set([...subsOf.keys(), ...(rows ?? []).filter((r) => r.telegram_chat_id).map((r) => r.user_id as string)])];
  if (!users.length) return json({ sent: 0, skipped: 0, removed: 0 });

  const since = new Date(now.getTime() - 60 * 864e5).toISOString();
  const [{ data: attempts }, { data: profiles }] = await Promise.all([
    admin.from('attempts').select('user_id, created_at').in('user_id', users).gte('created_at', since),
    admin.from('profiles').select('id, name').in('id', users),
  ]);
  const datesOf = new Map<string, string[]>();
  for (const a of attempts ?? []) {
    if (!datesOf.has(a.user_id)) datesOf.set(a.user_id, []);
    datesOf.get(a.user_id)!.push(a.created_at);
  }
  const nameOf = new Map((profiles ?? []).map((p) => [p.id, p.name]));

  let sent = 0;
  let skipped = 0;
  const dead: string[] = [];
  await Promise.all(
    users.map(async (uid) => {
      const row = settingsOf.get(uid);
      const s: Settings = row
        ? { enabled: row.enabled, time: row.time, channels: row.channels, quietFrom: row.quiet_from, quietTo: row.quiet_to, streakRescue: row.streak_rescue, examCountdown: row.exam_countdown }
        : LEGACY;
      const pushTo = s.channels.includes('push') ? (subsOf.get(uid) ?? []) : [];
      const chat = s.channels.includes('telegram') && row?.telegram_chat_id ? row.telegram_chat_id : null;
      if (!pushTo.length && !chat) return skipped++;

      const dates = datesOf.get(uid) ?? [];
      const days = new Set(dates.map(dayKey));
      let streak = 0;
      for (let d = addDays(today, -1); days.has(d); d = addDays(d, -1)) streak++;
      const sentDays = new Set<string>(row?.sent_days ?? []);
      let ignoredDays = 0;
      for (let d = addDays(today, -1); sentDays.has(d) && !days.has(d); d = addDays(d, -1)) ignoredDays++;
      const sentToday: string[] = row?.sent_on === today ? (row.sent_kinds ?? []) : [];
      const examWeeks = row?.exam_date ? Math.max(0, Math.round((new Date(row.exam_date).getTime() - now.getTime()) / (7 * 864e5))) : null;
      const practiceHours = dates.filter((d) => new Date(d).getTime() > now.getTime() - 30 * 864e5).map((d) => local(d).getUTCHours());

      const kind = decide(s, { hour, weekday, practisedToday: days.has(today), streak, sentToday, ignoredDays, lastCalm: row?.last_calm ?? null, today, practiceHours, examWeeks });
      if (!kind) return skipped++;
      const msg = messageFor(kind, { name: nameOf.get(uid) ?? '', streak, examWeeks })!;

      let ok = false;
      for (const p of pushTo) {
        try {
          await webpush.sendNotification({ endpoint: p.endpoint, keys: { p256dh: p.p256dh, auth: p.auth } }, JSON.stringify({ ...msg, url: '/cefr/speaking' }), { TTL: 4 * 3600 });
          ok = true;
        } catch (e) {
          const code = (e as { statusCode?: number }).statusCode;
          if (code === 404 || code === 410) dead.push(p.id); // the phone unsubscribed or the app was removed
          else console.warn('Push failed', code, (e as Error).message);
        }
      }
      if (chat && BOT) {
        const r = await tg('sendMessage', {
          chat_id: chat,
          text: `${msg.title}\n${msg.body}`,
          reply_markup: { inline_keyboard: [[{ text: 'Open Zinapoya', url: `${SITE}/cefr/speaking` }]] },
        }).catch(() => null);
        if (r?.ok) ok = true;
        else console.warn('Telegram failed', r?.description);
      }
      if (!ok) return skipped++;
      sent++;
      const keepDays = [...sentDays, today].filter((d) => d >= addDays(today, -14));
      await admin.from('reminder_settings').upsert(
        {
          user_id: uid,
          sent_on: today,
          sent_kinds: [...sentToday, kind],
          sent_days: [...new Set(keepDays)],
          ...(kind === 'calm' ? { last_calm: today } : {}),
          // A first row for an old-style student keeps their old settings.
          ...(row ? {} : { enabled: LEGACY.enabled, time: LEGACY.time, channels: LEGACY.channels, streak_rescue: false, exam_countdown: false }),
        },
        { onConflict: 'user_id' },
      );
    }),
  );
  if (dead.length) await admin.from('push_subscriptions').delete().in('id', dead);
  return json({ sent, skipped, removed: dead.length, hour });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const body = await req.json().catch(() => ({}));
    if (body?.action === 'public-key') return json({ publicKey: (await vapidKeys()).pub });
    if (body?.action === 'telegram-bot') return json({ username: await botUsername() });

    const cronSecret = await secret('cron_secret');
    if (!cronSecret || req.headers.get('x-cron-secret') !== cronSecret) return json({ error: 'Forbidden' }, 403);
    return await sendReminders();
  } catch (e) {
    console.error(e);
    return json({ error: (e as Error).message }, 500);
  }
});
