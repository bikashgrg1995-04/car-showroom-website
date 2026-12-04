-- Home page text taken from the design mockup. Verify these figures before publishing.
UPDATE settings SET value='Toyota' WHERE key='site_name';
UPDATE cars SET name='Land Cruiser', tagline='Go Anywhere. In Style.', engine='3.5L V6 Hybrid',
  power='409 HP', transmission='10-Speed Automatic', efficiency='12.5 km/l'
WHERE slug='land-cruiser-300';
UPDATE car_features SET name='Front Grille', description='Bold and commanding grille for a powerful presence.', sort=0
WHERE car_id=(SELECT id FROM cars WHERE slug='land-cruiser-300') AND lower(name)='front grille';
