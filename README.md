# Narcan Mapping

A public map of Narcan (naloxone) vending machine locations in Volusia County, Florida. It's built so someone on a phone can find the nearest machine fast.

**Live:** [volusianarcan.vercel.app](https://volusianarcan.vercel.app)

## What it does

- Plots every location on an OpenStreetMap base map, with popups showing the name and address
- Has a sidebar list of locations: tap one and the map flies to it and opens its popup
- Overlays the county boundary and city limits (GeoJSON), with toggles for each layer
- Filters by marker type, so other location types can share the map
- Puts mobile first: on small screens the sidebar opens by default and collapses behind a menu button

## How it works

Locations live in a plain JSON file (`src/addresses.json`) as name, street address, and type, so the people who maintain the list don't touch any code. At load time the app geocodes each address with OpenStreetMap's Nominatim service and caches the coordinates in the browser for 30 days. That keeps repeat visits instant and respects Nominatim's rate limits.

There's no backend and no API keys. It's a static site that deploys anywhere.

## Stack

React 19, TypeScript, Vite, Leaflet / react-leaflet, OpenStreetMap tiles + Nominatim geocoding. Deployed on Vercel.

## Running it locally

```bash
npm install
npm run dev
```

To add or change a location, edit `src/addresses.json`:

```json
{ "title": "Location name", "address": "123 Main St., DeLand 32720", "type": "narcan" }
```

## Built by

[Troy Shimkus](https://github.com/serendipitytech) / [Serendipity Technology](https://serendipitytechnology.com)
