-- Extra text shown on the offers page and in the "Learn More" popup.
ALTER TABLE offers ADD COLUMN highlight TEXT;   -- big red text, e.g. "$5,000 OFF"
ALTER TABLE offers ADD COLUMN subtitle TEXT;    -- e.g. "on Land Cruiser 300"
ALTER TABLE offers ADD COLUMN points TEXT;      -- one benefit per line
ALTER TABLE offers ADD COLUMN terms TEXT;       -- small print shown in the popup
