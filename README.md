# Hotel Leasing & Acquisition — Mobile App

End-to-end scaffold for the practical assignment: hotel owners list/manage properties,
buyers/investors browse, bid, negotiate and chat, and admins moderate the platform.

## Tech Stack

| Layer | Choice |
|---|---|
| Mobile | React Native (Expo) + React Navigation + Axios + Context API |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT (access token stored in AsyncStorage) |
| Images | Stored **in MongoDB** as binary data (Multer memory storage → `Image` collection), served via `GET /api/images/:id` |
| Real-time chat | Socket.io (optional; REST fallback always works) |

## Folder Structure

```
hotel-app/
├── backend/
│   ├── config/db.js
│   ├── models/          User, Hotel, Image, Offer, Conversation, Message, SavedHotel, Notification
│   ├── middleware/      auth.js (JWT + role check), upload.js (Multer memory storage)
│   ├── controllers/     auth, hotel, upload, image, offer, chat, saved, notification, admin
│   ├── routes/          one router file per controller
│   └── server.js
└── mobile/
    ├── api/api.js               axios instance, auto-attaches JWT
    ├── context/AuthContext.js   login/register/logout/session
    ├── navigation/              Root -> Auth | Owner | Buyer | Admin navigators
    └── screens/
        ├── auth/                Welcome, SignIn, SignUp
        ├── owner/                Dashboard, MyListings, AddHotel, EditHotel, ReceivedOffers
        ├── buyer/                Dashboard, Marketplace, HotelDetails, SavedHotels, MyOffers
        ├── admin/                Dashboard, UserManagement, HotelListingManagement, OfferActivityMonitoring
        └── shared/               ConversationList, ChatScreen, ProfileScreen
```

## 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env        # then edit MONGO_URI / JWT_SECRET
npm run dev                 # nodemon, restarts on file change
```

You need MongoDB running locally (`mongod`) or a MongoDB Atlas connection string in `.env`.
Server starts on `http://localhost:5001` by default.

Quick sanity check:
```bash
curl http://localhost:5001
# -> "Hotel Leasing & Acquisition API is running"
```

## 2. Mobile App Setup

```bash
cd mobile
npm install
npx expo start
```

Then press `a` for Android emulator, `i` for iOS simulator, or scan the QR code with
the Expo Go app on your phone.

### Important: point the app at your backend
Open `mobile/api/api.js` and set `BASE_URL`:
- Android emulator → `http://10.0.2.2:5001`
- iOS simulator → `http://localhost:5001`
- Physical phone → your computer's LAN IP, e.g. `http://192.168.1.5:5001`
  (phone and computer must be on the same Wi-Fi network)

## 3. Creating your first users

There's no admin sign-up screen (by design — admins shouldn't self-register). To create one:
1. Register normally as a "buyer" or "owner" through the app.
2. In MongoDB, manually change that user's `role` field to `"admin"` (via `mongosh` or MongoDB Compass).

```js
// mongosh example
use hotel_leasing_app
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```

## 4. What's implemented vs. what's left

**Fully working (backend + mobile UI wired together):**
- Registration/login for owners & buyers, JWT auth, role-based navigation
- Owner: dashboard stats, create/edit/publish/unpublish listings, image upload (stored in MongoDB), view & respond to offers (accept/reject/counter)
- Buyer: marketplace with full search/filters (city, state, type, deal type, price range, rooms, facilities), hotel details, save/unsave, submit offers, track offer status, withdraw offers
- Chat: start conversation from Hotel Details, conversation list, message thread (REST-based, Socket.io wired for real-time)
- Admin: platform stats + recent activity feed, user activate/deactivate, approve/reject/remove listings, offer & activity monitoring screen
- Notifications are created server-side on every offer/chat event (schema + logic done)

**You should extend before submitting (good places to show extra initiative):**
- A dedicated in-app Notifications screen (the `Notification` model + `/api/notifications` routes already exist — just needs a screen + bell icon badge)
- Form validation polish (e.g. a library like `react-hook-form` or `yup`) — current validation is basic `if` checks
- Pagination UI on the Marketplace screen (the API already supports `page`/`limit`)
- Push notifications (Expo Notifications) — mentioned as optional in the assignment
- Empty/loading/error states can be made prettier (skeleton loaders etc.)
- Unit/integration tests

## 5. Image storage (MongoDB)

Uploaded hotel images are stored **inside MongoDB**, not on local disk or an external
service. Multer uses memory storage to receive the file buffer, which is saved as an
`Image` document (`data: Buffer`, `contentType`). The hotel document keeps a list of
`/api/images/<id>` URLs. Images are served publicly by `GET /api/images/:id` so they load
directly in React Native `<Image>` tags. Deleting a listing also removes its images.

## 6. Database Design (matches assignment section 18)

`Users` —< `Hotels` —< `Images (stored in MongoDB, referenced by URL)`
`Hotels` —< `Offers` >— `Users (buyer/owner)`
`Conversations` (hotel + 2 participants) —< `Messages`
`Users` —< `SavedHotels` >— `Hotels`
`Users` —< `Notifications`

All relations use Mongoose `ObjectId` refs with `.populate()` used in controllers wherever
the frontend needs joined data (e.g. offer list shows hotel name + buyer name in one call).

## 7. Suggested build order if presenting this as a project (per assignment doc)

1. Auth (owner + buyer registration/login) — **done**
2. Owner: create/edit/publish hotel listing — **done**
3. Buyer: marketplace, search/filter, hotel details — **done**
4. Bidding/offer workflow both directions — **done**
5. Chat between buyer and owner — **done**
6. Admin moderation + offer/activity monitoring — **done**
7. Notifications screen + polish — **optional next step**
8. Deploy backend (Render/Railway) + point mobile app's `BASE_URL` at it, or keep local for demo
