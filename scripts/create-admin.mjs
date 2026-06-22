/**
 * Tek seferlik admin hesabı oluşturur veya şifreyi günceller.
 *
 * Kullanım (PowerShell):
 *   $env:SUPABASE_SERVICE_ROLE_KEY = "supabase-dashboard-service-role-key"
 *   $env:ADMIN_EMAIL = "admin@campago.net.tr"
 *   $env:ADMIN_PASSWORD = "GucluSifre123!"
 *   node scripts/create-admin.mjs
 *
 * Service role key: Supabase → Project Settings → API → service_role (secret)
 */

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;

if (!url || !serviceRoleKey || !email || !password) {
  console.error(`
Eksik ortam değişkeni. Şunların hepsi gerekli:
  NEXT_PUBLIC_SUPABASE_URL
  SUPABASE_SERVICE_ROLE_KEY
  ADMIN_EMAIL
  ADMIN_PASSWORD
`);
  process.exit(1);
}

if (password.length < 8) {
  console.error("ADMIN_PASSWORD en az 8 karakter olmalı.");
  process.exit(1);
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function findUserByEmail(targetEmail) {
  let page = 1;
  const perPage = 200;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) throw error;

    const match = data.users.find(
      (user) => user.email?.toLowerCase() === targetEmail.toLowerCase()
    );
    if (match) return match;

    if (data.users.length < perPage) return null;
    page += 1;
  }
}

async function main() {
  console.log(`Supabase: ${url}`);
  console.log(`Admin e-posta: ${email}`);

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true
  });

  if (!error) {
    console.log("Yeni admin hesabı oluşturuldu.");
    console.log(`Giriş: ${email}`);
    return;
  }

  const alreadyExists =
    /already|registered|exists/i.test(error.message) || error.status === 422;

  if (!alreadyExists) {
    console.error("Hata:", error.message);
    process.exit(1);
  }

  const existing = await findUserByEmail(email);
  if (!existing) {
    console.error("Kullanıcı var gibi görünüyor ama listede bulunamadı:", error.message);
    process.exit(1);
  }

  const { error: updateError } = await supabase.auth.admin.updateUserById(existing.id, {
    password,
    email_confirm: true
  });

  if (updateError) {
    console.error("Şifre güncellenemedi:", updateError.message);
    process.exit(1);
  }

  console.log("Mevcut hesabın şifresi güncellendi.");
  console.log(`Giriş: ${email}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
