Local Homemade Food Marketplace (Mini Swiggy but unique)

Overview

This monorepo contains a simple microservices-based Local Homemade Food Marketplace application.
Each service is independent and communicates via an API Gateway.

Services

- api-gateway (port 4000)
- user-service (port 5001) — authentication, register/login (JWT)
- recipe-service (port 5002) — add and list recipes
- order-service (port 5003) — place orders and list orders by user
- notification-service (port 5004) — simulated notifications (console)
- frontend (React + Vite) — UI that talks to the API Gateway

Quickstart

1. Start MongoDB locally.
2. For each service copy `.env.example` to `.env` and run `npm install` then `npm run dev`.
3. Start the API Gateway (`api-gateway`) and the `frontend` app.

Testing

- Postman collection: `postman_local_api_collection.json`
- Postman environment: `postman_local_api_environment.json`

License

MIT
