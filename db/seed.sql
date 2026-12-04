-- SAMPLE DATA ONLY. Replace from the admin / D1 console with the real showroom's data.
-- Values below come from the UI mockups; everything else is left empty on purpose (shown as "—").
INSERT INTO settings(key,value) VALUES
 ('site_name','Your Showroom'),('tagline','Move your world'),
 ('phone',''),('email',''),('address',''),('hours','');

INSERT INTO brands(slug,name) VALUES ('toyota','Toyota');

INSERT INTO cars(slug,brand_id,name,year,category,fuel,badge,tagline,intro_title,intro_text,engine,power,efficiency,drivetrain,price,featured) VALUES
 ('land-cruiser-300',1,'Land Cruiser 300',2026,'SUV','Petrol','Featured','Legendary Strength. Modern Luxury.','Unmatched Performance in a Legendary SUV','The Land Cruiser 300 combines rugged capability with refined luxury, delivering an extraordinary driving experience in every journey.','3.5L V6 Twin-Turbo','415 HP','10.5 km/l','4WD',89900,1),
 ('camry',1,'Camry',2026,'Sedan','Hybrid','New',NULL,NULL,NULL,'2.5L','225 HP',NULL,NULL,44900,0),
 ('rav4',1,'RAV4',2026,'SUV','Hybrid',NULL,NULL,NULL,NULL,'2.5L','203 HP',NULL,NULL,38900,0),
 ('corolla-cross',1,'Corolla Cross',2026,'SUV','Petrol','Best Seller',NULL,NULL,NULL,'1.8L','138 HP',NULL,NULL,32500,0),
 ('yaris',1,'Yaris',2026,'Hatchback','Petrol',NULL,NULL,NULL,NULL,'1.5L','120 HP',NULL,NULL,26900,0),
 ('bz4x',1,'bZ4X',2026,'SUV','Electric',NULL,NULL,NULL,NULL,'Electric','201 HP',NULL,NULL,52000,0);

INSERT INTO car_highlights(car_id,text,sort) VALUES
 (1,'Powerful 3.5L Twin-Turbo Engine',1),(1,'Advanced 4WD System',2),(1,'Exceptional Off-Road Capability',3),(1,'Premium Comfort & Luxury',4);

INSERT INTO car_specs(car_id,group_name,label,value,sort) VALUES
 (1,'engine','Engine configuration','V6 Twin-Turbo',1),(1,'engine','Engine displacement','3.5L',2),(1,'engine','Maximum power','415 HP',3),
 (1,'engine','Maximum torque',NULL,4),(1,'engine','Transmission type',NULL,5),(1,'engine','Number of gears',NULL,6),
 (1,'engine','Acceleration',NULL,7),(1,'engine','Top speed',NULL,8),(1,'engine','Drive type','4WD',9),(1,'engine','Fuel efficiency','10.5 km/l',10),
 (1,'dimensions','Overall length',NULL,1),(1,'dimensions','Overall width',NULL,2),(1,'dimensions','Overall height',NULL,3),(1,'dimensions','Wheelbase',NULL,4),
 (1,'dimensions','Ground clearance',NULL,5),(1,'dimensions','Kerb weight',NULL,6),(1,'dimensions','Gross vehicle weight',NULL,7),
 (1,'dimensions','Seating capacity',NULL,8),(1,'dimensions','Boot capacity',NULL,9),(1,'dimensions','Fuel tank capacity',NULL,10),
 (1,'exterior','Headlight type',NULL,1),(1,'exterior','Wheel size',NULL,2),(1,'exterior','Tyre dimensions',NULL,3),(1,'exterior','Door configuration',NULL,4),
 (1,'interior','Seating material',NULL,1),(1,'interior','Infotainment display',NULL,2),(1,'interior','Instrument cluster',NULL,3),
 (1,'interior','Climate control',NULL,4),(1,'interior','Seat adjustment',NULL,5);

-- Feature / safety / review rows below are SAMPLE PLACEHOLDERS (verified = 0 / is_sample = 1).
-- The UI labels them "Sample". Fill real, verified content before going live.
INSERT INTO car_features(car_id,category,name,description,benefit,zone,sort) VALUES
 (1,'Exterior','LED headlights','Sample description. Add the verified headlight details for this vehicle.','Sample benefit text.','front',1),
 (1,'Exterior','Front grille','Sample description. Add the verified grille details for this vehicle.','Sample benefit text.','front',2),
 (1,'Exterior','Alloy wheels','Sample description. Add the verified wheel details for this vehicle.','Sample benefit text.','wheels',3),
 (1,'Exterior','Roof rails',NULL,NULL,'roof',4),
 (1,'Interior','Dashboard',NULL,NULL,'interior',1),(1,'Interior','Infotainment',NULL,NULL,'interior',2),
 (1,'Comfort & Convenience','Keyless entry',NULL,NULL,'side',1),(1,'Comfort & Convenience','Push-button start',NULL,NULL,'interior',2),
 (1,'Performance','Drive modes',NULL,NULL,'engine',1),(1,'Performance','Four-wheel drive',NULL,NULL,'wheels',2),
 (1,'Technology','Smartphone connectivity',NULL,NULL,'interior',1),(1,'Technology','Navigation',NULL,NULL,'interior',2);

INSERT INTO car_safety(car_id,section,name,description,how_it_works,benefit,zone,sort) VALUES
 (1,'passive','Airbag system','Sample placeholder. Add verified details.',NULL,NULL,'interior',1),
 (1,'passive','ISOFIX child-seat anchors','Sample placeholder. Add verified details.',NULL,NULL,'interior',2),
 (1,'active','Anti-lock Braking System','Sample placeholder. Add verified details.',NULL,NULL,'wheels',1),
 (1,'active','Electronic Stability Control','Sample placeholder. Add verified details.',NULL,NULL,'side',2),
 (1,'adas','Automatic Emergency Braking','Sample placeholder. Add verified details.',NULL,NULL,'front',1),
 (1,'adas','Blind Spot Monitoring','Sample placeholder. Add verified details.',NULL,NULL,'side',2);

INSERT INTO reviews(car_id,display_name,variant,rating,comfort,performance,design,reliability,value,title,body,ownership,verified_owner,is_sample,status,created_at) VALUES
 (1,'Sample Reviewer A','Sample variant',5,5,5,5,4,4,'Sample review title','SAMPLE PLACEHOLDER — not a real customer review. Replace with approved reviews.','Sample',0,1,'approved','2026-01-10'),
 (1,'Sample Reviewer B','Sample variant',4,4,4,5,4,3,'Sample review title','SAMPLE PLACEHOLDER — not a real customer review. Replace with approved reviews.','Sample',0,1,'approved','2026-01-05'),
 (1,'Sample Reviewer C','Sample variant',3,3,4,4,3,3,'Sample review title','SAMPLE PLACEHOLDER — not a real customer review. Replace with approved reviews.','Sample',0,1,'approved','2025-12-20');

INSERT INTO offers(title,description,tag,car_id,active) VALUES
 ('Sample offer','Sample placeholder offer. Replace with a real promotion.','Limited',1,1);

-- Hotspot positions for the sample features
UPDATE car_features SET hot_x=35.3, hot_y=48 WHERE lower(name)='front grille';
UPDATE car_features SET hot_x=47,   hot_y=48 WHERE name='LED headlights';
UPDATE car_features SET hot_x=53.6, hot_y=61 WHERE name='Alloy wheels';
UPDATE car_features SET hot_x=60,   hot_y=32 WHERE name='Roof rails';
UPDATE car_features SET hot_x=50,   hot_y=39 WHERE name='Dashboard';
UPDATE car_features SET hot_x=60,   hot_y=39 WHERE name='Infotainment';
UPDATE car_features SET hot_x=45,   hot_y=39 WHERE name='Smartphone connectivity';
UPDATE car_features SET hot_x=57,   hot_y=39 WHERE name='Navigation';
