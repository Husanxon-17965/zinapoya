// Supabase Edge Function: the Zinapoya Telegram bot's webhook (spec 4.6: "the user links their account by
// /start <token>"). The website makes a one-time token (telegram_link_token() in migration 14) and opens
// t.me/<bot>?start=<token>; Telegram then sends "/start <token>" here, and we save the chat id.
//   /start <token> → link this chat to the student · /stop → unlink · anything else → a short help text.
// Secrets: TELEGRAM_BOT_TOKEN (the same bot as the contact form). The webhook is registered by the
// "reminders" function, with a secret Telegram sends back in X-Telegram-Bot-Api-Secret-Token.
// "Verify JWT" must be OFF for this function (Telegram cannot send a Supabase login).
import { createClient } from 'npm:@supabase/supabase-js@2';

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const BOT = Deno.env.get('TELEGRAM_BOT_TOKEN') ?? '';
const SITE = 'https://zinapoya.vercel.app';

async function reply(chat: number, text: string) {
  await fetch(`https://api.telegram.org/bot${BOT}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text }),
  });
}

Deno.serve(async (req) => {
  // Always answer 200 to Telegram (otherwise it retries the same update again and again).
  const ok = new Response('ok');
  try {
    const { data } = await admin.from('app_secrets').select('value').eq('key', 'telegram_webhook_secret').maybeSingle();
    if (!data?.value || req.headers.get('x-telegram-bot-api-secret-token') !== data.value) return new Response('Forbidden', { status: 403 });

    const update = await req.json().catch(() => null);
    const msg = update?.message;
    const chat: number | undefined = msg?.chat?.id;
    const text: string = (msg?.text ?? '').trim();
    if (!chat || msg?.chat?.type !== 'private') return ok;

    const start = text.match(/^\/start(?:@\w+)?\s+([a-f0-9]{32})$/i);
    if (start) {
      const { data: row } = await admin.from('reminder_settings').select('user_id, channels').eq('telegram_token', start[1].toLowerCase()).maybeSingle();
      if (!row) {
        await reply(chat, 'This link has expired. Open Zinapoya → Reminders → Telegram bot, and tap Connect again.');
        return ok;
      }
      // One chat belongs to one student: unlink it from anyone else first.
      await admin.from('reminder_settings').update({ telegram_chat_id: null }).eq('telegram_chat_id', chat);
      const channels = [...new Set([...(row.channels ?? []), 'telegram'])];
      await admin.from('reminder_settings').update({ telegram_chat_id: chat, telegram_token: null, channels, updated_at: new Date().toISOString() }).eq('user_id', row.user_id);
      await reply(chat, 'Connected ✓ Your Zinapoya reminders will come here: one short message on days you have not practised yet. Send /stop to turn them off.');
      return ok;
    }
    if (/^\/stop\b/i.test(text)) {
      const { data: rows } = await admin.from('reminder_settings').select('user_id, channels').eq('telegram_chat_id', chat);
      for (const r of rows ?? []) {
        await admin
          .from('reminder_settings')
          .update({ telegram_chat_id: null, channels: (r.channels ?? []).filter((c: string) => c !== 'telegram') })
          .eq('user_id', r.user_id);
      }
      await reply(chat, 'Done. No more reminders here. You can connect again any time from Zinapoya → Reminders.');
      return ok;
    }
    await reply(chat, `Hi! I send Zinapoya speaking reminders. To connect, open ${SITE}/cefr/speaking/reminders and tap "Telegram bot".`);
    return ok;
  } catch (e) {
    console.error(e);
    return ok;
  }
});
