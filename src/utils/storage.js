const { createClient } = require('@supabase/supabase-js');

const BUCKET = process.env.SUPABASE_BUCKET || 'reports';
let supabase;

function getClient() {
  if (!supabase) {
    supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
  }
  return supabase;
}

async function uploadFile(key, buffer, mimeType) {
  const { error } = await getClient().storage.from(BUCKET).upload(key, buffer, { contentType: mimeType });
  if (error) throw error;
  return key;
}

async function getSignedUrl(key, seconds = 120) {
  const { data, error } = await getClient().storage.from(BUCKET).createSignedUrl(key, seconds);
  if (error) throw error;
  return data.signedUrl;
}

module.exports = { uploadFile, getSignedUrl };
