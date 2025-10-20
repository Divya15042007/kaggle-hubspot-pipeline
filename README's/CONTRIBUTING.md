# Contributing to Kaggle HubSpot Pipeline

Thank you for your interest in contributing!

## Getting Started

1. Fork the repository
2. Clone your fork
3. Install dependencies: `npm install`
4. Set up environment: `cp .env.example .env`

## Development Workflow

### Create a Branch
```bash
git checkout -b feature/your-feature-name
```

### Make Changes
- Write clean, readable code
- Follow existing code style
- Add comments for complex logic

### Test Your Changes
```bash
npm test
npm run lint
npm run format
```

### Commit Your Changes
```bash
git commit -m "feat: your feature description"
```

**Commit Types**: feat, fix, docs, style, refactor, test, chore

### Push and Create Pull Request
```bash
git push origin feature/your-feature-name
```

## Code Style

- Use TypeScript
- PascalCase for classes
- camelCase for functions
- Add JSDoc comments
- Handle errors gracefully

## Testing

- Write unit tests
- Aim for 80%+ coverage
- Mock external dependencies

## Pull Request Checklist

- [ ] Tests pass
- [ ] Code is linted
- [ ] Documentation updated
- [ ] No breaking changes
