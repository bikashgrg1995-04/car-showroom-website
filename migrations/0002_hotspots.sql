-- Hotspot position on the home page photo, in percent. NULL = feature has no hotspot.
ALTER TABLE car_features ADD COLUMN hot_x REAL;
ALTER TABLE car_features ADD COLUMN hot_y REAL;

-- Starting positions for the sample features (changeable in /admin/features).
UPDATE car_features SET hot_x=35.3, hot_y=48 WHERE lower(name)='front grille';
UPDATE car_features SET hot_x=47,   hot_y=48 WHERE name='LED headlights';
UPDATE car_features SET hot_x=53.6, hot_y=61 WHERE name='Alloy wheels';
UPDATE car_features SET hot_x=60,   hot_y=32 WHERE name='Roof rails';
UPDATE car_features SET hot_x=50,   hot_y=39 WHERE name='Dashboard';
UPDATE car_features SET hot_x=60,   hot_y=39 WHERE name='Infotainment';
UPDATE car_features SET hot_x=45,   hot_y=39 WHERE name='Smartphone connectivity';
UPDATE car_features SET hot_x=57,   hot_y=39 WHERE name='Navigation';
