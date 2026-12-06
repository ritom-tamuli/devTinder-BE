
# DevTinder APIs

### authRouter
## Login & Logout
- POST /signup
- POST /login
- POST /logout

### profileRouter
## Profile Related
- GET /profile/view
- PATCH /profile/edit
- PATCH /profile/password

### connectionRequestRouter
## Interested and Not Interested Dev Profiles (Like and dislike)
// - POST /request/send/interested/:userId
// - POST /request/send/ignored/:userId
- POST /request/send/:status/:toUserId (single endpoint handling for like and dislike scenarios)
## Request Review (Accept or Reject)
- POST /request/review/accepted/:requestId
- POST /request/review/rejected/:requestId

### userRouter
## User Interactions Related
- GET /user/requests/received
- GET /user/connections
- GET /user/feed