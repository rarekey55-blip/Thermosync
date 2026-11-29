# ThermoSync — Field Heat & Hydration Manual

**Acodemic × KeebsforWater Global SDG Hackathon**  
An offline-first, zero-build Progressive Web App (PWA) engineered as a ruggedized **"Solar Paper & Industrial Instrument"** field manual for outdoor workers, students, and athletes facing extreme heat stress.

---

## 1. Problem Statement

Extreme wet-bulb and radiant heat events disproportionately impact outdoor workers, commuters, and athletes in regions with unreliable cellular connectivity. Generic weather apps report dry-bulb air temperature alone—ignoring solar radiation, wind speed, humidity, metabolic workload, and acclimatization—while failing to provide safe, body-mass-calibrated hydration pacing or emergency Heat Stroke aspiration guardrails.

ThermoSync solves this by running **ISO 7243 WBGT**, **ACGIH TLV**, and **NIOSH/ACSM** physiological models directly on-device with full offline continuity.

---

## 2. UN Sustainable Development Goals (SDG) Alignment

- **SDG 13 — Climate Action:** Translates raw micro-climate forecasts (shortwave solar radiation, wind, humidity, air temperature) into actionable ISO 7243 Wet-Bulb Globe Temperature (WBGT) risk tiers and mandatory shade-break regimes.
- **SDG 3 — Good Health & Well-Being:** Enforces clinical safety gates, hyponatremia fluid ceilings, and an OSHA/Red Cross Emergency Heat Triage modal that strictly contrasts Heat Exhaustion (alert oral sips) against Heat Stroke (**zero oral fluids** due to pulmonary aspiration risk + rapid external cooling).
- **SDG 6 — Clean Water & Sanitation:** Calculates exact reusable 750 mL bottle refill counts and integrates an interactive Leaflet.js + OpenStreetMap Overpass finder for free public drinking water stations and shaded shelters within 1.5 km.

---

## 3. Cited Physiological & Meteorological Equations

### 3.1 Stull (2011) Natural Wet-Bulb Temperature ($T_w$)
Stull, R. (2011). *Wet-Bulb Temperature from Relative Humidity and Air Temperature*. Journal of Applied Meteorology and Climatology, 50(11), 2267–2269:

$$T_w = T_a \cdot \arctan\!\left(0.151977 \sqrt{RH + 8.313659}\right) + \arctan(T_a + RH) - \arctan(RH - 1.676331) + 0.00391838 (RH)^{3/2} \arctan(0.023101 \cdot RH) - 4.686035$$

### 3.2 Black Globe Temperature ($T_g$) & Outdoor WBGT (ISO 7243)

$$T_g = T_a + \frac{0.0149 \cdot S_{\text{eff}}}{1 + 0.113 \cdot \max(0.4, v)^{0.6}}, \quad \text{WBGT} = 0.7\,T_w + 0.2\,T_g + 0.1\,T_a$$

where $S_{\text{eff}} = S$ in Direct Sun and $S_{\text{eff}} = 0.12 \cdot S$ in Covered/Shaded conditions.

### 3.3 Body-Mass Hydration & Dual Upper Safety Cap (NIOSH + ACSM)

$$\text{Hourly Target} = \min\!\big(W_{\text{kg}} \times k_{\text{tier}} \times m_{\text{role}},\; 1000\text{ mL/hr},\; 12 \times W_{\text{kg}}\text{ mL/hr}\big)$$

$$\text{Max Safe Deficit (ACSM 2\% Rule)} = W_{\text{kg}} \times 20\text{ mL}$$

- **1000 mL/hr ceiling:** NIOSH gastric emptying / fluid absorption limit.
- **12 × $W_{\text{kg}}$ mL/hr ceiling:** Body-mass hyponatremia safety guardrail.
- **Electrolyte Notice:** Triggered automatically for continuous exposure windows $\ge 2.0\text{ hours}$.

---

## 4. Tech Stack & Zero-Key Integrations

| Layer | Technology / Endpoint | Offline Behavior |
| :--- | :--- | :--- |
| **App Shell** | Vanilla HTML5, CSS3, ES6+ (Zero build step) | Pre-cached via `sw.js` (`thermosync-static-v1`) |
| **Geocoding** | Open-Meteo Geocoding API (`geocoding-api.open-meteo.com`) | Built-in diurnal presets (Amaravati, New Delhi, Phoenix, Singapore) |
| **Micro-Climate** | Open-Meteo Forecast API (`api.open-meteo.com`) | Cached in `localStorage` (`thermosync_last_weather_v1`) |
| **Refill & Shade Map** | Leaflet.js 1.9.4 + CartoDB Positron + OSM Overpass API | Synthetic `"Offline Reference Pin"` markers on timeout/rate-limit |
| **3-Layer Alerts** | Notification API + Web Audio API + `navigator.vibrate()` + `.ics` (`VALARM`) | 100% client-side execution |

---

## 5. Local & Vercel Deployment

### Local Static Server
No `npm install` or build step is required. Serve the project root with any static HTTP server:

```bash
npx serve .
```

Or using Python:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` (or the port printed by `serve`).

### Vercel Deployment
1. Push the repository (`index.html`, `manifest.json`, `sw.js`, `README.md`) to GitHub, GitLab, or Bitbucket.
2. Import the repository in **Vercel** with Framework Preset set to **Other** (no build command, output directory `.`).
3. Deploy—HTTPS is provisioned automatically, enabling full PWA installation, Service Worker caching, Geolocation, and Notification APIs.
