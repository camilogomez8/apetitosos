-- Recuperar contraseña, Muela de oro y afiches con QR, 29 nov. 2026. Ya aplicada en producción.

-- Enlaces de un solo uso para cambiar la contraseña olvidada (vencen a los 30 minutos)
CREATE TABLE IF NOT EXISTS recuperaciones (
  token_hash TEXT PRIMARY KEY,
  id_perfil TEXT NOT NULL,
  creado TEXT NOT NULL,
  vence TEXT NOT NULL,
  usado TEXT
);
CREATE INDEX IF NOT EXISTS idx_recuperaciones_perfil ON recuperaciones(id_perfil);

-- Muela de oro: quien no quiera salir en el ranking general lo apaga en "Tu cuenta"
ALTER TABLE perfiles ADD COLUMN en_ranking INTEGER NOT NULL DEFAULT 1;
CREATE INDEX IF NOT EXISTS idx_votos_quien ON votos(id_perfil, fecha);

-- Afiches con QR: marca los votos y anotaciones que llegaron escaneando el afiche del local
ALTER TABLE votos ADD COLUMN origen TEXT;
ALTER TABLE entradas ADD COLUMN origen TEXT;
