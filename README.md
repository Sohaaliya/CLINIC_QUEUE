# Queue Cure '26 – Intelligent Clinic Queue Management Platform

## Overview

Queue Cure '26 is a real-time clinic queue intelligence platform designed to reduce patient waiting anxiety, improve clinic operational efficiency, and provide complete queue transparency.

Traditional outpatient clinics often suffer from long waiting times, crowded reception desks, manual token management, and a lack of real-time visibility. Queue Cure addresses these challenges through live queue tracking, intelligent ETA prediction, voice announcements, and real-time synchronization across multiple screens.

The platform provides:

* Receptionist Dashboard for queue management
* Patient Tracking Portal with live ETA updates
* Waiting Room Display with voice announcements
* Smart ETA prediction engine
* Real-time synchronization using Socket.IO
* Queue activity monitoring and analytics

---

## Key Features

### Receptionist Dashboard

* Register new patients
* Manage consultation workflow
* Call next patient
* Call specific patient
* Start consultation
* Complete consultation
* Skip and recall patients
* Monitor queue health
* View real-time activity feed

### Patient Tracking Portal

* Unique tracking ID for every patient
* Live queue position tracking
* Patients ahead counter
* Estimated waiting time
* Consultation status updates
* Queue progress timeline

### Waiting Room Display

* Large "Now Serving" display
* Upcoming patient queue
* Real-time updates
* Voice announcements using Web Speech API

### Real-Time Synchronization

* Socket.IO powered communication
* Instant updates across all connected clients
* Automatic reconnection and state synchronization
* Live queue broadcasts

### Intelligent ETA Engine

* Dynamic waiting time calculation
* Consultation-category-based predictions
* Historical consultation learning
* Remaining consultation time estimation
* Confidence and margin calculations

---

## Core Innovations

* Real-time clinic queue synchronization
* QR-based patient self-tracking
* Intelligent ETA prediction engine
* Dynamic priority queue management
* Voice announcements for waiting rooms
* Live activity timeline
* Auto-reconnect and state recovery
* Modular client-server architecture

---

## Queue Priority Logic

Patients are ordered according to the following priority levels:

| Priority | Category       |
| -------- | -------------- |
| 1        | Emergency      |
| 2        | Pregnant Woman |
| 3        | Senior Citizen |
| 4        | Normal Patient |

### Sorting Rules

1. Patients currently in consultation remain active.
2. Waiting patients are sorted by priority.
3. Patients within the same priority group follow First-Come-First-Served ordering.
4. Recalled patients return according to their original check-in time and priority.

---

## Intelligent ETA Calculation

The ETA engine estimates waiting times using:

* Active consultation remaining time
* Number of patients ahead in the queue
* Consultation category averages
* Historical consultation durations

For each waiting patient, the system calculates:

ETA = Remaining Active Consultation Time + Sum of Expected Durations of Patients Ahead

When a consultation is completed, actual consultation duration is recorded and used to improve future predictions.

---

## System Architecture

### Backend

* Express.js REST API
* Socket.IO Server
* Queue Management Service
* ETA Calculation Service
* Activity Logging Service
* Database Layer

### Frontend

* Next.js 14
* React
* Tailwind CSS
* Socket.IO Client
* Shared State Management
* Real-Time UI Updates

---

## Project Structure

### Backend

backend/
├── src/
│ ├── config/
│ │ ├── db.js
│ │ └── constants.js
│ ├── models/
│ │ ├── Patient.js
│ │ ├── Consultation.js
│ │ └── CategoryStats.js
│ ├── routes/
│ │ ├── patientRoutes.js
│ │ ├── queueRoutes.js
│ │ └── configRoutes.js
│ ├── services/
│ │ ├── queueService.js
│ │ └── etaService.js
│ ├── sockets/
│ │ └── socketHandler.js
│ └── server.js
└── package.json

### Frontend

frontend/
├── src/
│ ├── app/
│ │ ├── dashboard/
│ │ ├── track/[trackingId]/
│ │ ├── waiting-room/
│ │ └── page.tsx
│ ├── components/
│ ├── hooks/
│ └── lib/
└── package.json

---

## Tech Stack

### Frontend

* Next.js 14
* React
* TypeScript
* Tailwind CSS
* Socket.IO Client
* Lucide React

### Backend

* Node.js
* Express.js
* Socket.IO
* MongoDB
* Mongoose

### Real-Time Communication

* Socket.IO

---

## Socket Events

### INITIAL_STATE

Sent when a client connects.

Payload:

{
queue,
stats,
activities
}

### QUEUE_UPDATED

Sent after any queue action.

Payload:

{
queue,
stats,
activities
}

### Client Events

* connect
* disconnect
* connect_error
* INITIAL_STATE
* QUEUE_UPDATED

---

## Backend API

### Patient Routes

GET /api/patients

Returns all queue data.

POST /api/patients

Creates a new patient.

Required:

{
"name": "John",
"category": "Fever"
}

Optional:

{
"phone": "9876543210",
"priority": 4
}

GET /api/patients/track/:trackingId

Returns patient tracking information.

---

### Queue Routes

GET /api/queue/stats

Returns queue statistics.

GET /api/queue/activities

Returns activity history.

POST /api/queue/call-next

Calls next patient.

POST /api/queue/call/:id

Calls specific patient.

POST /api/queue/start/:id

Starts consultation.

POST /api/queue/complete/:id

Completes consultation.

POST /api/queue/skip/:id

Skips patient.

POST /api/queue/recall/:id

Recalls skipped patient.

POST /api/queue/reset

Resets queue state.

---

## Installation

### Clone Repository

```bash
git clone <repository-url>
cd clinic
```

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

Backend runs at:

```text
http://127.0.0.1:5000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

```text
http://127.0.0.1:3000
```

---

## Testing Real-Time Synchronization

1. Open Receptionist Dashboard.
2. Open Waiting Room Display.
3. Open Patient Tracking Page.
4. Add a patient from Dashboard.
5. Verify all screens update instantly.
6. Call and start consultation.
7. Verify ETA recalculations.
8. Complete consultation.
9. Verify queue updates across all clients.

---

## Future Enhancements

* Multi-doctor support
* Appointment scheduling
* WhatsApp integration
* SMS notifications
* Peak-hour analytics
* Doctor-specific ETA models
* Cloud deployment and monitoring

---

## Project Value

Queue Cure '26 demonstrates a complete real-time clinic queue management ecosystem by combining:

* Intelligent ETA prediction
* Live queue tracking
* Priority-based patient management
* Voice-assisted patient calling
* Real-time synchronization
* Modern web technologies

The platform improves patient experience, reduces receptionist workload, and increases operational efficiency in outpatient clinics.
