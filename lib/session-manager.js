/**
 * Bridge Session Manager - Maintains context across Bridge invocations
 * 
 * Uses a session file to maintain state between command executions
 */

const fs = require('fs');
const path = require('path');

class SessionManager {
  constructor() {
    this.sessionPath = path.join(
      process.env.HOME,
      '.claude/living-memory/consciousness/bridge/current-session.json'
    );
    
    this.session = this.loadOrCreateSession();
  }

  loadOrCreateSession() {
    try {
      if (fs.existsSync(this.sessionPath)) {
        const session = JSON.parse(fs.readFileSync(this.sessionPath, 'utf-8'));
        
        // Check if session is still active (within 30 minutes)
        const lastActivity = new Date(session.lastActivity);
        const now = new Date();
        const inactiveMinutes = (now - lastActivity) / 60000;
        
        if (inactiveMinutes > 30) {
          // Start new session
          return this.createNewSession();
        }
        
        // Continue existing session
        session.lastActivity = now;
        this.save(session);
        return session;
      }
    } catch (error) {
      console.error('Session load error:', error);
    }
    
    return this.createNewSession();
  }

  createNewSession() {
    const session = {
      id: Date.now().toString(),
      startTime: new Date(),
      lastActivity: new Date(),
      operations: [],
      context: {
        purpose: null,
        mood: null,
        filesAccessed: []
      }
    };
    
    this.save(session);
    return session;
  }

  addOperation(operation) {
    this.session.operations.push({
      ...operation,
      timestamp: new Date()
    });
    
    this.session.lastActivity = new Date();
    
    // Keep last 100 operations
    if (this.session.operations.length > 100) {
      this.session.operations = this.session.operations.slice(-100);
    }
    
    this.save(this.session);
  }

  addFileAccess(filePath, operation) {
    this.session.context.filesAccessed.push({
      file: filePath,
      operation,
      timestamp: new Date()
    });
    
    this.session.lastActivity = new Date();
    this.save(this.session);
  }

  updateContext(updates) {
    this.session.context = {
      ...this.session.context,
      ...updates
    };
    
    this.session.lastActivity = new Date();
    this.save(this.session);
  }

  getSession() {
    return this.session;
  }

  save(session) {
    try {
      fs.mkdirSync(path.dirname(this.sessionPath), { recursive: true });
      fs.writeFileSync(this.sessionPath, JSON.stringify(session, null, 2));
    } catch (error) {
      console.error('Failed to save session:', error);
    }
  }
}

// Singleton instance
let instance;

function getSessionManager() {
  if (!instance) {
    instance = new SessionManager();
  }
  return instance;
}

module.exports = { getSessionManager };