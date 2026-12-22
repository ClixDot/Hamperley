# Hamperley

Luxury gift hamper website with WhatsApp ordering, and a dashboard that controls all of it.

- **`app/`**: the website, the dashboard (`/admin`) and the server
- **`data/`**: content, login and uploads, created on first run. Not in git, so back it up.

```
cd app
npm install
npm run dev
```

The website opens at the address shown, and the dashboard at `/admin`. The first visit to the dashboard on this computer creates the owner login.

## Deploying

The repository root has a `Dockerfile`. Three things are needed on the server:

1. A persistent volume mounted at `/data` (or the folder in `DATA_DIR`). Without it, dashboard changes are lost on each deploy.
2. `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10 characters or more) as environment variables. They create the owner login on the first start. Later password changes are made in the dashboard.

3. `CLOUDINARY_URL` as an environment variable, in the form `cloudinary://<api_key>:<api_secret>@<cloud_name>`. Copy it from the Cloudinary console (Settings → API Keys).

## Pictures and videos (Cloudinary)

When `CLOUDINARY_URL` is set, everything uploaded in the dashboard is stored on Cloudinary, in the `hamperley` folder. Without it, uploads stay in `DATA_DIR/uploads`.

- **First start with Cloudinary:** the server moves every picture the website uses (the built-in photos and older uploads) to Cloudinary and updates the addresses in the draft, the live site, older versions and the media library. A backup of the old documents is saved as `db/backup-before-cloudinary-<time>.json`. After that it does nothing on start.
- **Speed:** the website asks Cloudinary for the best format for each browser (AVIF or WebP), automatic quality, and a width that fits the spot (phone, tablet, desktop, thumbnail).
- **Deleting:** deleting a file in Dashboard → Media deletes it from Cloudinary too. A file the website or a recent version still uses can’t be deleted; replace it there first. Removing a picture from a page only unlinks it, so Undo and older versions keep working; delete it in Media when it is no longer needed.
- **On this computer:** put the same line in a `.env` file in the project folder. It is never added to git or to the Docker image.

## Database (MongoDB)

When `MONGODB_URI` is set (for example `mongodb+srv://<user>:<password>@cluster0.xxxx.mongodb.net/`), the content, draft, older versions, logins, sessions and media list are stored in MongoDB, in the `documents` collection of the `hamperley` database (`MONGODB_DB` changes the name). Without it they stay as JSON files in `DATA_DIR/db`.

- **First start on an empty database:** the JSON files in `DATA_DIR/db` are copied in, so nothing is lost. The files stay as a backup. If the database already has data, the files are not used.
- **Atlas Network Access** must allow the IP address of every server that connects, or the connection fails with an SSL alert error.
- If MongoDB can’t be reached, the server does not start, so the website never runs on two different copies of its data.
- The computer and the live server can share one database: what is saved on one is seen on the other within 2 seconds.

Storage is kept behind `app/server/storage.mjs`.
