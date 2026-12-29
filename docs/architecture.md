# Architecture

Mini Data Store lets you browse and play large ROSbag recordings stored in your own S3 bucket, without downloading whole files first.

It runs in one of two modes, using the same code:

- **Local mode** (default): one person runs it on their own computer. There is no login.
- **Team mode** (optional): one team shares an installation. Members log in and see the recordings of their projects.

This page shows the planned design. The **Status** columns say what is already built and in which phase the rest is planned.

## 1. Components and technologies

```mermaid
flowchart TB
    user(["Researcher"])
    web["<b>Web app</b><br/>React"]
    player["<b>Player</b><br/>Lichtblick"]
    api["<b>Backend API</b><br/>FastAPI"]
    keycloak["<b>Login service</b><br/>Keycloak<br/><i>team mode only</i>"]
    db[("<b>Metadata</b><br/>SQLite or PostgreSQL")]
    s3[("<b>Recordings</b><br/>Amazon S3")]

    user --> web
    web -->|"REST requests"| api
    web -->|"opens with a<br/>temporary URL"| player
    web -.->|"log in"| keycloak
    api -.->|"get public keys<br/>to verify tokens"| keycloak
    api -->|"save and find<br/>metadata"| db
    api -->|"list files,<br/>read indexes"| s3
    player -->|"read only the<br/>parts being played"| s3

    classDef optional stroke-dasharray: 5 5
    class keycloak optional
```

Dashed parts exist only in team mode.

| Component | Technology | Responsibility | Status |
|---|---|---|---|
| Backend API | Python, FastAPI | Finds recordings, reads their metadata, checks access and creates temporary URLs | Started |
| Web app | React | Lets users browse recordings and open them | Phase 1 |
| Recordings | Amazon S3 | Stores the ROSbag files in a private bucket | Phase 2 |
| Metadata | SQLite (local), PostgreSQL (team) | Remembers what is known about each recording, not the files | Phase 2 (SQLite) |
| Player | Lichtblick | Plays a recording by reading it directly from S3 | Phase 3 |
| Login service | Keycloak | Logs users in and says which groups they belong to | Phase 4 |

## 2. Data model

```mermaid
classDiagram
    direction LR
    class User {
        id
        groups
    }
    class Project {
        id
    }
    class Recording {
        id
        name
        project_id
        owner_id
        duration_seconds
        topics
    }
    class RecordingFile {
        id
        recording_id
        location
        format
        size_bytes
    }
    User "*" -- "*" Project : member of
    User "1" -- "*" Recording : owns
    Project "1" -- "*" Recording : contains
    Recording "1" *-- "1..*" RecordingFile : consists of
```

A recording is one ROSbag, which can consist of several files. Every recording has a project and an owner, in both modes.

## 3. Access control

There is one rule: **a user can see a recording if they are a member of its project.** The owner is stored so that management actions, such as deleting, can be limited to them later.

The backend always applies this rule. Only the way it finds out who the user is depends on the `AUTH_MODE` setting:

| | Local mode | Team mode |
|---|---|---|
| `AUTH_MODE` | `local` | `keycloak` |
| Who is the user? | A built-in user called `local` | The user in the Keycloak access token |
| Which projects? | One project called `default` | The user's Keycloak groups; each group is one project |
| Access to S3 | The user's own AWS credentials | The backend's IAM role; members need no AWS account |
| Metadata | SQLite file | PostgreSQL |
| Reachable from | This computer only | The team's network or the internet |

Local mode has no login, so it must only listen on `127.0.0.1`.

## 4. Endpoints

| Method and path | Purpose | Returns | Status |
|---|---|---|---|
| `GET /health` | Check that the API is running | `{"status": "ok"}` | Built |
| `GET /recordings` | List the recordings the user can see | List of recordings | Phase 1 |
| `GET /recordings/{id}` | Show one recording | Recording with its topics and files | Phase 1 |
| `POST /recordings/scan` | Look for new recordings in the bucket | Number of recordings added | Phase 2 |
| `GET /recordings/{id}/files/{file_id}/url` | Get access to a file, to play or download it | Temporary URL | Phase 2 |

In team mode, every endpoint except `/health` needs an access token.

| Error | Meaning |
|---|---|
| `401` | The access token is missing or invalid (team mode) |
| `404` | The recording does not exist, or the user is not a member of its project |

FastAPI generates the exact request and response formats at `/docs` while the backend is running.

## 5. Messages between the components

### Scan the bucket

```mermaid
sequenceDiagram
    actor User as Researcher
    participant Web as Web app
    participant API as Backend API
    participant DB as Metadata
    participant S3 as Amazon S3

    User->>Web: Click scan
    Web->>API: POST /recordings/scan
    API->>S3: List files
    S3-->>API: File names and sizes
    loop For each new recording
        API->>S3: Read only the index
        S3-->>API: Duration and topics
        API->>DB: Save metadata
    end
    API-->>Web: 200, number added
```

MCAP files keep an index at the end, so the backend reads a small part of the file instead of many gigabytes.

### Browse recordings

```mermaid
sequenceDiagram
    actor User as Researcher
    participant Web as Web app
    participant API as Backend API
    participant DB as Metadata

    User->>Web: Open the web app
    Web->>API: GET /recordings
    alt Local mode
        API->>API: Use the built-in user
    else Team mode
        API->>API: Verify the token
    end
    API->>DB: Find recordings in the user's projects
    DB-->>API: Matching recordings
    API-->>Web: 200, list of recordings
    Web-->>User: Show the recordings
```

In team mode, the user first logs in at Keycloak, and the web app sends the resulting access token with every request. This login is called the *Authorization Code flow with PKCE*. The web app never sees the password.

### Play a recording

```mermaid
sequenceDiagram
    actor User as Researcher
    participant Web as Web app
    participant API as Backend API
    participant Player as Player
    participant S3 as Amazon S3

    User->>Web: Click play
    Web->>API: GET /recordings/{id}/files/{file_id}/url
    API->>API: Check access
    alt User can see the recording
        API->>API: Create a temporary URL
        API-->>Web: 200, temporary URL
        Web->>Player: Open with the URL
        loop While playing
            Player->>S3: Request the next part
            S3-->>Player: Part of the file
        end
    else User cannot see it
        API-->>Web: 404 Not Found
    end
```

The recording goes directly from S3 to the player, so the backend never handles the large files. The AWS secret key stays in the backend, but anyone who has the temporary URL can use it until it expires. The URL must last longer than a typical playback.

## 6. Phases

1. **Local app:** list recordings from a local folder and show them in a basic web app.
2. **S3:** scan a bucket, store metadata in SQLite and create temporary URLs. Terraform defines the bucket and its permissions, in the `data-store-infrastructure` repository.
3. **Player:** open recordings in Lichtblick.
4. **Team mode:** add Keycloak, PostgreSQL and project membership.
5. **Hosting and automation:** run team mode on AWS (ECS Fargate), and add automated tests, GitHub Actions and a Python client.

## 7. Open decisions

- Whether Lichtblick can open temporary S3 URLs reliably, including recordings with several files. To be tested before Phase 3.
- How recordings are assigned to projects in team mode, for example by their folder in the bucket.
- How to handle ROS 2 `.db3` recordings, which should be converted to MCAP to play well from S3.
- Where Keycloak, PostgreSQL and the web app run on AWS.
