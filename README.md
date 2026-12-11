# Ride-Hailing Geospatial Survey — Colombo Metropolitan Area

A full-stack spatial web survey application built for GIS diploma research:

> **Research Title:** *Geospatial Analysis of Ride-Hailing Demand and User Demographics in the Colombo Metropolitan Area*  
> **Program:** Diploma in GIS and Remote Sensing — University of Sri Jayewardenepura

---

## Motivation

Standard survey tools such as Google Forms do not support embedded interactive maps for capturing geographic coordinates. To overcome this limitation and streamline the GIS workflow, this custom web application was built with:

- An **interactive Google Maps location picker** so respondents can easily pinpoint locations instead of typing ambiguous addresses.
- **Native PostgreSQL + PostGIS spatial storage** (`geometry(Point, 4326)`), allowing the survey database to be connected **directly to QGIS** for spatial visualization, hotspot analysis, and public transit gap analysis without manual geocoding.
- A **bilingual English / Sinhala (සිංහල) language switcher** to make the survey accessible to both riders and drivers across the Colombo Metropolitan Area.

---

## Key Features

- **Interactive Map Picker (Google Maps API & Places Search)**  
  Centered on the Colombo Metropolitan Area (`6.9271, 79.8612`), users can search for a junction or neighborhood, click directly on the map, or drag the marker to select their approximate location.
- **Bilingual UI (English & සිංහල)**  
  Instant switching between English and Sinhala across all form sections, questions, dropdown options, validation prompts, and confirmation messages while storing standardized English attribute values in PostgreSQL for clean analysis.
- **Dynamic Role-Based Survey Flow**  
  - Screens respondents for residency or frequent travel within the Colombo Metropolitan Area.
  - Dynamically renders relevant sections based on user role: **Customer (Rider/Delivery)**, **Driver/Rider Partner**, or **Both**.
  - Supports multi-select checkboxes, conditional follow-up fields (e.g., skipping delivery details if frequency is `"Never"`), and custom `"Other"` text inputs.
- **Direct Spatial Persistence (PostGIS / WGS 84)**  
  Coordinates submitted from the frontend are converted on the backend into JTS `Point` geometries in **EPSG:4326 (WGS 84)** and stored in PostGIS via Hibernate Spatial.
- **Anonymous Academic Data Collection**  
  Collects zero personally identifiable information (PII) and encourages generalized junction/neighborhood pinning to protect respondent privacy.
- **Containerized Stack**  
  Fully Dockerized frontend (React + Nginx), backend (Spring Boot), and PostGIS database orchestrated via Docker Compose.

---

## Architecture & Tech Stack

```text
┌───────────────────────────┐       HTTP POST (JSON)       ┌───────────────────────────────┐
│   React + TypeScript UI   │ ───────────────────────────► │   Spring Boot REST API        │
│   (Vite, Tailwind CSS)    │                              │   (Java 25, Hibernate Spatial)│
│   Google Maps + Places    │                              │   Converts lat/lng → Point    │
└───────────────────────────┘                              └──────────────┬────────────────┘
                                                                          │ JPA / JDBC
                                                                          ▼
┌───────────────────────────┐       Direct DB Connection   ┌───────────────────────────────┐
│           QGIS            │ ◄─────────────────────────── │   PostgreSQL 17 + PostGIS 3.5 │
│  Spatial Analysis & Maps  │                              │   geometry(Point, 4326)       │
└───────────────────────────┘                              └───────────────────────────────┘
```

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, `@react-google-maps/api`, Nginx |
| **Backend** | Java 25, Spring Boot 4.0.6, Spring Web MVC, Spring Data JPA, Hibernate Spatial (JTS), Lombok, Maven |
| **Database** | PostgreSQL 17 + PostGIS 3.5 (`postgis/postgis:17-3.5`) |
| **GIS Analysis** | QGIS connected directly to PostGIS (`EPSG:4326` / WGS 84) |
| **Deployment** | Docker, Docker Compose |

---

## Project Structure

```text
.
├── Form-front/
│   └── form-front/                # React + TypeScript + Vite frontend
│       ├── src/
│       │   ├── components/
│       │   │   ├── SurveyForm.tsx     # Multi-section bilingual survey form & validation
│       │   │   └── LocationPicker.tsx # Google Maps + Places Search interactive pin picker
│       │   ├── translations.ts        # English ('en') & Sinhala ('si') translation dictionary
│       │   ├── main.tsx               # App entry point
│       │   └── assets/                # Banner images
│       ├── .env.example               # Frontend environment variable template
│       ├── Dockerfile                 # Multi-stage Node 20 build + Nginx runtime (port 3000)
│       ├── nginx.conf                 # SPA routing & static asset caching
│       └── package.json
├── Form-back/                     # Spring Boot backend
│   ├── src/main/java/com/research/formBack/
│   │   ├── controller/SurveyController.java  # POST /api/surveys endpoint
│   │   ├── service/SurveyService.java        # DTO mapping & JTS Point (SRID 4326) creation
│   │   ├── model/SurveyResponse.java         # JPA entity with PostGIS geometry columns
│   │   ├── dto/SurveyRequestDto.java         # Request payload contract
│   │   ├── repo/SurveyRepo.java              # Spring Data JPA repository
│   │   └── config/WebConfig.java             # Environment-driven CORS configuration
│   ├── src/main/resources/application.properties
│   ├── Dockerfile                 # Multi-stage Maven build + Temurin JRE 25 runtime (port 8080)
│   └── pom.xml
├── docker-compose.yml             # Orchestrates PostGIS, Spring Boot backend, and React/Nginx frontend
├── .env.example                   # Root environment variable template for Docker Compose
└── .gitignore
```

---

## Survey Sections & Spatial Schema

### Survey Sections

1. **Section 1 — Screening, Demographics & User Role:** Colombo Metropolitan Area residency/travel check, age range, gender, primary occupation, and platform role (`Customer`, `Driver`, or `Both`).
2. **Section 2 — Customer: Spatial Data & Trip Characteristics:** Map-pinned primary residence / nearest major junction (`home_location`), trip purpose, transport mode (Motorbike, Three-wheeler, Car, Van), frequent times of day, and average trip cost.
3. **Section 3 — Customer: Public Transit Interaction:** Distance to nearest bus/train stop and Likert-scale reliance on ride-hailing due to public transit gaps.
4. **Section 4 — Customer: Delivery Intelligence:** Food/parcel delivery frequency, ordering times, and average delivery fee.
5. **Section 5 — Customer: App Preferences & Issues:** Preferred platform (PickMe, Uber, HelaGo, Other), key selection factor, average wait time, and main challenges.
6. **Section 6 — Driver: Operations & Challenges:** Primary driving platform, platform preference reasons, map-pinned primary operating area (`driver_operating_area`), average daily earnings, and driver challenges.

### Database Tables (PostgreSQL / PostGIS)

Hibernate automatically creates and updates the following tables:

- **`survey_response`** — Main table containing demographic, customer, and driver attributes along with two PostGIS point geometry columns:
  - `home_location` — `geometry(Point, 4326)`
  - `driver_operating_area` — `geometry(Point, 4326)`
- **Multi-select Collection Tables** (linked via foreign key `survey_id`):
  - `customer_frequent_times`
  - `customer_delivery_times`
  - `customer_primary_issues`
  - `driver_app_prefer_reasons`
  - `driver_primary_issues`

---

## API Reference

### Submit a Survey Response

```http
POST /api/surveys
Content-Type: application/json
```

**Example Request Payload:**

```json
{
  "residesInColombo": true,
  "ageRange": "25-34 years",
  "gender": "Female",
  "primaryOccupation": "Employed - Private Sector",
  "userRole": "As a Customer (Rider/Ordering Delivery)",
  "homeLocation": { "lat": 6.9271, "lng": 79.8612 },
  "primaryPurpose": "Commuting to work",
  "frequentTransportMode": "Three-wheeler (Tuk)",
  "frequentTimeOfDay": ["Morning Peak", "Evening Peak"],
  "averageTripCost": "LKR 501 - LKR 1,000",
  "distanceToTransit": "500m - 1km",
  "transitRelianceAgreement": "Agree",
  "deliveryFrequency": "Several times a week",
  "deliveryTimeOfDay": ["Evening/Dinner"],
  "averageDeliveryFee": "LKR 100 – LKR 250",
  "customerPreferredApp": "PickMe",
  "customerMostImportantFactor": "Price/Affordability",
  "averageWaitTime": "5-10 mins",
  "customerIssues": ["High prices or frequent surge pricing"]
}
```

**Response (`201 Created`):**

```json
{
  "message": "Survey submitted successfully!",
  "surveyId": 1
}
```

---

## Getting Started

### Prerequisites

- **Docker & Docker Compose** (recommended), or:
  - **Node.js 20+** (for frontend)
  - **Java 25** & Maven Wrapper `./mvnw` (for backend)
  - **PostgreSQL 17 with PostGIS** (for database)
- A **Google Maps API Key** with the **Maps JavaScript API** and **Places API** enabled.

### Option 1: Run with Docker Compose (Recommended)

1. Copy `.env.example` to `.env` in the repository root and fill in your credentials, Google Maps API key, and backend URL:

   ```bash
   cp .env.example .env
   ```

2. Set `CORS_ALLOWED_ORIGINS` in `.env` to include your frontend origin(s) (defaults to `http://localhost:3000,http://localhost:5173`).
3. Build and start all services:

   ```bash
   docker compose up --build -d
   ```

4. Access the services:
   - **Survey Web App:** `http://localhost:3000`
   - **Backend API:** `http://localhost:8080/api/surveys`
   - **PostgreSQL / PostGIS:** `localhost:5433`

### Option 2: Run Locally Without Docker

#### 1. Database Setup

Create a PostgreSQL database and enable the PostGIS extension:

```sql
CREATE DATABASE "RH_SurveyDB";
\c "RH_SurveyDB"
CREATE EXTENSION postgis;
```

Set `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, and `SPRING_DATASOURCE_PASSWORD` in your environment (or update `Form-back/src/main/resources/application.properties` locally without committing credentials).

#### 2. Backend (Spring Boot)

```bash
cd Form-back
./mvnw spring-boot:run
```

*(On Windows PowerShell, run `.\mvnw.cmd spring-boot:run`.)*

#### 3. Frontend (React + Vite)

Copy `Form-front/form-front/.env.example` to `Form-front/form-front/.env` and add your Google Maps API key and backend URL:

```bash
cd Form-front/form-front
cp .env.example .env
```

Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

---

## Connecting to QGIS for Geospatial Analysis

1. Open **QGIS** and go to **Layer → Add Layer → Add PostGIS Layers** (or use the **Browser** panel → **PostgreSQL → New Connection**).
2. Enter your database connection details:
   - **Host:** `localhost` (or your server IP)
   - **Port:** `5433` (Docker default) or `5432` (local PostgreSQL)
   - **Database:** `rh_survey` (or `RH_SurveyDB`)
   - **Username / Password:** Your configured database credentials
3. Expand the `public` schema and load **`survey_response`**. Because `survey_response` has two geometry columns (`home_location` and `driver_operating_area`), QGIS lets you add each as a separate point layer in **EPSG:4326 (WGS 84)** for independent customer demand and driver supply analysis.
4. Multi-select tables (`customer_frequent_times`, `customer_primary_issues`, `driver_primary_issues`, etc.) can be joined in QGIS or queried via SQL views using `survey_id`.

---

## Security Note

- Never commit `.env` files containing real database passwords or API keys (ignored by `.gitignore`).
- Restrict your Google Maps API key by HTTP referrer in Google Cloud Console before deploying publicly.
