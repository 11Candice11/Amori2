# Contributing to Amori

Thank you for considering contributing to Amori! This document outlines how to contribute effectively.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How Can I Contribute?](#how-can-i-contribute)
- [Development Setup](#development-setup)
- [Coding Standards](#coding-standards)
- [Submitting Changes](#submitting-changes)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)

---

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inclusive environment for everyone, regardless of:
- Gender, gender identity, or expression
- Sexual orientation
- Disability
- Personal appearance
- Body size
- Race or ethnicity
- Age
- Religion or lack thereof
- Technical skill level

### Our Standards

**Positive behavior includes**:
- Using welcoming and inclusive language
- Being respectful of differing viewpoints
- Gracefully accepting constructive criticism
- Focusing on what's best for the community
- Showing empathy towards others

**Unacceptable behavior includes**:
- Sexualized language or imagery
- Trolling, insulting, or derogatory comments
- Personal or political attacks
- Public or private harassment
- Publishing others' private information without permission
- Other conduct that could reasonably be considered inappropriate

### Enforcement

Violations can be reported to [your-email]. All complaints will be reviewed and investigated promptly and fairly. Project maintainers who don't follow the Code of Conduct may face temporary or permanent repercussions.

---

## How Can I Contribute?

### Reporting Bugs

Before submitting a bug report:
1. **Check existing issues** to avoid duplicates
2. **Gather information**:
   - Device (iPhone 14, Samsung Galaxy S22, etc.)
   - OS version (iOS 17.1, Android 13, etc.)
   - App version
   - Steps to reproduce
   - Expected vs. actual behavior
   - Screenshots or videos if applicable

**Submit via**:
- GitHub Issues with the `bug` label
- In-app Help Desk feature (if you can access the app)

**Good bug report example**:
```markdown
**Device**: iPhone 14 Pro, iOS 17.2
**App version**: 1.0.0

**Steps to reproduce**:
1. Go to Together → Memories
2. Tap "Add Memory"
3. Add a photo from library
4. Enter title and description
5. Tap "Save"

**Expected**: Memory saves and appears in list
**Actual**: App crashes immediately after tapping Save

**Additional context**: Only happens with photos over 5MB
```

### Suggesting Features

Feature requests are welcome! Before submitting:
1. **Check existing issues** for similar requests
2. **Consider the scope**: Does it fit Amori's mission of supporting couples?
3. **Think about privacy**: How does it respect user data?

**Use the GitHub issue template**:
```markdown
**Feature**: [Brief title]

**Problem it solves**: 
Describe the user need or pain point.

**Proposed solution**:
How would this work? Include UI/UX ideas if applicable.

**Alternatives considered**:
Other ways to solve this problem.

**Additional context**:
Mockups, examples from other apps, research, etc.
```

### Improving Documentation

Documentation contributions are highly valued:
- Fix typos or unclear instructions
- Add examples or screenshots
- Translate to other languages (future)
- Improve code comments

---

## Development Setup

### Prerequisites

- **Node.js**: 20+ (check with `node --version`)
- **npm**: 9+ (check with `npm --version`)
- **Git**: Any recent version

#### For iOS Development:
- **macOS**: Required for iOS builds
- **Xcode**: 14+ with command-line tools
- **CocoaPods**: `sudo gem install cocoapods`

#### For Android Development:
- **Android Studio**: Latest stable version
- **JDK**: 17 (included with Android Studio)
- **Android SDK**: API 24+ (Android 7.0+)

### Clone and Install

```bash
# Clone the repository
git clone https://github.com/YourUsername/Amori.git
cd Amori

# Install dependencies
npm install

# iOS: Install CocoaPods dependencies
cd ios && pod install && cd ..
```

### Running Locally

#### Android:
```bash
# Start Metro bundler
npm start

# In another terminal, run on Android
npm run android
# Or: npx expo run:android
```

#### iOS:
```bash
# Start Metro bundler
npm start

# In another terminal, run on iOS
npm run ios
# Or: npx expo run:ios
```

### Project Structure

```
Amori/
├── src/
│   ├── app/              # App entry point
│   ├── features/         # Feature modules (screens, components, hooks, services)
│   │   ├── auth/
│   │   ├── chat/
│   │   ├── home/
│   │   ├── hugs/
│   │   ├── mood/
│   │   └── ...
│   ├── navigation/       # Navigation configuration
│   ├── services/         # Shared services (API client, auth, notifications)
│   ├── shared/           # Shared components, theme, state
│   └── utils/            # Utility functions
├── backend/              # .NET backend (separate contribution guidelines)
├── docs/                 # Documentation
├── android/              # Android native code
├── ios/                  # iOS native code
└── scripts/              # Build and utility scripts
```

### Environment Configuration

Create a `.env` file (not committed):

```bash
# API endpoint (optional, defaults to production)
# AMORI_API_URL=http://localhost:5001

# For local backend development
# See backend/README.md for running the API locally
```

### Running Tests

```bash
# TypeScript type check
npx tsc --noEmit

# Unit tests
npm test

# Backend tests (requires Docker for database)
cd backend
dotnet test
```

---

## Coding Standards

### TypeScript / React Native

- **Naming conventions**:
  - Components: PascalCase (`UserProfile.tsx`)
  - Hooks: camelCase starting with `use` (`useUserData.ts`)
  - Utilities: camelCase (`formatDate.ts`)
  - Types: PascalCase (`UserProfile` type)

- **File organization**:
  - One component per file
  - Co-locate tests: `Component.tsx` + `Component.test.tsx`
  - Keep feature code together (screens, components, hooks, services within the same feature folder)

- **Formatting**:
  - Prettier is configured — run `npm run lint` before committing
  - 2-space indentation
  - Single quotes for strings
  - Semicolons required

- **TypeScript**:
  - Avoid `any` — use proper types or `unknown`
  - Use interfaces for object shapes, types for unions
  - Export types that are used across modules

### API Integration

- **Use the shared API client** (`src/services/api/client.ts`)
  ```typescript
  import { api } from '@/services/api/client';
  
  const response = await api.get<UserProfile>('/api/users/me');
  ```

- **Error handling**:
  ```typescript
  try {
    await api.post('/api/endpoint', data);
    showSuccessOverlay('Saved!');
  } catch (error) {
    if (error instanceof ApiError) {
      showErrorOverlay(error.message);
    } else {
      showErrorOverlay('Something went wrong');
    }
  }
  ```

- **Type request payloads** to catch drift:
  ```typescript
  const payload: SaveMemoryRequest = {
    title,
    description,
    date,
    // TypeScript will error if fields don't match the backend DTO
  };
  await api.post('/api/memories', payload);
  ```

### UI/UX Guidelines

- **Accessibility**:
  - Add `accessibilityLabel` to all interactive elements
  - Use semantic HTML where applicable
  - Support dynamic font sizes
  - Minimum touch target: 44x44 points (iOS) / 48x48 dp (Android)

- **Platform conventions**:
  - Respect platform-specific UI patterns (iOS vs Android)
  - Use platform-specific components when needed (`.ios.tsx` / `.android.tsx`)
  - Test on both platforms

- **User feedback**:
  - Show loading states for async operations
  - Provide success/error feedback for all actions
  - Use overlays (`showSuccessOverlay`) for important confirmations
  - Use banners (`showSuccess`) for lightweight feedback

### State Management

- **Zustand stores** for global state (`src/shared/state/`)
  ```typescript
  // Read state
  const user = useUserStore(state => state.user);
  
  // Update state
  const { setUser } = useUserStore();
  ```

- **Local state** with `useState` for component-specific data
- **React Query** (future consideration for server state)

### Git Commit Messages

Use conventional commits format:

```
type(scope): brief description

Longer explanation if needed.

Fixes #123
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Formatting, missing semicolons, etc.
- `refactor`: Code change that neither fixes a bug nor adds a feature
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples**:
```
feat(chat): add draft auto-save every 30 seconds
fix(hugs): prevent double-tap sending multiple hugs
docs(readme): add iOS installation instructions
refactor(api): extract common error handling into middleware
```

---

## Submitting Changes

### Pull Request Process

1. **Create a branch**:
   ```bash
   git checkout -b feature/my-new-feature
   # or
   git checkout -b fix/bug-description
   ```

2. **Make your changes**:
   - Write clear, focused commits
   - Add tests for new functionality
   - Update documentation as needed
   - Run linters and tests locally

3. **Push and create PR**:
   ```bash
   git push origin feature/my-new-feature
   ```
   - Go to GitHub and create a Pull Request
   - Use the PR template (if provided)
   - Link related issues

4. **PR review**:
   - Address reviewer feedback
   - Keep the PR scope focused (one feature/fix per PR)
   - Squash/rebase as needed to keep history clean

5. **Merge**:
   - Maintainers will merge once approved
   - Delete your branch after merge

### PR Checklist

Before submitting:
- [ ] Code follows the style guidelines
- [ ] I've performed a self-review of my code
- [ ] I've commented my code, particularly in hard-to-understand areas
- [ ] I've updated documentation as needed
- [ ] My changes generate no new warnings
- [ ] I've added tests that prove my fix is effective or that my feature works
- [ ] New and existing unit tests pass locally
- [ ] Any dependent changes have been merged and published

### What Gets Reviewed

- **Code quality**: Clear, maintainable, follows conventions
- **Testing**: Adequate coverage, edge cases considered
- **Performance**: No unnecessary re-renders, efficient algorithms
- **Security**: No exposed secrets, proper input validation
- **Accessibility**: Works with screen readers, proper labels
- **Privacy**: Respects user data, appropriate permissions
- **UX**: Intuitive, consistent with app patterns

---

## Backend Contributions

The backend is ASP.NET Core (.NET 9). See `backend/README.md` for:
- Architecture overview
- Database migrations
- API conventions
- Testing backend changes

**Key points**:
- All endpoints require authentication except `/api/auth/*` and `/api/health`
- Use vertical slice architecture (feature folders)
- EF Core for database access
- Write integration tests for new endpoints

---

## Questions?

- **General questions**: Open a GitHub Discussion
- **Bug reports**: GitHub Issues
- **Security vulnerabilities**: Email privately to [security-email]
- **Feature ideas**: GitHub Issues with `enhancement` label

---

## Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Thanked in release notes for their contributions
- Invited to beta test new features

Significant contributors may be invited as project collaborators.

---

**Thank you for helping make Amori better for couples everywhere!** 💕
