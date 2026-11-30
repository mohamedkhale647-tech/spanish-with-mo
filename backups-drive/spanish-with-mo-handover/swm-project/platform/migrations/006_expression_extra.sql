ALTER TABLE expressions ADD COLUMN extra_json TEXT NOT NULL DEFAULT '{}';   -- learner-safe extra fields (dialogue, MCQ question+options, tasks, explanations); never keys
