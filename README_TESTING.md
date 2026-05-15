Local Homemade Food Marketplace (Mini Swiggy but unique) - Testing

Overview
- Project: Local Homemade Food Marketplace (Mini Swiggy but unique)
- Base URL: http://localhost:4000/api
- Import the collection: postman_local_api_collection.json
- Import the environment: postman_local_api_environment.json

Postman import
1. Open Postman → Import → File → select postman_local_api_collection.json
2. Import environment: Import → File → select postman_local_api_environment.json
3. Run requests in this order: Register → Login → Create Recipe → Get Recipes → Place Order → Get Orders

Quick Newman run (needs Node.js + newman)

PowerShell:

    npm install -g newman
    newman run postman_local_api_collection.json -e postman_local_api_environment.json --delay-request 100

VS Code REST Client
- Use `requests.http` to run requests directly from VS Code (REST Client extension).

Notes
- Save the `token` from the Login response into the environment variable `token` (Postman does this automatically with the provided tests).
- Use `Authorization: Bearer {{token}}` for endpoints that require auth.
- All responses are expected to be JSON; verify `success` flag and resource ids.
