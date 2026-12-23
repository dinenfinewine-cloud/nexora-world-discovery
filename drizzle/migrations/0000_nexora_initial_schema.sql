create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select, insert, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Own roles or admin can read" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins grant roles" on public.user_roles for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins remove roles" on public.user_roles for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.admin_emails (email text primary key);
grant all on public.admin_emails to service_role;
alter table public.admin_emails enable row level security;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text not null default '',
  avatar_url text,
  bio text not null default '',
  created_at timestamptz not null default now()
);
grant select on public.profiles to authenticated;
grant update (display_name, avatar_url, bio) on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Own profile or admin can read" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Users update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id, new.email,
    left(coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name', split_part(coalesce(new.email, ''), '@', 1)), 80)
  ) on conflict (id) do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.grant_listed_admin() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.email_confirmed_at is not null
     and exists (select 1 from public.admin_emails a where lower(a.email) = lower(new.email)) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end $$;
revoke execute on function public.grant_listed_admin() from public, anon, authenticated;
create trigger on_auth_user_confirmed after insert or update of email_confirmed_at on auth.users
  for each row execute function public.grant_listed_admin();

create table public.games (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  category text not null default 'arcade',
  kind text not null default 'embed' check (kind in ('builtin', 'embed')),
  builtin_key text,
  embed_url text,
  thumbnail_url text,
  featured boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index games_category_idx on public.games (category);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  body text not null default '',
  zone text not null default 'learning' check (zone in ('learning', 'nature')),
  category text not null default 'science',
  cover_url text,
  featured boolean not null default false,
  sponsored boolean not null default false,
  sponsor_name text,
  sponsor_url text,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index articles_zone_idx on public.articles (zone, category);

create table public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category text not null default 'educational',
  youtube_id text not null,
  channel text not null default '',
  featured boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index videos_category_idx on public.videos (category);

create table public.ads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text not null default 'banner' check (kind in ('adsense', 'banner', 'affiliate')),
  placement text not null default 'home',
  adsense_slot text,
  title text not null default '',
  description text not null default '',
  image_url text,
  link_url text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create index ads_placement_idx on public.ads (placement);

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'nature',
  image_url text not null,
  credit text not null default '',
  featured boolean not null default false,
  created_at timestamptz not null default now()
);
create index photos_category_idx on public.photos (category);

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  category text not null default 'science',
  question text not null,
  options text[] not null,
  correct_index integer not null default 0,
  explanation text not null default '',
  created_at timestamptz not null default now()
);

create table public.site_settings (
  key text primary key,
  value text not null default ''
);

create table public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null default '',
  message text not null,
  created_at timestamptz not null default now()
);
grant select, delete on public.contact_submissions to authenticated;
grant all on public.contact_submissions to service_role;
alter table public.contact_submissions enable row level security;
create policy "Admins read messages" on public.contact_submissions for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete messages" on public.contact_submissions for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.page_views (
  id bigint generated always as identity primary key,
  path text not null check (char_length(path) between 1 and 300),
  created_at timestamptz not null default now()
);
create index page_views_created_idx on public.page_views (created_at desc);
grant insert on public.page_views to anon, authenticated;
grant select on public.page_views to authenticated;
grant all on public.page_views to service_role;
alter table public.page_views enable row level security;
create policy "Anyone records a visit" on public.page_views for insert to anon, authenticated with check (true);
create policy "Admins read visits" on public.page_views for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.ad_events (
  id bigint generated always as identity primary key,
  ad_id uuid not null references public.ads(id) on delete cascade,
  event text not null check (event in ('impression', 'click')),
  created_at timestamptz not null default now()
);
create index ad_events_ad_idx on public.ad_events (ad_id, event);
grant insert on public.ad_events to anon, authenticated;
grant select on public.ad_events to authenticated;
grant all on public.ad_events to service_role;
alter table public.ad_events enable row level security;
create policy "Anyone records an ad event" on public.ad_events for insert to anon, authenticated with check (true);
create policy "Admins read ad events" on public.ad_events for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.revenue_entries (
  id uuid primary key default gen_random_uuid(),
  source text not null default 'adsense',
  amount numeric(12,2) not null check (amount >= 0),
  currency text not null default 'USD',
  entry_date date not null default current_date,
  note text not null default '',
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.revenue_entries to authenticated;
grant all on public.revenue_entries to service_role;
alter table public.revenue_entries enable row level security;
create policy "Admins read revenue" on public.revenue_entries for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins add revenue" on public.revenue_entries for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins edit revenue" on public.revenue_entries for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete revenue" on public.revenue_entries for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

do $$
declare t text;
begin
  foreach t in array array['games','articles','videos','ads','photos','quiz_questions','site_settings'] loop
    execute format('grant select on public.%I to anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "Admins insert" on public.%I for insert to authenticated with check ((select public.has_role((select auth.uid()), ''admin'')))', t);
    execute format('create policy "Admins update" on public.%I for update to authenticated using ((select public.has_role((select auth.uid()), ''admin''))) with check ((select public.has_role((select auth.uid()), ''admin'')))', t);
    execute format('create policy "Admins delete" on public.%I for delete to authenticated using ((select public.has_role((select auth.uid()), ''admin'')))', t);
  end loop;
  foreach t in array array['games','articles','videos','ads'] loop
    execute format('create policy "Visitors read published" on public.%I for select to anon using (published)', t);
    execute format('create policy "Members read published, admins all" on public.%I for select to authenticated using (published or (select public.has_role((select auth.uid()), ''admin'')))', t);
  end loop;
  foreach t in array array['photos','quiz_questions','site_settings'] loop
    execute format('create policy "Anyone can read" on public.%I for select to anon, authenticated using (true)', t);
  end loop;
end $$;

create view public.ad_stats with (security_invoker = true) as
  select ad_id,
    count(*) filter (where event = 'impression') as impressions,
    count(*) filter (where event = 'click') as clicks
  from public.ad_events group by ad_id;
create view public.page_view_daily with (security_invoker = true) as
  select (created_at at time zone 'utc')::date as day, count(*) as views
  from public.page_views where created_at > now() - interval '30 days' group by 1;
create view public.page_view_top with (security_invoker = true) as
  select path, count(*) as views
  from public.page_views where created_at > now() - interval '30 days' group by path;
grant select on public.ad_stats, public.page_view_daily, public.page_view_top to authenticated;
grant select on public.ad_stats, public.page_view_daily, public.page_view_top to service_role;

create policy "Admins and avatar owners upload media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (
    (select public.has_role((select auth.uid()), 'admin'))
    or ((storage.foldername(name))[1] = 'avatars' and (storage.foldername(name))[2] = (select auth.uid())::text)));
create policy "Admins and avatar owners remove media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (
    (select public.has_role((select auth.uid()), 'admin'))
    or ((storage.foldername(name))[1] = 'avatars' and (storage.foldername(name))[2] = (select auth.uid())::text)));

insert into public.site_settings (key, value) values
  ('contact_email', ''), ('adsense_client_id', ''), ('social_youtube', ''), ('social_instagram', ''),
  ('social_x', ''), ('social_facebook', ''), ('owner_bio', '');

insert into public.games (slug, title, description, category, kind, builtin_key, featured) values
  ('star-defender', 'Star Defender', 'Pilot your ship, dodge incoming asteroids and blast them before they reach you.', 'action', 'builtin', 'shooter', true),
  ('neon-racer', 'Neon Racer', 'Switch lanes at speed and overtake traffic on an endless night highway.', 'racing', 'builtin', 'racer', true),
  ('number-merge', 'Number Merge', 'Slide the tiles and merge matching numbers to reach 2048.', 'puzzle', 'builtin', 'merge', true),
  ('memory-match', 'Memory Match', 'Flip the cards and find every matching pair in as few moves as you can.', 'puzzle', 'builtin', 'memory', false),
  ('snake', 'Snake', 'The arcade classic: eat, grow and never run into yourself.', 'arcade', 'builtin', 'snake', true);

insert into public.videos (title, channel, category, youtube_id, featured, description) values
  ('The Fermi Paradox — Where Are All The Aliens? (1/2)', 'Kurzgesagt – In a Nutshell', 'educational', 'sNhhvQGsMEc', true, 'An animated look at why we have not met anyone else in the universe yet.'),
  ('But what is a neural network? | Deep learning chapter 1', '3Blue1Brown', 'educational', 'aircAruvnKk', true, 'A visual introduction to how neural networks recognise patterns.'),
  ('Powers of Ten (1977)', 'Eames Office', 'educational', '0fKBhvDjuy0', false, 'A classic film about the relative scale of the universe.'),
  ('Perseverance Rover''s Descent and Touchdown on Mars', 'NASA', 'educational', '4czjS9h4Fpg', true, 'Official NASA footage of the rover landing on Mars.'),
  ('Do schools kill creativity?', 'TED', 'educational', 'iG9CE55wbtY', false, 'Sir Ken Robinson''s talk on creativity in education.'),
  ('The Simple Solution to Traffic', 'CGP Grey', 'educational', 'iHzzSao6ypE', false, 'Why traffic jams form and what could prevent them.'),
  ('The Egg - A Short Story', 'Kurzgesagt – In a Nutshell', 'entertainment', 'h6fcK_fRYaI', false, 'An animated short story.'),
  ('Official Minecraft Trailer', 'Minecraft', 'gaming', 'MmB9b5njVbA', true, 'The official trailer for Minecraft.'),
  ('The Legend of Zelda: Breath of the Wild - Nintendo Switch Presentation 2017 Trailer', 'Nintendo of America', 'gaming', 'zw47_q9wbBE', false, 'Official trailer from Nintendo.'),
  ('Big Buck Bunny - Official Blender Foundation Short Film', 'Blender', 'entertainment', 'aqz-KE-bpKQ', true, 'An open animated short film by the Blender Foundation.'),
  ('Sintel - Open Movie by Blender Foundation', 'Blender', 'entertainment', 'eRsGyueVLvQ', false, 'An open fantasy short film by the Blender Foundation.'),
  ('Tears of Steel - Blender VFX Open Movie', 'Blender', 'entertainment', 'R6MlUcmOul8', false, 'An open science-fiction short film by the Blender Foundation.');

insert into public.quiz_questions (category, question, options, correct_index, explanation) values
  ('science', 'Which gas do plants absorb from the air for photosynthesis?', array['Oxygen','Carbon dioxide','Nitrogen','Hydrogen'], 1, 'Plants take in carbon dioxide and release oxygen.'),
  ('science', 'What is the chemical symbol for gold?', array['Go','Gd','Au','Ag'], 2, 'Au comes from the Latin word aurum.'),
  ('science', 'At sea level, water boils at what temperature?', array['90 °C','100 °C','110 °C','120 °C'], 1, 'Water boils at 100 °C at standard sea-level pressure.'),
  ('space', 'Which is the largest planet in our solar system?', array['Saturn','Neptune','Earth','Jupiter'], 3, 'Jupiter is more massive than all the other planets combined.'),
  ('space', 'Which planet is known as the Red Planet?', array['Venus','Mars','Mercury','Jupiter'], 1, 'Iron oxide in the soil gives Mars its reddish colour.'),
  ('space', 'About how long does sunlight take to reach Earth?', array['8 seconds','8 minutes','8 hours','8 days'], 1, 'Light from the Sun takes roughly 8 minutes and 20 seconds.'),
  ('technology', 'What does HTTP stand for?', array['HyperText Transfer Protocol','High Transfer Text Process','Hyperlink Text Transport Program','Home Tool Transfer Protocol'], 0, 'HTTP is the protocol browsers use to request web pages.'),
  ('technology', 'Who invented the World Wide Web?', array['Bill Gates','Steve Jobs','Tim Berners-Lee','Alan Turing'], 2, 'Tim Berners-Lee proposed the Web in 1989 while working at CERN.'),
  ('technology', 'Which two digits does the binary system use?', array['1 and 2','0 and 1','0 and 9','1 and 10'], 1, 'Binary represents every value with 0s and 1s.'),
  ('nature', 'What is the largest animal known to have ever lived?', array['African elephant','Blue whale','Giant squid','Whale shark'], 1, 'Blue whales can grow to around 30 metres long.'),
  ('nature', 'How many hearts does an octopus have?', array['One','Two','Three','Four'], 2, 'Two pump blood through the gills and one pumps it around the body.'),
  ('nature', 'Which is the fastest land animal?', array['Lion','Pronghorn','Cheetah','Greyhound'], 2, 'Cheetahs can sprint at around 100 km/h over short distances.');

insert into public.articles (slug, title, excerpt, zone, category, featured, body) values
('why-is-the-sky-blue', 'Why Is the Sky Blue?', 'Sunlight looks white, yet the sky is blue. The answer is in how light meets air.', 'learning', 'science', true,
'Sunlight looks white, but it is a mixture of every colour of the rainbow. Each colour travels as a wave, and blue light has a much shorter wavelength than red light.

## Light meets air

When sunlight enters the atmosphere it collides with gas molecules, mostly nitrogen and oxygen. These molecules are far smaller than the wavelength of visible light, and they scatter short wavelengths much more strongly than long ones. This effect is called Rayleigh scattering.

Blue light is scattered in every direction across the sky, so wherever you look, some of it reaches your eyes. Violet light is scattered even more, but the Sun emits less of it and our eyes are less sensitive to it, so the sky appears blue rather than violet.

## Why sunsets are red

At sunrise and sunset, sunlight passes through much more air before reaching you. Most of the blue has been scattered out of the direct beam along the way, leaving the reds and oranges that colour the horizon.'),
('how-the-internet-delivers-a-web-page', 'How the Internet Delivers a Web Page', 'From typing an address to seeing a page: the journey takes a fraction of a second.', 'learning', 'technology', true,
'Opening a website feels instant, but several steps happen behind the scenes.

## Finding the address

Computers find each other using numeric IP addresses. When you type a name such as example.com, your device asks the Domain Name System (DNS) to translate that name into an IP address, a little like looking up a phone number.

## Breaking data into packets

Your browser then sends a request to the server at that address using HTTP. The data is split into small pieces called packets. The TCP/IP protocols label each packet, send it across the network and reassemble everything in the right order, re-sending any pieces that go missing.

## A physical journey

Packets hop between routers, each one choosing the next step toward the destination. Most international traffic travels through fibre-optic cables laid along the sea floor, as pulses of light.

## Building the page

The server answers with HTML, CSS, JavaScript and images. Your browser combines them and draws the page on your screen.'),
('a-quick-tour-of-the-solar-system', 'A Quick Tour of the Solar System', 'Eight planets, one star, and a great deal of empty space between them.', 'learning', 'space', true,
'Our solar system formed about 4.6 billion years ago from a collapsing cloud of gas and dust. At its centre is the Sun, which holds more than 99% of the system''s total mass.

## The rocky planets

Mercury, Venus, Earth and Mars are small and rocky. Mercury is the closest to the Sun. Venus is the hottest planet because its thick carbon dioxide atmosphere traps heat. Earth is the only world known to support life, and Mars is a cold desert with the tallest known volcano in the solar system, Olympus Mons.

## The giants

Jupiter and Saturn are gas giants made mostly of hydrogen and helium. Jupiter is the largest planet, more massive than all the others combined. Uranus and Neptune are ice giants, colder and rich in water, ammonia and methane.

## The scale of it

Light from the Sun reaches Earth in about 8 minutes and 20 seconds, but takes roughly four hours to reach Neptune. Beyond Neptune lies the Kuiper Belt, home to dwarf planets such as Pluto.'),
('six-facts-that-sound-wrong-but-are-true', 'Six Facts That Sound Wrong but Are True', 'Bananas are berries, and a day on Venus outlasts its year.', 'learning', 'facts', false,
'Some true things sound invented. Here are six that hold up.

## 1. An octopus has three hearts

Two hearts pump blood through the gills, and a third pumps it around the rest of the body. Octopus blood is blue because it carries oxygen with a copper-based molecule called haemocyanin.

## 2. Bananas are berries, strawberries are not

In botany, a berry is a fleshy fruit that develops from a single ovary. Bananas fit that definition. Strawberries do not: their flesh grows from the part of the plant that holds the flower.

## 3. A day on Venus is longer than its year

Venus takes about 243 Earth days to rotate once, but only about 225 Earth days to orbit the Sun.

## 4. Sharks are older than trees

Sharks appear in the fossil record around 450 million years ago. The earliest trees appeared tens of millions of years later.

## 5. The Eiffel Tower grows in summer

Iron expands when heated, so the tower can stand up to about 15 centimetres taller on hot days.

## 6. Wombat droppings are cube-shaped

Wombats are the only animals known to produce cube-shaped droppings, which are formed by the varying elasticity of their intestinal walls.'),
('how-elephants-remember-and-communicate', 'How Elephants Remember and Communicate', 'The largest land animals rely on memory, family and sounds too low for us to hear.', 'nature', 'animals', true,
'Elephants are the largest living land animals. African bush elephants are the biggest of the three species, with large males weighing around six tonnes.

## Family first

Elephant herds are led by a matriarch, usually the oldest female. Her memory of water sources, feeding grounds and dangers helps the family survive droughts, and herds led by older matriarchs tend to respond better to threats.

## Voices below our hearing

Elephants trumpet, but much of their communication is infrasound: deep rumbles below the range of human hearing. These calls can travel for kilometres, letting separated groups stay in touch.

## A remarkable trunk

A trunk is a fusion of the nose and upper lip, with tens of thousands of muscle units and no bones. It can lift heavy logs or pick up a single blade of grass.

## Under pressure

Habitat loss and poaching for ivory threaten elephants. African forest elephants are listed as Critically Endangered, and both African savanna and Asian elephants as Endangered, on the IUCN Red List.'),
('the-arctic-tern-longest-migration-on-earth', 'The Arctic Tern: The Longest Migration on Earth', 'A small seabird that sees two summers a year and more daylight than any other animal.', 'nature', 'birds', false,
'The Arctic tern weighs only about 100 grams, yet it makes the longest known migration of any animal.

## Pole to pole

Arctic terns breed in the Arctic and sub-Arctic during the northern summer. When the season ends, they fly south to the edge of the Antarctic pack ice to spend the southern summer there, then return north to breed again.

## How far is that?

Tracking studies using tiny geolocators have recorded individual birds travelling more than 70,000 kilometres in a single year. The birds do not fly in a straight line: they follow winding routes over the Atlantic that take advantage of prevailing winds.

## A life in daylight

Because they experience summer at both ends of the planet, Arctic terns probably see more daylight each year than any other creature.

## A long life of travel

Arctic terns can live for around 30 years. Over a lifetime, a single bird may fly a distance comparable to several return trips to the Moon.'),
('why-rainforests-matter', 'Why Rainforests Matter', 'They cover a small share of the land but shelter a huge share of life.', 'nature', 'forests', true,
'Tropical rainforests grow near the equator, where it is warm and wet all year. They cover only a small fraction of Earth''s land surface, yet scientists estimate they are home to around half of all land-dwelling plant and animal species.

## A forest in layers

A rainforest is organised vertically. The tallest trees form the emergent layer. Below them, the canopy is a dense roof of leaves where most rainforest animals live. Beneath it lie the shaded understorey and the dark forest floor, where fallen leaves decompose quickly.

## The Amazon

The Amazon is the largest tropical rainforest on Earth, spreading across nine South American countries. It releases enormous amounts of water vapour, which helps create rainfall across the continent.

## Carbon and climate

Trees absorb carbon dioxide as they grow and store carbon in their wood. When forests are cleared or burned, that carbon returns to the atmosphere, which is why protecting forests matters for the climate.

## Threats

Rainforests are being cleared mainly for agriculture, cattle ranching, logging and mining.'),
('coral-reefs-cities-of-the-sea', 'Coral Reefs: Cities of the Sea', 'Built by tiny animals, reefs support about a quarter of all marine species.', 'nature', 'oceans', true,
'Coral reefs cover less than one percent of the ocean floor, yet they support roughly a quarter of all known marine species.

## Corals are animals

A coral looks like a rock or a plant, but it is a colony of tiny animals called polyps. Reef-building corals produce a hard skeleton of calcium carbonate, and over thousands of years these skeletons build up into reefs.

## A partnership with algae

Microscopic algae called zooxanthellae live inside coral tissue. The algae use sunlight to make food and share it with the coral. They also give corals much of their colour.

## Bleaching

When the water stays too warm for too long, stressed corals expel their algae and turn white. This is called coral bleaching. Corals can recover if conditions improve, but long or repeated bleaching can kill them.

## The largest reef

Australia''s Great Barrier Reef is the largest coral reef system in the world, stretching for more than 2,300 kilometres.'),
('everyday-ways-to-help-the-environment', 'Five Everyday Ways to Help the Environment', 'Small habits add up when many people share them.', 'nature', 'environment', false,
'No single person can solve environmental problems alone, but everyday choices do add up.

## 1. Waste less food

Plan meals, store food properly and use leftovers. Food that is thrown away wastes the land, water and energy used to produce it.

## 2. Save energy at home

Switch off lights and devices you are not using, and choose efficient appliances and LED bulbs when it is time to replace old ones.

## 3. Reduce, reuse, then recycle

Avoiding waste comes first. Carry a reusable bottle and bag, repair things when you can, and recycle what is left according to local rules.

## 4. Travel smarter

Walking, cycling and public transport produce far lower emissions per person than driving alone.

## 5. Care for local nature

Plant native species, avoid littering and leave wild animals and plants undisturbed. Healthy local habitats support birds, insects and other wildlife.');