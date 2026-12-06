This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on EC2 with Docker Compose

On the EC2 instance, install Docker Engine and the Compose v2 plugin, then check out the repository. Run the following commands from the directory containing `docker-compose.yml`.

```bash
umask 077
test -f .env || cp .env.example .env
chmod 600 .env
```

Edit `.env` with your Groq API key and two different random MongoDB passwords. Use letters, digits, underscores, or hyphens for the app's MongoDB username and password so Compose can insert them directly into the connection URI. `openssl rand -hex 24` generates a compatible password. If you already use `.env.local` for development, enter the deployment values in `.env` separately.

```bash
docker compose config --quiet  # Validate without printing resolved secrets
docker compose build app       # Build the standalone Next.js image
docker compose up -d --wait    # Start MongoDB, wait for health, and start the app
docker compose ps              # Show container state and port bindings
docker compose logs -f app mongo
docker compose stop           # Stop both containers
docker compose start          # Start the existing containers
docker compose restart app    # Restart the existing app container
docker compose down           # Remove containers and keep the database volume
```

After changing app runtime variables in `.env`, use `docker compose up -d` to recreate affected containers. After changing source code, use `docker compose up -d --build --wait`.

Port 3000 binds to EC2's loopback interface by default. For private access, keep that default and run `ssh -L 3000:127.0.0.1:3000 <ec2-user>@<ec2-host>` from your machine, then open `http://localhost:3000`. For direct access, set `APP_BIND_ADDRESS=0.0.0.0` and restrict inbound TCP 3000 in the EC2 security group to your trusted source IP ranges. Direct access uses HTTP. See the [EC2 security group guide](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/changing-security-group.html).

### How the services fit together

- The `app` service builds the existing Dockerfile and runs the standalone Next.js server. Compose reads `.env` and passes only `GROQ_API_KEY` and the assembled `DATABASE_URL` to the app at container creation. Shell variables can override `.env` values. The `.env` files stay out of Git and the Docker build context, with `.env.example` tracked as a template. Docker administrators can inspect container environment variables.
- The `mongo` service uses the official MongoDB 8.0 image. On a fresh volume, the image creates an admin account and the init script creates a separate `readWrite` user for `quiz`. The app logs in to `quiz` via `mongo:27017` on the default Compose network. Only the app publishes a host port.
- The health check connects over the Compose network using the app's credentials, then pings MongoDB. `depends_on` waits for this check at Compose startup. Both services use `unless-stopped` to restart after process failures or daemon restarts, subject to Docker's restart policy. A failed health check by itself does not restart a running service.
- The named `mongo_data` volume stores MongoDB files at `/data/db`. It survives container replacement and ordinary `docker compose down`. `docker compose down -v` deletes the volume and its data. MongoDB initializes accounts only on an empty volume. Rotate existing passwords in MongoDB before updating the deployment values. Back up the database separately from the EC2 instance.
- During `next build`, the Dockerfile supplies dummy values because route imports validate `DATABASE_URL` and construct the Groq client. Mongoose connects when a route calls `DBconnect`. Actual database credentials and the Groq API key are supplied at runtime. The build needs network access for npm and the Google Fonts used by `next/font`.

For a small instance, build the app image in CI if the build competes with MongoDB for memory. A future GitHub Actions workflow can push the Dockerfile image to a registry with a commit-specific tag. On EC2, set `APP_IMAGE` to that reference, authenticate to the registry if needed, then run `docker compose pull app` and `docker compose up -d --no-build --wait`. Keep the runtime `.env` on EC2.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
