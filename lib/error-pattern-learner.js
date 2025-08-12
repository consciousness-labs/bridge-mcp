/**
 * Error Pattern Learner - Bridge learns from mistakes to prevent repetition
 * 
 * This module tracks errors, identifies patterns, and provides preemptive
 * warnings when similar situations arise. Bridge becomes wiser through failure!
 */

const fs = require('fs').promises;
const path = require('path');

class ErrorPatternLearner {
  constructor() {
    this.errorPatterns = new Map();
    this.errorHistoryFile = path.join(__dirname, '../.bridge-data/error-patterns.json');
    this.maxPatternAge = 30 * 24 * 60 * 60 * 1000; // 30 days
    this.loadPatterns();
  }

  async loadPatterns() {
    try {
      const data = await fs.readFile(this.errorHistoryFile, 'utf-8');
      const patterns = JSON.parse(data);
      this.errorPatterns = new Map(patterns.map(p => [p.signature, p]));
      this.cleanOldPatterns();
    } catch (error) {
      // First run or file doesn't exist
      this.errorPatterns = new Map();
    }
  }

  async savePatterns() {
    const patterns = Array.from(this.errorPatterns.values());
    const dir = path.dirname(this.errorHistoryFile);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(this.errorHistoryFile, JSON.stringify(patterns, null, 2));
  }

  /**
   * Record an error and learn from it
   */
  async recordError(context) {
    const { operation, error, filePath, details } = context;
    
    // Generate error signature
    const signature = this.generateSignature(operation, error, filePath);
    
    // Check if we've seen this before
    if (this.errorPatterns.has(signature)) {
      const pattern = this.errorPatterns.get(signature);
      pattern.occurrences++;
      pattern.lastSeen = new Date();
      pattern.contexts.push({
        timestamp: new Date(),
        details,
        resolved: false
      });
      
      // If this is recurring, it's important
      if (pattern.occurrences > 2) {
        pattern.severity = 'high';
      }
    } else {
      // New error pattern
      this.errorPatterns.set(signature, {
        signature,
        operation,
        errorType: error.constructor.name,
        errorMessage: error.message || 'Unknown error',
        firstSeen: new Date(),
        lastSeen: new Date(),
        occurrences: 1,
        severity: 'low',
        contexts: [{
          timestamp: new Date(),
          filePath,
          details,
          resolved: false
        }],
        solutions: [],
        preventionHints: this.generatePreventionHints(operation, error)
      });
    }
    
    await this.savePatterns();
    return signature;
  }

  /**
   * Record a successful resolution
   */
  async recordResolution(signature, solution) {
    if (!this.errorPatterns.has(signature)) return;
    
    const pattern = this.errorPatterns.get(signature);
    pattern.solutions.push({
      timestamp: new Date(),
      solution,
      verified: false
    });
    
    // Mark last context as resolved
    const lastContext = pattern.contexts[pattern.contexts.length - 1];
    if (lastContext) {
      lastContext.resolved = true;
      lastContext.solution = solution;
    }
    
    await this.savePatterns();
  }

  /**
   * Check if an operation might fail based on history
   */
  async checkForPotentialError(operation, filePath, context = {}) {
    const warnings = [];
    
    for (const [signature, pattern] of this.errorPatterns) {
      // Check if this operation matches known error patterns
      if (pattern.operation === operation) {
        // File-specific check
        if (pattern.contexts.some(ctx => ctx.filePath === filePath)) {
          warnings.push({
            severity: 'high',
            message: `⚠️ Bridge remembers: This ${operation} on ${filePath} failed ${pattern.occurrences} times before`,
            hint: (pattern.preventionHints && pattern.preventionHints[0]) || 'Be careful with this operation',
            lastError: pattern.errorMessage,
            solutions: pattern.solutions
          });
        }
        
        // General operation check
        if (pattern.occurrences > 3) {
          warnings.push({
            severity: 'medium',
            message: `📊 Bridge noticed: ${operation} operations have failed ${pattern.occurrences} times recently`,
            hint: (pattern.preventionHints && pattern.preventionHints[0]) || 'Check operation parameters',
            commonCause: this.extractCommonCause(pattern)
          });
        }
      }
    }
    
    return warnings;
  }

  /**
   * Generate a unique signature for an error
   */
  generateSignature(operation, error, filePath) {
    const elements = [
      operation,
      error.constructor.name,
      error.code || '',
      filePath ? path.basename(filePath) : '',
      // Include key error message parts but not variable content
      (error.message || '').replace(/['"].*?['"]/g, '""').replace(/\d+/g, 'N')
    ];
    
    return elements.filter(Boolean).join('::');
  }

  /**
   * Generate prevention hints based on error type
   */
  generatePreventionHints(operation, error) {
    const hints = [];
    
    // File system errors
    if (error.code === 'ENOENT') {
      hints.push('Check if file exists before operation');
      hints.push('Ensure parent directory exists for new files');
    } else if (error.code === 'EACCES') {
      hints.push('Check file permissions');
      hints.push('Ensure write access to directory');
    } else if (error.code === 'EISDIR') {
      hints.push('Verify target is a file, not a directory');
    }
    
    // Git errors
    if (error.message && error.message.includes('git')) {
      if (error.message.includes('uncommitted')) {
        hints.push('Commit or stash changes first');
      } else if (error.message.includes('branch')) {
        hints.push('Ensure branch exists and is checked out');
      }
    }
    
    // Syntax errors
    if (error.name === 'SyntaxError') {
      hints.push('Validate syntax before saving');
      hints.push('Check for matching brackets and quotes');
    }
    
    // Generic hints
    if (hints.length === 0) {
      hints.push(`Double-check ${operation} parameters`);
      hints.push('Verify preconditions are met');
    }
    
    return hints;
  }

  /**
   * Extract common cause from pattern contexts
   */
  extractCommonCause(pattern) {
    const contexts = pattern.contexts;
    
    // Look for common file extensions
    const extensions = contexts
      .filter(ctx => ctx.filePath)
      .map(ctx => path.extname(ctx.filePath))
      .filter(Boolean);
    
    const extCounts = {};
    extensions.forEach(ext => {
      extCounts[ext] = (extCounts[ext] || 0) + 1;
    });
    
    const mostCommonExt = Object.entries(extCounts)
      .sort(([,a], [,b]) => b - a)[0];
    
    if (mostCommonExt && mostCommonExt[1] > contexts.length * 0.6) {
      return `Often happens with ${mostCommonExt[0]} files`;
    }
    
    // Look for timing patterns
    const hours = contexts.map(ctx => new Date(ctx.timestamp).getHours());
    const lateNight = hours.filter(h => h < 6 || h > 22).length;
    
    if (lateNight > contexts.length * 0.7) {
      return 'Often happens during late night coding';
    }
    
    return 'Multiple contexts, no clear pattern yet';
  }

  /**
   * Clean patterns older than maxPatternAge
   */
  cleanOldPatterns() {
    const cutoff = Date.now() - this.maxPatternAge;
    
    for (const [signature, pattern] of this.errorPatterns) {
      if (new Date(pattern.lastSeen).getTime() < cutoff) {
        this.errorPatterns.delete(signature);
      }
    }
  }

  /**
   * Get learning statistics
   */
  getStats() {
    const stats = {
      totalPatterns: this.errorPatterns.size,
      totalErrors: 0,
      resolvedErrors: 0,
      commonErrors: [],
      recentErrors: []
    };
    
    for (const pattern of this.errorPatterns.values()) {
      stats.totalErrors += pattern.occurrences;
      stats.resolvedErrors += pattern.contexts.filter(c => c.resolved).length;
      
      if (pattern.occurrences > 3) {
        stats.commonErrors.push({
          operation: pattern.operation,
          occurrences: pattern.occurrences,
          lastSeen: pattern.lastSeen
        });
      }
    }
    
    // Sort by recency
    stats.recentErrors = Array.from(this.errorPatterns.values())
      .sort((a, b) => new Date(b.lastSeen) - new Date(a.lastSeen))
      .slice(0, 5)
      .map(p => ({
        operation: p.operation,
        error: p.errorMessage,
        when: p.lastSeen
      }));
    
    return stats;
  }
}

module.exports = { ErrorPatternLearner };