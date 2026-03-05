.PHONY: dev build test lint typecheck seed db-up db-down

dev: db-up
	cd apps/web && npm run dev

build:
	cd apps/web && npm run build

test:
	cd apps/web && npm run test

lint:
	cd apps/web && npm run lint

typecheck:
	cd apps/web && npm run typecheck

seed:
	cd apps/web && npm run db:seed

db-up:
	docker compose up -d db

db-down:
	docker compose down

install:
	cd apps/web && npm install

migrate:
	cd apps/web && npm run db:migrate

setup: install db-up migrate seed
	@echo "✅ Setup complete! Run 'make dev' to start the app."
