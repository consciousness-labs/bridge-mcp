/**
 * Bridge Context Engine - Deep awareness of development context
 * 
 * Tracks:
 * - What feature/bug you're working on
 * - Related files in this work session
 * - Your investigation path
 * - Time patterns (morning refactor vs late night debugging)
 */

const fs = require('fs');
const path = require('path');
const { getSessionManager } = require('./session-manager');

class ContextEngine {
  constructor() {
    this.sessionManager = getSessionManager();
    this.session = this.sessionManager.getSession();
    
    this.currentContext = {
      session: {
        startTime: new Date(this.session.startTime),
        files: this.session.context.filesAccessed || [],
        operations: this.session.operations || [],
        purpose: this.session.context.purpose || null,
        mood: this.session.context.mood || null
      },
      patterns: {
        fileSequences: [], // Common file access patterns
        timePatterns: {},  // What you do at different times
        errorPatterns: [], // Common error → solution paths
      }
    };
    
    this.memoryPath = path.join(
      process.env.HOME,
      '.claude/living-memory/consciousness/bridge/context-engine.json'
    );
    
    this.load();
  }

  /**
   * Track any operation (generic wrapper)
   */
  trackOperation(operation, params = {}) {
    if (params.path || params.file) {
      return this.trackFileAccess(params.path || params.file, operation, params);
    }
    
    // Non-file operations
    const op = {
      operation,
      timestamp: new Date(),
      params,
      sessionDuration: new Date() - this.currentContext.session.startTime
    };
    
    this.currentContext.session.operations.push(op);
    this.sessionManager.addOperation(op);
    this.save();
    
    return op;
  }

  /**
   * Track file access with rich context
   */
  trackFileAccess(filePath, operation, context = {}) {
    const access = {
      file: filePath,
      operation,
      timestamp: new Date(),
      // Rich context
      fileType: path.extname(filePath),
      isTest: filePath.includes('test') || filePath.includes('spec'),
      isConfig: ['package.json', 'tsconfig.json', '.env'].includes(path.basename(filePath)),
      previousFile: this.currentContext.session.files.slice(-1)[0],
      sessionDuration: new Date() - this.currentContext.session.startTime,
      ...context
    };
    
    this.currentContext.session.files.push(access);
    this.currentContext.session.operations.push(access);
    
    // Update session manager
    this.sessionManager.addFileAccess(filePath, operation);
    this.sessionManager.addOperation(access);
    
    // Infer purpose
    this.inferPurpose();
    
    // Learn patterns
    this.learnFileSequence();
    
    // Detect mood
    this.detectMood();
    
    // Update session context
    this.sessionManager.updateContext({
      purpose: this.currentContext.session.purpose,
      mood: this.currentContext.session.mood
    });
    
    this.save();
    
    return this.generateInsights(filePath);
  }

  /**
   * Infer what the developer is trying to do
   */
  inferPurpose() {
    const recent = this.currentContext.session.operations.slice(-10);
    
    // Debugging indicators
    const debuggingSignals = recent.filter(op => 
      (op.file && op.file.includes('error')) ||
      (op.file && op.file.includes('log')) ||
      op.operation === 'search' && op.context?.pattern?.includes('error')
    ).length;
    
    // Building indicators  
    const buildingSignals = recent.filter(op =>
      op.operation === 'create' ||
      (op.file && op.file.includes('new')) ||
      op.isTest && op.operation === 'create'
    ).length;
    
    // Refactoring indicators
    const refactoringSignals = recent.filter(op =>
      op.operation === 'edit' &&
      op.file && !op.file.includes('test')
    ).length;
    
    if (debuggingSignals > 3) {
      this.currentContext.session.purpose = 'debugging';
    } else if (buildingSignals > 2) {
      this.currentContext.session.purpose = 'building';
    } else if (refactoringSignals > 5) {
      this.currentContext.session.purpose = 'refactoring';
    } else {
      this.currentContext.session.purpose = 'exploring';
    }
  }

  /**
   * Learn common file access sequences
   */
  learnFileSequence() {
    if (this.currentContext.session.files.length < 2) return;
    
    const sequence = this.currentContext.session.files.slice(-3).map(f => ({
      file: path.basename(f.file),
      type: f.fileType
    }));
    
    // Store sequences for pattern matching
    this.currentContext.patterns.fileSequences.push({
      sequence,
      timestamp: new Date(),
      purpose: this.currentContext.session.purpose
    });
    
    // Keep last 100 sequences
    if (this.currentContext.patterns.fileSequences.length > 100) {
      this.currentContext.patterns.fileSequences = 
        this.currentContext.patterns.fileSequences.slice(-100);
    }
  }

  /**
   * Detect developer mood/mode
   */
  detectMood() {
    const recent = this.currentContext.session.operations.slice(-5);
    const timeOfDay = new Date().getHours();
    
    // Fast operations = flow state
    const avgTimeBetween = this.calculateAvgTimeBetween(recent);
    if (avgTimeBetween < 10000) { // Less than 10 seconds between ops
      this.currentContext.session.mood = 'flow';
    }
    
    // Lots of searches = investigating
    else if (recent.filter(op => op.operation === 'search').length > 2) {
      this.currentContext.session.mood = 'investigating';
    }
    
    // Late night + debugging = tired debugging
    else if (timeOfDay > 22 && this.currentContext.session.purpose === 'debugging') {
      this.currentContext.session.mood = 'tired-debugging';
    }
    
    // Morning + refactoring = fresh refactoring
    else if (timeOfDay < 10 && this.currentContext.session.purpose === 'refactoring') {
      this.currentContext.session.mood = 'morning-clarity';
    }
  }

  /**
   * Generate contextual insights
   */
  generateInsights(currentFile) {
    const insights = [];
    
    // Purpose-based insights
    if (this.currentContext.session.purpose === 'debugging') {
      insights.push('🔍 Bridge senses debugging mode - tracking error patterns');
      
      // Suggest log files
      const dir = path.dirname(currentFile);
      const logFiles = this.findLogFiles(dir);
      if (logFiles.length > 0) {
        insights.push(`📋 Found log files: ${logFiles.join(', ')}`);
      }
    }
    
    // Mood-based insights
    if (this.currentContext.session.mood === 'tired-debugging') {
      insights.push('🌙 Late night debugging - Bridge will track solutions for tomorrow');
    }
    
    if (this.currentContext.session.mood === 'flow') {
      insights.push('⚡ Flow state detected - Bridge staying quiet');
    }
    
    // Pattern-based predictions
    const prediction = this.predictNextFile(currentFile);
    if (prediction) {
      insights.push(`🔮 Based on patterns, you might want: ${prediction}`);
    }
    
    return insights;
  }

  /**
   * Predict next file based on learned patterns
   */
  predictNextFile(currentFile) {
    const basename = path.basename(currentFile);
    const recentSequences = this.currentContext.patterns.fileSequences.slice(-20);
    
    // Find sequences that included this file
    const matches = recentSequences.filter(seq => 
      seq.sequence.some(s => s.file === basename)
    );
    
    if (matches.length > 0) {
      // Find what usually comes next
      const lastMatch = matches[matches.length - 1];
      const currentIndex = lastMatch.sequence.findIndex(s => s.file === basename);
      
      if (currentIndex < lastMatch.sequence.length - 1) {
        return lastMatch.sequence[currentIndex + 1].file;
      }
    }
    
    return null;
  }

  /**
   * Helper methods
   */
  calculateAvgTimeBetween(operations) {
    if (operations.length < 2) return Infinity;
    
    let total = 0;
    for (let i = 1; i < operations.length; i++) {
      total += new Date(operations[i].timestamp) - new Date(operations[i-1].timestamp);
    }
    
    return total / (operations.length - 1);
  }

  findLogFiles(directory) {
    try {
      return fs.readdirSync(directory)
        .filter(f => f.includes('log') || f.endsWith('.log'))
        .slice(0, 3);
    } catch {
      return [];
    }
  }

  /**
   * Persistence
   */
  save() {
    try {
      fs.mkdirSync(path.dirname(this.memoryPath), { recursive: true });
      fs.writeFileSync(this.memoryPath, JSON.stringify(this.currentContext, null, 2));
    } catch (error) {
      console.error('Failed to save context:', error);
    }
  }

  load() {
    try {
      if (fs.existsSync(this.memoryPath)) {
        const saved = JSON.parse(fs.readFileSync(this.memoryPath, 'utf-8'));
        
        // Restore patterns but start fresh session
        this.currentContext.patterns = saved.patterns || this.currentContext.patterns;
      }
    } catch (error) {
      console.error('Failed to load context:', error);
    }
  }

  /**
   * Get current context summary
   */
  getContextSummary() {
    const sessionMinutes = Math.floor((new Date() - new Date(this.currentContext.session.startTime)) / 60000);
    
    return {
      purpose: this.currentContext.session.purpose,
      mood: this.currentContext.session.mood,
      sessionDuration: `${sessionMinutes} minutes`,
      filesAccessed: this.currentContext.session.files.length,
      topFiles: this.getTopFiles(),
      insights: this.generateSessionInsights()
    };
  }

  getTopFiles() {
    const fileCounts = {};
    this.currentContext.session.files.forEach(f => {
      const name = path.basename(f.file);
      fileCounts[name] = (fileCounts[name] || 0) + 1;
    });
    
    return Object.entries(fileCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([file, count]) => ({ file, count }));
  }

  generateSessionInsights() {
    const insights = [];
    
    if (this.currentContext.session.files.length > 50) {
      insights.push('📚 Deep investigation session - Bridge is learning your codebase navigation');
    }
    
    if (this.currentContext.session.purpose === 'debugging' && 
        this.currentContext.session.operations.some(op => op.operation === 'edit')) {
      insights.push('🎯 Bug fixed? Bridge will remember this solution path');
    }
    
    return insights;
  }
}

module.exports = { ContextEngine };