/**
 * Ace Travel: Gmail inbox
 * Runs in YOUR Gmail and lets the Ace Travel app list booking emails
 * (including ones forwarded to you) and read one when you tap Add.
 *
 * Setup: script.google.com > New project > paste this > change SECRET below >
 * Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone > Deploy.
 * Then paste the Web app URL into Ace Travel with ?k=YOUR-SECRET on the end.
 */
const SECRET = 'change-me-to-a-long-random-word';

// What counts as a booking email. Forwards ("Fwd:") are always included.
const QUERY = 'newer_than:90d -in:chats -in:sent -category:promotions -category:social ' +
  '{subject:fwd subject:fw subject:confirmation subject:confirmed subject:booking subject:booked ' +
  'subject:reservation subject:itinerary subject:ticket subject:tickets subject:e-ticket ' +
  'subject:"your trip" subject:"your stay" subject:"boarding pass" subject:"check-in" label:travel}';

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (SECRET.indexOf('change-me') === 0) return out({ error: 'Set SECRET in the script first' });
  if (p.k !== SECRET) return out({ error: 'Wrong secret in the link' });
  if (p.action === 'get' && p.id) {
    const m = GmailApp.getMessageById(p.id);
    if (!m) return out({ error: 'Email not found' });
    const files = m.getAttachments({ includeInlineImages: false })
      .filter(a => /pdf/i.test(a.getContentType()) && a.getSize() < 4 * 1024 * 1024)
      .slice(0, 3)
      .map(a => ({ name: a.getName(), type: 'application/pdf', data: Utilities.base64Encode(a.getBytes()) }));
    return out({ message: {
      id: m.getId(), threadId: m.getThread().getId(), subject: m.getSubject(), from: m.getFrom(),
      date: m.getDate().toISOString(), body: (m.getPlainBody() || '').slice(0, 60000), files: files } });
  }
  const threads = GmailApp.search(p.q || QUERY, 0, 40);
  const list = threads.map(t => {
    const ms = t.getMessages(), m = ms[ms.length - 1];
    const pdfs = m.getAttachments({ includeInlineImages: false }).filter(a => /pdf/i.test(a.getContentType())).length;
    return { id: m.getId(), threadId: t.getId(), subject: m.getSubject(), from: m.getFrom(), date: m.getDate().toISOString(), files: pdfs };
  });
  return out({ messages: list });
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
