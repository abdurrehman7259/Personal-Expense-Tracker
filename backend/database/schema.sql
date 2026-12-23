-- Personal Expense Tracker: run this once in Supabase > SQL Editor.

create table if not exists public.expenses (
  id         bigint generated always as identity primary key,
  title      text          not null check (char_length(btrim(title)) between 1 and 100),
  amount     numeric(12,2) not null check (amount > 0),
  category   text          not null check (category in ('Food', 'Travel', 'Bills', 'Other')),
  date       date          not null,
  type       text          not null check (type in ('Income', 'Expense')),
  created_at timestamptz   not null default now(),
  updated_at timestamptz   not null default now()
);

create index if not exists expenses_date_idx on public.expenses (date desc, id desc);

-- Row Level Security: enabled with no policies, so the public (anon) and
-- logged-in (authenticated) roles cannot read or change any row directly.
-- Only the backend, which holds the secret key (service_role), has access.
alter table public.expenses enable row level security;
revoke all on public.expenses from anon, authenticated;
grant select, insert, update, delete on public.expenses to service_role;

-- Sample data (only added when the table is empty).
insert into public.expenses (title, amount, category, date, type)
select * from (values
  ('Monthly allowance',        45000.00, 'Other',  date '2026-12-01', 'Income'),
  ('Hostel mess charges',       9500.00, 'Food',   date '2026-12-02', 'Expense'),
  ('Electricity share',         3200.00, 'Bills',  date '2026-12-04', 'Expense'),
  ('Metro bus card recharge',   1500.00, 'Travel', date '2026-12-05', 'Expense'),
  ('Biryani with classmates',   1850.00, 'Food',   date '2026-12-08', 'Expense'),
  ('Logo design for a client', 12000.00, 'Other',  date '2026-12-10', 'Income'),
  ('Internet bill',             2400.00, 'Bills',  date '2026-12-11', 'Expense'),
  ('Lab manual printing',        650.00, 'Other',  date '2026-12-13', 'Expense'),
  ('Trip home, coach ticket',   2800.00, 'Travel', date '2026-12-16', 'Expense'),
  ('Groceries for the week',    4100.00, 'Food',   date '2026-12-18', 'Expense'),
  ('Mobile package',            1200.00, 'Bills',  date '2026-12-20', 'Expense'),
  ('Rickshaw to campus',         700.00, 'Travel', date '2026-12-21', 'Expense')
) as sample
where not exists (select 1 from public.expenses);
