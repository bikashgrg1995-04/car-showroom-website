-- Generic multi-brand showroom schema. Nothing here is brand specific.
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT);

CREATE TABLE brands (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, logo_key TEXT
);

CREATE TABLE cars (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  brand_id INTEGER NOT NULL REFERENCES brands(id),
  name TEXT NOT NULL,
  year INTEGER,
  category TEXT,            -- SUV, Sedan, Hatchback, ...
  fuel TEXT,                -- Petrol, Diesel, Hybrid, Electric
  badge TEXT,               -- Featured, New, Best Seller
  tagline TEXT,
  intro_title TEXT, intro_text TEXT,
  engine TEXT, power TEXT, efficiency TEXT, drivetrain TEXT, transmission TEXT, torque TEXT,
  price INTEGER,
  hero_key TEXT, card_key TEXT, model_key TEXT, video_url TEXT, brochure_key TEXT,
  featured INTEGER DEFAULT 0,
  published INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE car_highlights (id INTEGER PRIMARY KEY AUTOINCREMENT, car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE, text TEXT NOT NULL, sort INTEGER DEFAULT 0);

CREATE TABLE car_variants (
  id INTEGER PRIMARY KEY AUTOINCREMENT, car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
  name TEXT NOT NULL, engine TEXT, transmission TEXT, drivetrain TEXT, differences TEXT, price INTEGER, sort INTEGER DEFAULT 0
);

-- group_name: engine | dimensions | exterior | interior (add more freely)
CREATE TABLE car_specs (
  id INTEGER PRIMARY KEY AUTOINCREMENT, car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
  group_name TEXT NOT NULL, label TEXT NOT NULL, value TEXT, sort INTEGER DEFAULT 0
);

-- category: Exterior | Interior | Comfort & Convenience | Performance | Technology
-- zone: front | rear | roof | wheels | interior | engine | side   (position on the vehicle diagram)
CREATE TABLE car_features (
  id INTEGER PRIMARY KEY AUTOINCREMENT, car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
  category TEXT NOT NULL, name TEXT NOT NULL, description TEXT, specs TEXT, benefit TEXT,
  image_key TEXT, zone TEXT DEFAULT 'front', verified INTEGER DEFAULT 0, sort INTEGER DEFAULT 0
);

-- category: Exterior | Interior | Details | Engine | Lifestyle
CREATE TABLE car_gallery (
  id INTEGER PRIMARY KEY AUTOINCREMENT, car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
  category TEXT NOT NULL, title TEXT, image_key TEXT, sort INTEGER DEFAULT 0
);

-- Only filled when verified data exists. No row = "rating not available".
CREATE TABLE car_safety_rating (
  car_id INTEGER PRIMARY KEY REFERENCES cars(id) ON DELETE CASCADE,
  organization TEXT, test_year INTEGER, stars REAL,
  adult TEXT, child TEXT, assist TEXT, pedestrian TEXT, source_url TEXT
);

-- section: passive | active | adas
CREATE TABLE car_safety (
  id INTEGER PRIMARY KEY AUTOINCREMENT, car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
  section TEXT NOT NULL, name TEXT NOT NULL, description TEXT, how_it_works TEXT, benefit TEXT,
  image_key TEXT, zone TEXT DEFAULT 'front', verified INTEGER DEFAULT 0, sort INTEGER DEFAULT 0
);

CREATE TABLE reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT, car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL, variant TEXT, rating INTEGER NOT NULL,
  comfort INTEGER, performance INTEGER, design INTEGER, reliability INTEGER, value INTEGER,
  title TEXT, body TEXT, ownership TEXT, image_key TEXT,
  verified_owner INTEGER DEFAULT 0, is_sample INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending',      -- pending | approved | rejected
  helpful INTEGER DEFAULT 0, created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE offers (
  id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT, tag TEXT,
  car_id INTEGER REFERENCES cars(id), image_key TEXT, valid_until TEXT, active INTEGER DEFAULT 1
);

CREATE TABLE test_drives (
  id INTEGER PRIMARY KEY AUTOINCREMENT, car_id INTEGER REFERENCES cars(id),
  name TEXT NOT NULL, email TEXT, phone TEXT NOT NULL, preferred_date TEXT, preferred_time TEXT, notes TEXT,
  status TEXT DEFAULT 'new', created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT, phone TEXT, message TEXT NOT NULL,
  status TEXT DEFAULT 'new', created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX idx_cars_pub ON cars(published, featured);
CREATE INDEX idx_specs_car ON car_specs(car_id);
CREATE INDEX idx_feat_car ON car_features(car_id);
CREATE INDEX idx_gal_car ON car_gallery(car_id);
CREATE INDEX idx_saf_car ON car_safety(car_id);
CREATE INDEX idx_rev_car ON reviews(car_id, status);
