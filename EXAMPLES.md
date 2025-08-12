# Bridge MCP Examples

## Real-World Usage Scenarios

### Scenario 1: React Component Development

When you create a new React component, Bridge learns your patterns:

```bash
# Create component file
$ bridge-mcp create src/components/UserProfile.jsx

# Bridge notices you always create matching files
Bridge: I've noticed you usually create UserProfile.css and UserProfile.test.jsx too. Create them now?

# Later, when editing...
$ bridge-mcp edit src/components/UserProfile.jsx "useState" "useReducer"
Bridge: Last 3 times you refactored to useReducer, you also updated the tests. Open UserProfile.test.jsx?
```

### Scenario 2: Debugging Workflow

Bridge learns from your debugging patterns:

```bash
# You encounter an error
$ npm run build
Error: Module not found: 'utils/helpers'

# Bridge remembers past solutions
Bridge: I've seen this error 4 times before. You fixed it by:
1. Adding to tsconfig paths (3 times)
2. Installing missing package (1 time)
Which approach this time?

# Bridge learns your debugging sequence
$ bridge-mcp search "import.*helpers"
Bridge: Based on your pattern, after searching imports you usually check package.json next. Check it now?
```

### Scenario 3: Git Workflow Patterns

Bridge adapts to your git style:

```bash
# Starting new feature
$ bridge-mcp branch feature/user-auth
Bridge: You typically create these files when starting auth features:
- src/auth/AuthContext.jsx
- src/auth/useAuth.js
- src/components/LoginForm.jsx
Create this structure?

# Committing changes
$ bridge-mcp commit "Add user authentication"
Bridge: Your commit pattern suggests you'll want to:
1. Run tests (npm test)
2. Update README.md
3. Push to remote
Execute this workflow?
```

### Scenario 4: Project-Specific Learning

Bridge maintains separate patterns per project:

```bash
# In project A (REST API)
$ bridge-mcp create routes/users.js
Bridge: In this project, you follow the pattern: routes/ → controllers/ → models/
Should I create controllers/userController.js and models/User.js?

# In project B (GraphQL API)  
$ bridge-mcp create resolvers/user.js
Bridge: In this GraphQL project, you typically also create:
- types/User.graphql
- dataloaders/userLoader.js
Create these?
```

### Scenario 5: Error Pattern Recognition

Bridge learns from repeated errors:

```bash
# First time seeing error
$ npm start
Error: Port 3000 already in use

# You fix it manually...

# Next time Bridge helps
$ npm start
Error: Port 3000 already in use
Bridge: I remember you fixed this by:
1. Running 'lsof -ti:3000 | xargs kill -9'
2. Then restarting
Should I do this now?

# Bridge learns your port preferences
Bridge: You seem to prefer port 3001 for this project. Update package.json?
```

### Scenario 6: Refactoring Patterns

Bridge recognizes refactoring patterns:

```bash
# You start refactoring
$ bridge-mcp edit src/api.js "fetch(" "axios("

# Bridge recognizes the pattern
Bridge: Migrating from fetch to axios? I've noticed when you do this, you also:
1. Update error handling patterns
2. Add axios interceptors in src/config/axios.js
3. Update tests to use axios-mock-adapter
Should I help with these changes?
```

### Scenario 7: Testing Workflows

Bridge learns your testing approach:

```bash
# Writing new test
$ bridge-mcp create __tests__/UserService.test.js

# Bridge knows your testing patterns
Bridge: Based on your testing style, I'll include:
- Your standard jest setup imports
- Mock for UserService
- describe/it structure you prefer
- Your common test utilities

# After test fails
$ npm test
FAIL: UserService.test.js
Bridge: When this test failed before, you fixed it by mocking the database connection. Add the mock?
```

### Scenario 8: Daily Workflow Optimization

Bridge optimizes your daily patterns:

```bash
# Morning startup
$ bridge-mcp
Bridge: Good morning! Based on your patterns, here's your typical Monday startup:
1. Pull latest changes (3 repos)
2. Check PR reviews
3. Start dev servers
4. Open yesterday's files: UserProfile.jsx, api.test.js
Execute morning routine?

# End of day
$ bridge-mcp status
Bridge: You have uncommitted changes in 3 files. Your pattern is to commit WIP before leaving. 
Create WIP commit with your usual format?
```

## Pattern Evolution Over Time

### Week 1: Learning Basics
```
Bridge: Learning your file structure preferences...
Bridge: Noticing you prefer TypeScript for new files...
Bridge: Detecting your commit message style...
```

### Week 2: Anticipating Needs
```
Bridge: You might want to update the test file too
Bridge: This looks like the error from yesterday
Bridge: Creating matching CSS file as usual
```

### Week 4: Complex Workflows
```
Bridge: Starting your feature branch workflow...
Bridge: I'll prepare your usual debugging setup
Bridge: Executing your refactoring pattern across all matches
```

### Week 8: True Partnership
```
Bridge: The architecture pattern emerging suggests a new service layer
Bridge: Your recent commits indicate moving toward microservices
Bridge: Should I restructure the project to match your evolving style?
```

## Configuration Examples

### Custom Pattern Rules
```json
{
  "patterns": {
    "component_creation": {
      "trigger": "create src/components/*.jsx",
      "actions": [
        "create matching .css file",
        "create matching .test.jsx file",
        "add to components/index.js export"
      ]
    }
  }
}
```

### Workflow Automation
```json
{
  "workflows": {
    "pr_review": {
      "steps": [
        "git pull origin main",
        "npm install",
        "npm test",
        "npm run lint",
        "open browser to PR page"
      ]
    }
  }
}
```

These examples show how Bridge MCP becomes more valuable over time, learning and adapting to become an indispensable part of your development workflow.