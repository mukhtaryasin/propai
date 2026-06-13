alter table properties
  add column if not exists bedrooms int,
  add column if not exists bathrooms numeric,
  add column if not exists car_spaces int,
  add column if not exists property_url text;
