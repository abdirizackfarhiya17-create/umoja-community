# Umoja Community — Core System Design Document

## 1. User Stories
1. **Create Community:** As a registered user, I want to create a new community with a name, description, and type so I can gather people around a shared interest or location.
2. **Browse & Search Communities:** As a visitor or member, I want to view all communities and filter them by name so I can easily find groups to join.
3. **View Community Details:** As a user, I want to view a specific community's details by its ID so I can learn about its purpose before joining.
4. **Join Community:** As a member, I want to join an open community or request access to a private one so I can participate in discussions and events.
5. **Create Posts & Comments:** As a community member, I want to publish posts and reply to discussions so I can share updates and engage with peers.
6. **Organize Community Events:** As a community admin, I want to create and manage events within my community so members can RSVP and attend meetups.
7. **Moderate Members & Content:** As a community admin, I want to approve/remove members and delete inappropriate posts to keep the community safe.

---

## 2. Roles
Umoja Community uses a two-tier role hierarchy (Platform-level and Community-level):

* **Platform Level:**
  * **Super Admin:** Full system access; can manage all users, suspend communities, and configure platform-wide settings.
  * **Standard User:** Authenticated user; can browse public communities, create new communities, and join existing ones.
* **Community Level:**
  * **Community Admin (Creator/Moderator):** Assigned automatically to the user who creates a community (or promoted by another admin). Can edit community details, approve membership requests, create events, and moderate posts.
  * **Community Member:** Standard participant within a community. Can view community content, create posts, comment, and RSVP to events.

---

## 3. Entities
The core domain consists of five primary entities:

| Entity | Fields & Types | Description |
| :--- | :--- | :--- |
| **User** | `id` (string), `fullName` (string), `email` (string), `passwordHash` (string), `platformRole` ('super_admin' \| 'user'), `createdAt` (Date) | Represents a registered individual on the platform. |
| **Community** | `id` (string), `name` (string), `description` (string), `type` ('public' \| 'private' \| 'interest' \| 'neighborhood'), `createdAt` (Date) | A group space where members gather and interact. |
| **Membership** | `id` (string), `userId` (string), `communityId` (string), `role` ('admin' \| 'member'), `status` ('active' \| 'pending'), `joinedAt` (Date) | Join table linking users to communities with their community-level role. |
| **Post** | `id` (string), `communityId` (string), `authorId` (string), `title` (string), `content` (string), `createdAt` (Date) | Discussions, announcements, or updates shared inside a community. |
| **Event** | `id` (string), `communityId` (string), `organizerId` (string), `title` (string), `location` (string), `eventDate` (Date), `createdAt` (Date) | Scheduled gatherings or meetups hosted by a community. |

---

## 4. API Endpoints (Phase 1 — Communities Module)

| Method | Endpoint | Query / Body Parameters | Success Response | Error Response | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/communities` | Query: `?search=<term>` (optional) | `200 OK` — Array of `Community` objects | — | Lists all communities, or filters by case-insensitive name match. |
| `GET` | `/api/communities/:id` | Param: `id` (string) | `200 OK` — Single `Community` object | `404 Not Found` | Retrieves a single community by its unique ID. |
| `POST` | `/api/communities` | Body: `{ name, description, type }` | `201 Created` — Created `Community` object | `400 Bad Request` | Creates a new community and stores it in memory. |

