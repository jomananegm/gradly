/** Runs the real migration in a real Postgres (PGlite) with stand-ins for Supabase's auth and storage tables, then tries to break in. */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
const A = "aaaaaaaa-0000-4000-8000-000000000000", B = "bbbbbbbb-0000-4000-8000-000000000000"; let db: PGlite;
const as = async <T>(role: string, user: string | null, sql: string) => db.transaction(async (t) => { await t.exec(`select set_config('app.user', '${user ?? ""}', true); set local role ${role};`); return (await t.query<T>(sql)).rows; });
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create schema storage; grant usage on schema auth, storage, public to anon, authenticated, service_role;
    create table auth.users (id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.user', true), '')::uuid $$;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]); create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text); alter table storage.objects enable row level security; grant all on storage.objects to authenticated, anon, service_role;
    create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$; insert into auth.users values ('${A}'), ('${B}');`);
  await db.exec(readFileSync("supabase/migrations/20261217000000_fitting_room.sql", "utf8"));
}, 60_000);
const photo = async (u: string) => (await as<{ id: string }>("authenticated", u, `insert into fitting_photos (storage_path, consent_version) values ('${u}/photos/${Math.random()}.jpg', 'v1') returning id`))[0].id;
const claim = async (u: string, p: string, total = 60, user = 5) => (await as<{ job_id: string | null; refused: string | null }>("service_role", null, `select * from claim_tryon('${u}', '${p}', array['x:y'], 2, 'mock', 'ip', ${user}, 20, ${total})`))[0];
describe("database rules", () => {
  it("shows people only their own photos, profile, jobs and looks", async () => {
    const p = await photo(A); await claim(A, p); await as("authenticated", A, `insert into fitting_profiles (height_cm) values (178)`); await as("authenticated", A, `insert into saved_outfits (id, outfit_name, outfit) values (gen_random_uuid(), 'Look', '{}')`);
    for (const [t, c] of [["fitting_photos", "id"], ["fitting_profiles", "user_id"], ["tryon_jobs", "id"], ["saved_outfits", "id"]]) { expect(await as("authenticated", A, `select ${c} from ${t}`), t).toHaveLength(1); expect(await as("authenticated", B, `select ${c} from ${t}`), t).toHaveLength(0); await expect(as("anon", null, `select ${c} from ${t}`), t).rejects.toThrow(/permission/); }
    expect(await as("authenticated", B, `update fitting_profiles set height_cm = 150 returning user_id`)).toHaveLength(0); expect(await as("authenticated", B, `delete from saved_outfits returning id`)).toHaveLength(0);
  });
  it("stops the browser from writing for someone else, starting jobs or faking consent times", async () => {
    await expect(as("authenticated", B, `insert into fitting_photos (storage_path, consent_version) values ('${A}/photos/x.jpg', 'v1')`)).rejects.toThrow(); await expect(as("authenticated", B, `insert into fitting_photos (storage_path, consent_version) values ('${B}/photos/../../${A}/x.jpg', 'v1')`)).rejects.toThrow();
    await expect(as("authenticated", B, `insert into fitting_photos (storage_path, consent_version, consent_timestamp) values ('${B}/photos/x.jpg', 'v1', now())`)).rejects.toThrow(/permission/); await expect(as("authenticated", B, `insert into tryon_jobs (user_id) values ('${B}')`)).rejects.toThrow(/permission/);
    await expect(as("authenticated", B, `select * from claim_tryon('${B}', '${B}', array['x'], 1, 'm', null, 5, 5, 5)`)).rejects.toThrow(/permission/); await expect(as("authenticated", A, `select ip_hash from tryon_jobs`)).rejects.toThrow(/permission/); await expect(as("authenticated", B, `insert into fitting_profiles (height_cm) values (20)`)).rejects.toThrow(/check/);
  });
  it("keeps files private", async () => {
    expect((await db.query<{ public: boolean }>("select public from storage.buckets")).rows[0].public).toBe(false); const put = (u: string, n: string) => as("authenticated", u, `insert into storage.objects (bucket_id, name) values ('fitting', '${n}')`);
    await put(A, `${A}/photos/1.jpg`); await expect(put(B, `${A}/photos/2.jpg`)).rejects.toThrow(/row-level/); await expect(put(A, `${A}/results/fake.jpg`)).rejects.toThrow(/row-level/); await expect(as("anon", null, `insert into storage.objects (bucket_id, name) values ('fitting', 'x')`)).rejects.toThrow(/row-level/);
    expect(await as("authenticated", B, "select name from storage.objects")).toHaveLength(0); expect(await as("anon", null, "select name from storage.objects")).toHaveLength(0); expect(await as("authenticated", A, "select name from storage.objects")).toHaveLength(1);
  });
  it("applies the limits, and removes jobs with their photo", async () => {
    const p = await photo(B); expect((await claim(A, p)).refused).toBe("photo_missing"); const j = await claim(B, p); expect(j.job_id).toBeTruthy(); expect((await claim(B, p)).refused).toBe("busy"); await as("service_role", null, `update tryon_jobs set job_status = 'completed' where id = '${j.job_id}'`); expect((await claim(B, p, 60, 1)).refused).toBe("daily_limit"); expect((await claim(B, p, 5)).refused).toBe("site_limit");
    await as("service_role", null, `delete from fitting_photos where id = '${p}'`); expect((await db.query(`select id from tryon_jobs where id = '${j.job_id}'`)).rows).toHaveLength(0);
  });
});
