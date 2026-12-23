import { getSupabase } from '../config/supabase.js';

const TABLE = 'expenses';
const COLUMNS = 'id, title, amount, category, date, type, created_at, updated_at';

// Every query goes through the Supabase client, which sends values as
// parameters. User input is never joined into an SQL string.
function unwrap({ data, error }) {
  if (error) throw new Error(`Database error: ${error.message}`);
  return data;
}

export async function findAll() {
  return unwrap(
    await getSupabase()
      .from(TABLE)
      .select(COLUMNS)
      .order('date', { ascending: false })
      .order('id', { ascending: false })
  );
}

export async function findById(id) {
  return unwrap(await getSupabase().from(TABLE).select(COLUMNS).eq('id', id).maybeSingle());
}

export async function create(values) {
  return unwrap(await getSupabase().from(TABLE).insert(values).select(COLUMNS).single());
}

// Returns null when no row has this id.
export async function update(id, values) {
  const changes = { ...values, updated_at: new Date().toISOString() };
  return unwrap(
    await getSupabase().from(TABLE).update(changes).eq('id', id).select(COLUMNS).maybeSingle()
  );
}

export async function remove(id) {
  return unwrap(await getSupabase().from(TABLE).delete().eq('id', id).select(COLUMNS).maybeSingle());
}
