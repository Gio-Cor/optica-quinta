-- Tabla de configuración del sitio (número de WhatsApp del vendedor y mensaje predeterminado)
-- Ejecuta este script en el SQL Editor de Supabase.

CREATE TABLE IF NOT EXISTS public.site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Valores iniciales (puedes cambiar el número desde el panel /admin)
INSERT INTO public.site_settings (key, value)
VALUES
    ('whatsapp_number', ''),
    ('whatsapp_message', 'Hola, me gustaría consultar por los lentes de Ópticas Quinta.')
ON CONFLICT (key) DO NOTHING;

-- Habilitar Row Level Security (RLS)
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Lectura pública: cualquier visitante necesita leer el número de WhatsApp para los botones
DROP POLICY IF EXISTS "Permitir lectura publica de site_settings" ON public.site_settings;
CREATE POLICY "Permitir lectura publica de site_settings"
ON public.site_settings
FOR SELECT
USING (true);

-- Escritura solo para administradores autenticados
DROP POLICY IF EXISTS "Permitir insercion solo a admins en site_settings" ON public.site_settings;
CREATE POLICY "Permitir insercion solo a admins en site_settings"
ON public.site_settings
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.users
        WHERE users.auth_id = auth.uid()
          AND users.role = 'admin'
    )
);

DROP POLICY IF EXISTS "Permitir actualizacion solo a admins en site_settings" ON public.site_settings;
CREATE POLICY "Permitir actualizacion solo a admins en site_settings"
ON public.site_settings
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users
        WHERE users.auth_id = auth.uid()
          AND users.role = 'admin'
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.users
        WHERE users.auth_id = auth.uid()
          AND users.role = 'admin'
    )
);
