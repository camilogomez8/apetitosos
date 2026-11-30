-- 2026-12-01 · Unicidad del voto por cuenta (opcional).
--
-- El código ya garantiza un voto por (id_lugar, id_perfil) en una sola sentencia
-- (ver votar() en src/index.js), así que este archivo NO es requisito para
-- desplegar. Es un refuerzo para que la base tampoco permita duplicados si
-- algún día se escribe por otra vía.
--
-- Correrlo una vez contra producción, con respaldo primero (runbook del README):
--   npx wrangler d1 export DB --remote --output respaldo-2026-12-01.sql
--   npx wrangler d1 execute DB --remote --file base/migraciones/2026-12-01-unicidad-votos.sql

-- Si por la carrera que este índice previene quedó algún voto duplicado, se conserva el primero.
DELETE FROM votos
WHERE id_perfil IS NOT NULL AND rowid NOT IN (
  SELECT MIN(rowid) FROM votos WHERE id_perfil IS NOT NULL GROUP BY id_lugar, id_perfil
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_votos_perfil_unico ON votos(id_lugar, id_perfil) WHERE id_perfil IS NOT NULL;
