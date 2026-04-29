-- Tabla para los Hábitos
CREATE TABLE habits (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- Tabla para el registro diario (Log) de Hábitos
CREATE TABLE habit_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    habit_id UUID REFERENCES habits(id) ON DELETE CASCADE,
    completed_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
    UNIQUE(habit_id, completed_date) -- Para evitar registrar el mismo hábito dos veces el mismo día
);

-- Políticas de Seguridad (Row Level Security)
ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_logs ENABLE ROW LEVEL SECURITY;

-- Políticas para habits: los usuarios solo pueden ver y crear sus propios hábitos
CREATE POLICY "Users can view their own habits" ON habits
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own habits" ON habits
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own habits" ON habits
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own habits" ON habits
    FOR DELETE USING (auth.uid() = user_id);

-- Políticas para habit_logs: los usuarios solo pueden modificar logs de sus propios hábitos
CREATE POLICY "Users can view logs of their habits" ON habit_logs
    FOR SELECT USING (
        habit_id IN (SELECT id FROM habits WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can insert logs for their habits" ON habit_logs
    FOR INSERT WITH CHECK (
        habit_id IN (SELECT id FROM habits WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can delete logs for their habits" ON habit_logs
    FOR DELETE USING (
        habit_id IN (SELECT id FROM habits WHERE user_id = auth.uid())
    );
