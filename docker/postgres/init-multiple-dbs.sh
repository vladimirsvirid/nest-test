#!/bin/sh
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" <<'EOSQL'
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_database WHERE datname = 'auth') THEN
    CREATE DATABASE auth;
  END IF;

  IF NOT EXISTS (SELECT FROM pg_database WHERE datname = 'tickets') THEN
    CREATE DATABASE tickets;
  END IF;
END
$$;
EOSQL

