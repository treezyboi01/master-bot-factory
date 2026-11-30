# Deploy MASTER BOT FACTORY to Render

This repository now includes `render.yaml`, a Render Blueprint for the full Node/Express service. It uses the existing production build and start commands, runs the service as a Render Web Service, and checks `/api/health` for readiness. Render web services must listen on `0.0.0.0`; the existing server already does this and honors the `PORT` environment variable.

## What is configured in code

The Blueprint uses Node, the free plan, `pnpm install --frozen-lockfile && pnpm build` after activating the pinned pnpm version, and `pnpm start` to launch `dist/index.js`. `NODE_ENV=production` is set as a non-secret value. All credential-like values are declared with `sync: false`, so Render prompts for them in the Dashboard instead of storing them in Git.

The application needs a production database and the existing Manus authentication/API values. At minimum, configure `DATABASE_URL`, `MANUS_PROJECT_ID`, `MANUS_JWT_SECRET`, and `MANUS_OAUTH_API_URL`. Configure `MANUS_API_URL` and `MANUS_API_KEY` if the deployed app uses the Manus service API, and `OWNER_OPEN_ID` if the owner role mapping is needed. Never commit those values to `render.yaml`, `.env`, or generated bot projects.

## What still requires account access

Render deploys from a Git provider repository that the Render account can access. The current Manus artifact remote is not a GitHub, GitLab, or Bitbucket repository, and there is no authenticated Render connector in this session. To create the live service, connect Render to a repository containing this project, then create or sync the Blueprint from the repository root. Render will show the first deploy under the service's Deploys page and provide an `onrender.com` URL only after a real deploy succeeds.

The exact steps are:

1. Push this project to a GitHub, GitLab, or Bitbucket repository that the Render account can access.
2. In Render, connect the Git provider under Account Settings → Git Deployment Credentials.
3. Choose **New → Blueprint**, select the repository and branch containing `render.yaml`, and sync it.
4. Enter the secret values in Render's Environment section when prompted. Do not paste them into chat or commit them.
5. Deploy and wait for `/api/health` to pass. Check the Deploys and Logs pages for the real build and runtime state.

Render documents Git-provider deployments at https://render.com/docs/git-provider, Web Services at https://render.com/docs/web-services, Blueprints at https://render.com/docs/blueprint-spec, and environment variables at https://render.com/docs/configure-environment-variables.

## Important product boundary

This deploys the MASTER BOT FACTORY web application. It does not yet create isolated Render services for each generated bot. The dashboard intentionally keeps bot lifecycle status offline until a real per-bot hosting adapter provisions, monitors, and reports an isolated runtime. That prevents the product from showing simulated `running` or `deployed` states.
