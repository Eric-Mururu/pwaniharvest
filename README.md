# PwaniHarvest

A direct marketplace connecting farmers and fishers in Kilifi County with buyers, with M-Pesa payments held until the buyer confirms delivery.

![PwaniHarvest home page](docs/01-home-top.jpg)

## Live Demo

**Try it here:** [pwaniharvest-web.onrender.com](https://pwaniharvest-web.onrender.com/)

Payments use the Safaricom Daraja sandbox, so no real money moves. If the app has been idle, the first load may take up to a minute while the server wakes up.

## The Problem

Farmers and fishers in Kilifi often sell through middlemen and cannot reach buyers directly, and buyers have no safe way to pay a seller they don't know.

## The Solution

PwaniHarvest lets approved producers list their produce and lets buyers order directly. The buyer pays by M-Pesa, the money is held, and the producer is paid only after the buyer taps "I received my order".

## Tech Stack

- **Frontend:** React (Vite)
- **Backend:** Django and Django REST Framework
- **Payments:** M-Pesa Daraja API (STK Push with callback)
- **Database:** SQLite (development)


## Features

- User accounts with three roles: producer, buyer and admin
- Producer approval before a producer can sell
- Produce listings with search and filters
- Orders that move through Pending, Confirmed, Delivered and Fulfilled
- M-Pesa STK Push payment with callback handling
- Held payment: money is held until the buyer confirms "I received my order"

## Screenshots

### Browse produce
![Produce listings](docs/03-listings.jpg)

### Pay with M-Pesa
![M-Pesa payment page](docs/07-pay-page.jpg)

### Payment held until delivery
![Payment received and held](docs/09-payment-received.jpg)

### Admin dashboard
![Admin dashboard](docs/13-admindashboard.jpg)

## Backend Setup

1. Go into the backend folder:

   ```bash
   cd backend
   ```

2. Create and activate a virtual environment:

   ```bash
   python -m venv venv
   source venv/bin/activate
   ```

3. Install the dependencies:

   ```bash
   pip install -r requirements.txt
   ```

4. Create a file named `.env` inside the `backend` folder with these values (use your own, from the Safaricom Daraja sandbox):

   ```
   SECRET_KEY=your-secret-key
   DEBUG=True
   MPESA_CONSUMER_KEY=your-consumer-key
   MPESA_CONSUMER_SECRET=your-consumer-secret
   MPESA_SHORTCODE=your-shortcode
   MPESA_PASSKEY=your-passkey
   MPESA_BASE_URL=your-daraja-base-url
   MPESA_CALLBACK_URL=your-public-callback-url
   FRONTEND_URL=your-frontend-url
   ```

5. Create the database tables and start the server:

   ```bash
   python manage.py migrate
   python manage.py runserver
   ```
### Notes on settings

- The app runs locally without `DATABASE_URL`. It falls back to a SQLite file automatically. Set `DATABASE_URL` only when deploying with another database such as PostgreSQL.
- `CLOUDINARY_URL` is optional. If it is set, uploaded images go to Cloudinary. If not, they are saved in the local `media` folder.
- The `MPESA_*` values are needed only to test payments. Without them the rest of the app still runs.

## Frontend Setup

Open a second terminal (keep the backend running in the first one).

1. Go into the frontend folder and install the dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Open the address that Vite prints in the terminal (usually `http://localhost:5173`).

The frontend expects the backend at `http://127.0.0.1:8000/api` by default. To use a different backend address, create a file named `.env` inside the `frontend` folder:

```
VITE_API_URL=your-backend-api-url
```

## Coming Next
- Admin tools to manage and suspend accounts