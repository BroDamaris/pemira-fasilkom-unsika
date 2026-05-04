-- Seed: Create initial superadmin account
-- Password: Admin123! (hashed with bcrypt)
-- NPM: 2210631170001 (Angkatan 2022, Prodi Informatika)

INSERT INTO users (
    id,
    npm,
    full_name,
    email,
    prodi,
    angkatan,
    password,
    role,
    created_at,
    updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    '2210631170001',
    'Super Admin',
    '2210631170001@student.unsika.ac.id',
    'Informatika',
    '2022',
    '$2a$12$ECq6NpSUoTzc7CXtNSznXu1FEH0y1MTQ9jxNoiu2I9OakyxhJCbKG',
    'superadmin',
    unixepoch(),
    unixepoch()
);
