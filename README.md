# Olympic Warriors

Website and back office for **Olympic Warriors**, a yearly team event whose disciplines come from a catalogue of about two dozen: rugby, dodgeball, relay, blindtest, quizzes, darts and more. Each year is an *edition* with its own teams, players and disciplines. The public site shows the schedule, results and overall ranking of every edition, in French and English. On the day, organisers enter scores from the same site.

- **Public pages** for each edition (`/<year>`):
  - a hub with a countdown
  - the overall ranking (podium, rosters, points)
  - the list of disciplines
  - each discipline's ranking and schedule
  - each team's results and games
- **Scheduling.** Each discipline uses one of two pairing systems:
  - Round robin: every round is generated up front, with referees assigned.
  - Swiss: the next round is generated when the previous one closes.
- **Scores stay hidden** until an organiser reveals the discipline. Visitors can see the pairings before that.
- **Organiser tools.** A staff account logged in at `/login` can do the following from the discipline pages of the latest edition:
  - enter game scores, points or times
  - reveal disciplines
  - close Swiss rounds
- **Registration import.** Uploading the registration form CSV on an edition creates its players and their skill ratings.
- **Edition transfer.** An edition can be exported to JSON and imported into another database, for example from local to production.

## Stack

| Part | Tech | Details |
| --- | --- | --- |
| [`server/`](server/) | Python 3.11, Django 4.2, Django REST Framework, PostgreSQL 16 | [server/README.md](server/README.md) |
| [`front/`](front/) | SvelteKit 2, Svelte 4 (plain JS), `adapter-node`, Vitest, Node 22 | [front/README.md](front/README.md) |
| Tooling | Docker Compose (dev and prod), GitHub Actions | |

```
browser ──> front (SvelteKit, server-side loads) ──> server (Django REST API) ──> PostgreSQL
```

The front never touches the database. For each edition it reads `/editions/` and one summary payload, `/edition/year/<year>/summary/`. Rankings are computed on the fly rather than stored. The one exception is a finishing order entered by hand for an old edition that has no result data.

## Repository layout

```
server/                          Django project (single app olympic_warriors): models, API, admin,
                                 schedulers, management commands, tests
front/                           SvelteKit site: routes, components, i18n, tests
docs/superpowers/specs/          one design spec per feature
docs/superpowers/plans/          the matching implementation plans
docker-compose.yml               development stack
compose.prod.yml                 production stack (gunicorn, Node, PostgreSQL)
compose.stage.yml                stage stack, the same shape
.github/workflows/test.yml       CI
CLAUDE.md                        detailed architecture notes
```

`server/docker-compose.yml` is stale. Always use the compose file at the root.

## Getting started

You need Docker with Compose v2. You don't need Python or Node on your machine.

1. **Prepare the server config.** Copy the env template, then set `SECRET_KEY` in `server/dev.env` to any non-empty string. Keep `server` in `ALLOWED_HOSTS`, because the front container calls the API under that hostname.

   ```bash
   cp server/.env.example server/dev.env
   ```

2. **Prepare the front config.** The template already points at the compose API.

   ```bash
   cp front/.env.example front/.env
   ```

3. **Start the stack.** This runs the migrations, the Django dev server and the Vite dev server. It stays in the foreground, so use a second terminal for the next steps.

   ```bash
   docker compose up --build
   ```

4. **Create an admin account.** The username and password come from `SU_USERNAME` and `SU_PASSWORD` in `dev.env`.

   ```bash
   docker compose exec server python manage.py createsu
   ```

5. **Add an edition.** Until one exists, the site's home page is a 404 ("No edition yet"). Either create an edition in the Django admin, or import a file someone exported with `export_edition` (see [server/README.md](server/README.md#management-commands)).

Once the stack is up, these are the local addresses:

| Service | Address |
| --- | --- |
| Site | http://localhost:5173 |
| API | http://localhost:3003 (there is no page at `/`; try `/editions/`) |
| Django admin | http://localhost:3003/admin/ |
| API docs (Swagger) | http://localhost:3003/api/schema/swagger/ |
| pgAdmin | http://localhost:5051, login `pgadmin4@pgadmin.org` / `admin`. To add the database inside pgAdmin, use host `db` and port `5433`. |
| PostgreSQL from your machine | `localhost:5433`, database `mydb-dev`, user `user` / `password` |

Five things tend to trip people up:

- `server/dev.env` is only read when the server starts. After editing it, run `docker compose restart server`.
- `API_URL` in `front/.env` is baked in at build time. Use `http://server:3003` inside Compose, and `http://localhost:3003` when the front runs natively.
- The front container's `node_modules` is an anonymous volume. After a dependency or Dockerfile change, run `docker compose up -d -V --build front` to recreate it.
- The compose project is `olympic-warriors-dev` whatever the checkout's folder is called, so all your checkouts and worktrees share one stack and one database: in a second one, `docker compose exec` runs the first one's code, and `up` or `down` acts on its containers. To give a checkout its own stack, put `COMPOSE_PROJECT_NAME=<another name>` in a `.env` at its root, and run one stack at a time, since the ports are the same.
- A stack started before the project had that name keeps its ports and its data, and the new one starts on an empty database. `docker compose ls` shows the old name, by default the folder's: `olympic-warriors` for a folder named `Olympic-Warriors`. On your own machine only (on the server, `olympic-warriors` is production), stop it with `docker compose -p <old name> down`, or keep using it with `COMPOSE_PROJECT_NAME=<old name>` in the root `.env`.

## Everyday commands

Everything runs through the containers:

```bash
docker compose exec server python manage.py test
```

```bash
docker compose exec server python manage.py makemigrations
```

```bash
docker compose exec front npm test
```

```bash
docker compose exec front npm run build
```

The part READMEs have the rest:

- [server/README.md](server/README.md): configuration, the domain model and scoring rules, the API, management commands, edition transfer, lint, adding a discipline.
- [front/README.md](front/README.md): running the front natively, routes, data flow, i18n, organiser tools, design tokens, test conventions.

## CI

[`.github/workflows/test.yml`](.github/workflows/test.yml) runs on every push and on pull requests to `main` and `dev`. It has three jobs:

- **`server`** runs the Django suite on Python 3.11 against a Postgres 16 service container, after `makemigrations --check --dry-run`, which fails when a model change has no migration. Its settings come from job variables, not from an env file.
- **`front`** runs `npm ci`, `npm test` and `npm run build` on Node 22.
- **`test`** runs pylint with `continue-on-error`, so lint findings never fail it, then builds the images and starts the containers. An image that does not build or a stack that does not start fails it, but nothing checks that the containers stay up.

Any failing job fails the workflow. None is a required status check, so look at them before merging.

## Deployment

Production and stage are two separate compose projects, each run from its own checkout. Each runs the API under gunicorn, the front as a Node server, and its own PostgreSQL.

| | File | Project | Folder on the server | Branch | Services |
| --- | --- | --- | --- | --- | --- |
| Production | [`compose.prod.yml`](compose.prod.yml) | `olympic-warriors` | `/opt/OW/Olympic-Warriors` | `main` | `server`, `db`, `front` |
| Stage | [`compose.stage.yml`](compose.stage.yml) | `olympic-warriors-stage` | `/opt/OW_stage/Olympic-Warriors` | `dev` | `server-stage`, `db-stage`, `front-stage` |

The proxy (nginx with Let's Encrypt) is not in this repository. It runs from the `owserver-infra` repository and reaches the containers by their aliases on the external Docker network `proxy`: `ow-server`, `ow-front`, `ow-stage-server` and `ow-stage-front`.

### Deploying

The commands in this section and the next name production's services. On stage, add `-stage` to the service name.

At the checkout's root:

```bash
git pull --ff-only
```

```bash
docker compose up -d --build
```

The images contain the code and nothing mounts the source, so a `git pull` alone changes nothing that runs, on stage too.

Nothing runs the migrations in production. When the pull brings some, replace the second command with these three, so that the server is up to date before the front. A front that calls `/me/` on a server without it treats every visitor as logged out, organisers included.

```bash
docker compose up -d --build server
```

```bash
docker compose exec server python manage.py migrate
```

```bash
docker compose up -d --build
```

Each checkout on the server has a git-ignored `.env` at its root with one line, `COMPOSE_FILE=compose.prod.yml` or `COMPOSE_FILE=compose.stage.yml`. Without it, a plain `docker compose` there reads the development file and acts on the project `olympic-warriors-dev` instead. Run every `docker compose` command from the checkout's root: from a subfolder such as `front/`, Compose picks the development file before it reads this `.env`. Never add `COMPOSE_PROJECT_NAME` to it: that one still applies from a subfolder, so with `olympic-warriors` an `up` there would replace production's containers.

### Before the first deploy

Work through these points:

- **`.env`.** Create it at the root of the checkout, as described above.
- **Volumes.** They are external: Compose never creates or deletes them, and a missing one is an error. On a new server, create each one listed at the end of the compose file by hand, with `docker volume create <name>`. The network `proxy` is external too: set up the proxy first, from its own repository, whose README has the command that creates the network with the right subnet.
- **Server config.** Create `server/prod.env`: `ENV=prod` reads it instead of `dev.env`. The image build needs it too, because it runs `collectstatic` with `ENV=prod`, so it must hold at least `SECRET_KEY`, `DEBUG` and the `DB_*` keys. Production has `DB_HOST=db`, `DB_PORT=5432` and `server` in `ALLOWED_HOSTS`; stage has `DB_HOST=db-stage`, `DB_PORT=5433` and `server-stage`. It is copied into the image at build time, so after editing `prod.env`, rebuild `server` rather than restarting it.
- **Front config.** `front/.env` must hold the site's own `API_URL` before you build the front image: `http://server:3003` for production, `http://server-stage:3004` for stage. Never use production's value on stage: the name `server` also resolves there, through the network `proxy`, so stage would show production's data and send its logins and score edits to production.
- **Database.** No password is in the compose files, and PostgreSQL needs one only to create a database. Without one, `db` restarts in a loop on an empty volume. To create the database:
  1. Run `docker compose down`. No other container may use the volume: two PostgreSQL servers on it corrupt the data.
  2. Run `docker compose run --rm -e POSTGRES_PASSWORD='<DB_PASS of prod.env>' db`.
  3. Wait for `PostgreSQL init process complete`, then for the `ready to accept connections` line after it. The same line before it comes from a temporary server.
  4. Stop it with Ctrl+C, then deploy as above, migrations included.
- **Admin credentials.** After the first deploy, run `docker compose exec server python manage.py createsu`. Before that, set your own `SU_USERNAME` and a strong `SU_PASSWORD` in `prod.env`. Without them, `createsu` creates a superuser named `admin` with the password `password`. Changing them later does not update an account that already exists: use `manage.py changepassword` for that.
- **`PUBLIC_URL`.** Set it in the `prod.env` of production and of stage, each to its own public address (for example `https://olympicwarriors.com`). It is the base of the claim links organisers send players. Without it the site runs, but the admin makes no link.
- **Player photos.** Photo URLs are site-relative (`/media/avatars/...`), so the nginx server block of the front's public host must serve that folder from the media volume, for example `location /media/avatars/ { alias /home/app/web/mediafiles/avatars/; expires max; }` (file names never change content). Serve only public folders: `registration_forms/`, in the same volume, holds the registration CSVs with names and emails. The front's default upload limit (adapter-node's `BODY_SIZE_LIMIT`, 512K) is enough for the photo it sends.
- **Mail.** Password reset mail is optional and set in `prod.env`, with the mail keys of [`server/.env.example`](server/.env.example). Without `EMAIL_HOST`, a reset request logs an error and sends nothing.
- **Badges.** A daily crontab entry on the host refreshes the badges when they are due. Create `~/logs` once: the crontab's user cannot write to `/var/log`.

  ```
  0 2 * * * docker compose -p olympic-warriors exec -T server python manage.py refresh_badges --if-due >> $HOME/logs/olympic-warriors-badges.log 2>&1
  ```

- **Backups.** Include the `mediafiles` volume: it holds players' photos, which cannot be re-created from the admin.
- **Client IPs.** The login throttle identifies clients by the last `X-Forwarded-For` entry, so every nginx location that proxies to the server or the front must set `X-Forwarded-For $proxy_add_x_forwarded_for`.
- **Moving an edition.** To copy an edition from local to production, use `export_edition` / `import_edition`: the steps are in [server/README.md](server/README.md#edition-transfer).

Each part's README has its production details.

## Further reading

- [server/README.md](server/README.md) and [front/README.md](front/README.md): each part in depth.
- [CLAUDE.md](CLAUDE.md): architecture notes for the whole repository, kept up to date with every change.
- [`docs/superpowers/specs/`](docs/superpowers/specs/): one design document per feature.
- The Swagger UI at `/api/schema/swagger/` on a running server.

## License

Apache License 2.0, see [`server/LICENSE`](server/LICENSE).
