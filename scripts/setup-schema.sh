#!/bin/bash
# Creates all PocketBase collections via REST API (PocketBase 0.38+)
# Run after docker compose up -d and creating a superuser at http://localhost:8090/_/

set -e

PB_URL="${PB_URL:-http://localhost:8090}"
ADMIN_EMAIL="${ADMIN_EMAIL:-test@test.com}"
ADMIN_PASS="${ADMIN_PASS:-test@test.com}"

echo "==> Authenticating as PocketBase superuser..."

AUTH_RESPONSE=$(curl -s -X POST "$PB_URL/api/collections/_superusers/auth-with-password" \
  -H "Content-Type: application/json" \
  -d "{\"identity\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASS\"}")

TOKEN=$(echo "$AUTH_RESPONSE" | python3 -c "import sys,json; print(json.load(sys.stdin).get('token',''))" 2>/dev/null)

if [ -z "$TOKEN" ]; then
  echo "ERROR: Could not authenticate."
  echo "Server: $AUTH_RESPONSE" | head -c 300
  exit 1
fi

AUTH_HEADER="Authorization: Bearer $TOKEN"
echo "==> Authenticated."

create_collection() {
  local name=$1 body=$2
  echo -n "  $name ... "
  RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$PB_URL/api/collections" \
    -H "Content-Type: application/json" \
    -H "$AUTH_HEADER" \
    -d "$body")
  HTTP_CODE=$(echo "$RESPONSE" | tail -1)
  BODY=$(echo "$RESPONSE" | sed '$d')
  if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "201" ]; then
    echo "✓"
  else
    MSG=$(echo "$BODY" | python3 -c "import sys,json; print(json.load(sys.stdin).get('message',''))" 2>/dev/null || echo "$BODY")
    echo "✗ $MSG"
  fi
}

echo "==> Creating collections..."

# PocketBase 0.37+ uses "fields" (not "schema") with "id" on each field

create_collection "services" '{
  "name":"services","type":"base",
  "fields":[
    {"id":"name","name":"name","type":"text","required":true},
    {"id":"slug","name":"slug","type":"text","required":true},
    {"id":"short_description","name":"short_description","type":"text"},
    {"id":"description","name":"description","type":"editor"},
    {"id":"icon","name":"icon","type":"text"},
    {"id":"images","name":"images","type":"file","options":{"maxSelect":5}},
    {"id":"order","name":"order","type":"number"},
    {"id":"active","name":"active","type":"bool"}
  ]
}'

create_collection "pricing_cards" '{
  "name":"pricing_cards","type":"base",
  "fields":[
    {"id":"name","name":"name","type":"text","required":true},
    {"id":"price","name":"price","type":"number","required":true},
    {"id":"features","name":"features","type":"json"},
    {"id":"highlighted","name":"highlighted","type":"bool"},
    {"id":"order","name":"order","type":"number"},
    {"id":"active","name":"active","type":"bool"}
  ]
}'

create_collection "testimonials" '{
  "name":"testimonials","type":"base",
  "fields":[
    {"id":"client_name","name":"client_name","type":"text","required":true},
    {"id":"text","name":"text","type":"text","required":true},
    {"id":"rating","name":"rating","type":"number"},
    {"id":"avatar","name":"avatar","type":"file","options":{"maxSelect":1}},
    {"id":"order","name":"order","type":"number"},
    {"id":"active","name":"active","type":"bool"}
  ]
}'

create_collection "faq" '{
  "name":"faq","type":"base",
  "fields":[
    {"id":"question","name":"question","type":"text","required":true},
    {"id":"answer","name":"answer","type":"editor","required":true},
    {"id":"order","name":"order","type":"number"},
    {"id":"active","name":"active","type":"bool"}
  ]
}'

create_collection "gallery_items" '{
  "name":"gallery_items","type":"base",
  "fields":[
    {"id":"title","name":"title","type":"text","required":true},
    {"id":"before_image","name":"before_image","type":"file","options":{"maxSelect":1}},
    {"id":"after_image","name":"after_image","type":"file","options":{"maxSelect":1}},
    {"id":"description","name":"description","type":"text"},
    {"id":"order","name":"order","type":"number"},
    {"id":"active","name":"active","type":"bool"}
  ]
}'

create_collection "inquiries" '{
  "name":"inquiries","type":"base",
  "fields":[
    {"id":"name","name":"name","type":"text","required":true},
    {"id":"email","name":"email","type":"email","required":true},
    {"id":"phone","name":"phone","type":"text","required":true},
    {"id":"message","name":"message","type":"text","required":true},
    {"id":"images","name":"images","type":"file","options":{"maxSelect":5}},
    {"id":"status","name":"status","type":"select","options":{"values":["nou","vizualizat","programat","finalizat","ignorat"]}}
  ]
}'

create_collection "calendar_events" '{
  "name":"calendar_events","type":"base",
  "fields":[
    {"id":"title","name":"title","type":"text","required":true},
    {"id":"start","name":"start","type":"date","required":true},
    {"id":"end","name":"end","type":"date","required":true},
    {"id":"status","name":"status","type":"select","options":{"values":["programat","in-progres","finalizat","anulat"]}},
    {"id":"color","name":"color","type":"text"},
    {"id":"notes","name":"notes","type":"text"},
    {"id":"client_name","name":"client_name","type":"text"},
    {"id":"client_phone","name":"client_phone","type":"text"}
  ]
}'

echo ""
echo "==> Schema complete."
echo "==> PocketBase: $PB_URL/_/"
