-- People shown on the About page ("Meet Our Experts").
CREATE TABLE team (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, role TEXT, photo_key TEXT, sort INTEGER DEFAULT 0
);
