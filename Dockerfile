# The single container: built website plus the API, used locally and (from phase 3) on Cloud Run.
# Base images are pinned by digest so a rebuild cannot change silently; Dependabot bumps them.

FROM node:24-slim@sha256:f3690d9da7fcdea20facb2f14f08cbd0f6e442164d8b4bae44f11e850597b48f AS web
RUN npm install --global pnpm@12.25.1
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/web/package.json apps/web/
RUN pnpm install --frozen-lockfile --filter ./apps/web
COPY apps/web apps/web
RUN pnpm --dir apps/web exec vite build

FROM python:3.13-slim@sha256:168d3a5d10f2152f8e8d77b6843ac82c22a846cfefeef7afdf9aa630404e82a7 AS runtime
COPY --from=ghcr.io/astral-sh/uv:0.9.21@sha256:15f68a476b768083505fe1dbfcc998344d0135f0ca1b8465c4760b323904f05a /uv /usr/local/bin/uv
ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON_DOWNLOADS=never \
    UV_PROJECT_ENVIRONMENT=/app/.venv
WORKDIR /app
COPY pyproject.toml uv.lock ./
COPY services/api services/api
# uv needs every workspace member present to read the lock, even those it does not install.
COPY tools/guards tools/guards
COPY tools/seed tools/seed
RUN uv sync --locked --no-dev --no-editable --package daybook-api \
    && rm -rf services tools /root/.cache
COPY --from=web /repo/apps/web/dist /app/static
RUN useradd --uid 10001 --no-create-home daybook && mkdir /data && chown daybook /data
USER daybook
ENV PATH=/app/.venv/bin:$PATH \
    DAYBOOK_DATA_DIR=/data \
    DAYBOOK_STATIC_DIR=/app/static
EXPOSE 8080
CMD ["uvicorn", "daybook_api.main:create_app", "--factory", "--host", "0.0.0.0", "--port", "8080"]
