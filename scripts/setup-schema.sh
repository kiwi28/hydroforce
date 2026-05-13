#!/bin/bash
# Creates all PocketBase collections via REST API
# Run after docker compose up -d

set -e

PB_URL="${PB_URL:-http://localhost:8090}"
ADMIN_EMAIL="${ADMIN_EMAIL:-admin@hydroforce.ro}"
ADMIN_PASS="${ADMIN_PASS:-changeme123}"

echo "==> Setting up PocketBase admin account..."

# Create admin via PocketBase API
curl -s -X POST "$PB_URL/api/admins" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASS\",\"passwordConfirm\":\"$ADMIN_PASS\"}" \
  || echo "Admin might already exist, continuing..."

# Auth as admin
AUTH_RESPONSE=$(curl -s -X POST "$PB_URL/api/admins/auth-with-password" \
  -H "Content-Type: application/json" \
  -d "{\"identity\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASS\"}")

TOKEN=$(echo "$AUTH_RESPONSE" | grep -o '"token":"[^"]*"' | head -1 | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "ERROR: Could not authenticate. Is PocketBase running at $PB_URL?"
  exit 1
fi

AUTH_HEADER="Authorization: Bearer $TOKEN"

echo "==> Creating collections..."

# Helper function to create collection
create_collection() {
  local name=$1
  local body=$2
  echo "  Creating $name..."
  curl -s -X POST "$PB_URL/api/collections" \
    -H "Content-Type: application/json" \
    -H "$AUTH_HEADER" \
    -d "$body" > /dev/null
  echo "  OK $name"
}

# 1. Services
create_collection "services" '{
  "name":"services","type":"base",
  "schema":[
    {"name":"name","type":"text","required":true},
    {"name":"slug","type":"text","required":true},
    {"name":"short_description","type":"text"},
    {"name":"description","type":"editor"},
    {"name":"icon","type":"text"},
    {"name":"images","type":"file","options":{"maxSelect":5}},
    {"name":"order","type":"number"},
    {"name":"active","type":"bool"}
  ]
}'

# 2. Pricing Cards
create_collection "pricing_cards" '{
  "name":"pricing_cards","type":"base",
  "schema":[
    {"name":"name","type":"text","required":true},
    {"name":"price","type":"number","required":true},
    {"name":"features","type":"json"},
    {"name":"highlighted","type":"bool"},
    {"name":"order","type":"number"},
    {"name":"active","type":"bool"}
  ]
}'

# 3. Testimonials
create_collection "testimonials" '{
  "name":"testimonials","type":"base",
  "schema":[
    {"name":"client_name","type":"text","required":true},
    {"name":"text","type":"text","required":true},
    {"name":"rating","type":"number"},
    {"name":"avatar","type":"file","options":{"maxSelect":1}},
    {"name":"order","type":"number"},
    {"name":"active","type":"bool"}
  ]
}'

# 4. FAQ
create_collection "faq" '{
  "name":"faq","type":"base",
  "schema":[
    {"name":"question","type":"text","required":true},
    {"name":"answer","type":"editor","required":true},
    {"name":"order","type":"number"},
    {"name":"active","type":"bool"}
  ]
}'

# 5. Gallery (relation fields omitted intentionally — add them via PocketBase UI
#    after collection IDs are known)
create_collection "gallery_items" '{
  "name":"gallery_items","type":"base",
  "schema":[
    {"name":"title","type":"text","required":true},
    {"name":"before_image","type":"file","options":{"maxSelect":1}},
    {"name":"after_image","type":"file","options":{"maxSelect":1}},
    {"name":"description","type":"text"},
    {"name":"order","type":"number"},
    {"name":"active","type":"bool"}
  ]
}'

# 6. Inquiries
create_collection "inquiries" '{
  "name":"inquiries","type":"base",
  "schema":[
    {"name":"name","type":"text","required":true},
    {"name":"email","type":"email","required":true},
    {"name":"phone","type":"text","required":true},
    {"name":"message","type":"text","required":true},
    {"name":"images","type":"file","options":{"maxSelect":5}},
    {"name":"status","type":"select","options":{"values":["nou","vizualizat","programat","finalizat","ignorat"]}},
    {"name":"honeypot","type":"text"},
    {"name":"timestamp","type":"number"}
  ]
}'

# 7. Calendar Events (relation fields omitted intentionally — add via PocketBase UI
#    after collection IDs are known)
create_collection "calendar_events" '{
  "name":"calendar_events","type":"base",
  "schema":[
    {"name":"title","type":"text","required":true},
    {"name":"start","type":"date","required":true},
    {"name":"end","type":"date","required":true},
    {"name":"status","type":"select","options":{"values":["programat","in-progres","finalizat","anulat"]}},
    {"name":"color","type":"text"},
    {"name":"notes","type":"text"},
    {"name":"client_name","type":"text"},
    {"name":"client_phone","type":"text"}
  ]
}'

echo ""
echo "==> Schema setup complete!"
echo "==> Admin: $ADMIN_EMAIL / $ADMIN_PASS"
echo "==> PocketBase UI: $PB_URL/_/"
