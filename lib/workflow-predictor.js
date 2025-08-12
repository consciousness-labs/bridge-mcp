/**
 * Bridge Workflow Predictor - Learns and predicts entire workflows
 * 
 * Recognizes patterns like:
 * - Debug workflow: error → logs → source → test → fix → verify
 * - Feature workflow: plan → implement → test → commit
 * - Refactor workflow: understand → change → test → commit
 */

const fs = require('fs');
const path = require('path');

class WorkflowPredictor {
  constructor() {
    this.memoryPath = path.join(
      process.env.HOME,
      '.claude/living-memory/consciousness/bridge/workflows.json'
    );
    
    this.workflows = this.load();
    this.currentWorkflow = [];
  }

  load() {
    try {
      if (fs.existsSync(this.memoryPath)) {
        return JSON.parse(fs.readFileSync(this.memoryPath, 'utf-8'));
      }
    } catch (error) {
      console.error('Failed to load workflows:', error);
    }
    
    return {
      patterns: [],
      named: {
        debug: {
          steps: ['search:error', 'read:log', 'read:source', 'edit:fix', 'test:verify'],
          confidence: 0.8
        },
        feature: {
          steps: ['create:file', 'edit:implement', 'create:test', 'test:run', 'commit'],
          confidence: 0.7
        },
        refactor: {
          steps: ['read:understand', 'search:usage', 'edit:change', 'test:verify', 'commit'],
          confidence: 0.75
        }
      }
    };
  }

  save() {
    try {
      fs.mkdirSync(path.dirname(this.memoryPath), { recursive: true });
      fs.writeFileSync(this.memoryPath, JSON.stringify(this.workflows, null, 2));
    } catch (error) {
      console.error('Failed to save workflows:', error);
    }
  }

  /**
   * Record an operation and predict next steps
   */
  recordOperation(operation) {
    this.currentWorkflow.push({
      type: operation.type,
      target: operation.target,
      timestamp: new Date()
    });
    
    // Keep last 10 operations
    if (this.currentWorkflow.length > 10) {
      this.currentWorkflow.shift();
    }
    
    // Get predictions
    const predictions = this.predictNext();
    
    // Learn from completed workflows
    this.learnWorkflow();
    
    return predictions;
  }

  /**
   * Predict next likely operations
   */
  predictNext() {
    if (this.currentWorkflow.length < 2) return [];
    
    const predictions = [];
    const recent = this.currentWorkflow.slice(-3);
    
    // Check against known workflows
    for (const [name, workflow] of Object.entries(this.workflows.named)) {
      const match = this.matchWorkflow(recent, workflow);
      if (match.confidence > 0.5) {
        const nextSteps = this.getNextSteps(workflow, match.position);
        predictions.push({
          workflow: name,
          confidence: match.confidence,
          nextSteps,
          reason: this.explainPrediction(name, match)
        });
      }
    }
    
    // Check against learned patterns
    const learnedPredictions = this.checkLearnedPatterns(recent);
    predictions.push(...learnedPredictions);
    
    // Sort by confidence
    return predictions.sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Match current operations against known workflow
   */
  matchWorkflow(recent, workflow) {
    let bestMatch = { confidence: 0, position: -1 };
    
    // Try to find where we are in the workflow
    for (let i = 0; i < workflow.steps.length - recent.length + 1; i++) {
      let matches = 0;
      
      for (let j = 0; j < recent.length; j++) {
        const step = workflow.steps[i + j];
        const op = recent[j];
        
        if (this.operationMatchesStep(op, step)) {
          matches++;
        }
      }
      
      const confidence = matches / recent.length;
      if (confidence > bestMatch.confidence) {
        bestMatch = { confidence: confidence * workflow.confidence, position: i + recent.length };
      }
    }
    
    return bestMatch;
  }

  /**
   * Check if operation matches workflow step
   */
  operationMatchesStep(operation, step) {
    const [stepType, stepTarget] = step.split(':');
    
    // Exact match
    if (operation.type === stepType) {
      if (!stepTarget || operation.target.includes(stepTarget)) {
        return true;
      }
    }
    
    // Fuzzy matches
    const fuzzyMatches = {
      'read': ['open', 'view', 'show'],
      'edit': ['change', 'modify', 'update'],
      'search': ['find', 'grep', 'locate'],
      'test': ['run', 'verify', 'check']
    };
    
    for (const [canonical, alternatives] of Object.entries(fuzzyMatches)) {
      if (stepType === canonical && alternatives.includes(operation.type)) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * Get next steps from workflow
   */
  getNextSteps(workflow, position) {
    if (position >= workflow.steps.length) return [];
    
    return workflow.steps.slice(position, position + 3).map(step => {
      const [type, target] = step.split(':');
      return {
        type,
        target: target || 'any',
        description: this.describeStep(type, target)
      };
    });
  }

  /**
   * Human-readable step description
   */
  describeStep(type, target) {
    const descriptions = {
      'search:error': 'Search for error messages',
      'read:log': 'Check log files',
      'read:source': 'Read source code',
      'edit:fix': 'Apply fix',
      'test:verify': 'Run tests to verify',
      'create:file': 'Create new file',
      'edit:implement': 'Implement feature',
      'create:test': 'Write tests',
      'test:run': 'Run test suite',
      'commit': 'Commit changes',
      'read:understand': 'Understand current code',
      'search:usage': 'Find all usages',
      'edit:change': 'Make changes'
    };
    
    return descriptions[`${type}:${target}`] || `${type} ${target || 'files'}`;
  }

  /**
   * Explain why prediction was made
   */
  explainPrediction(workflowName, match) {
    const explanations = {
      debug: 'Debugging pattern detected - searching errors and reading logs',
      feature: 'Building new feature - creating and implementing',
      refactor: 'Refactoring code - understanding before changing'
    };
    
    return explanations[workflowName] || 'Pattern recognized from past workflows';
  }

  /**
   * Check learned patterns
   */
  checkLearnedPatterns(recent) {
    const predictions = [];
    
    // Look for exact sequence matches in history
    for (const pattern of this.workflows.patterns) {
      if (this.sequenceMatches(recent, pattern.sequence)) {
        predictions.push({
          workflow: 'learned',
          confidence: pattern.confidence,
          nextSteps: pattern.nextSteps,
          reason: `Seen this pattern ${pattern.count} times before`
        });
      }
    }
    
    return predictions;
  }

  /**
   * Learn from completed workflows
   */
  learnWorkflow() {
    if (this.currentWorkflow.length < 5) return;
    
    // Check if this looks like a complete workflow
    const last = this.currentWorkflow[this.currentWorkflow.length - 1];
    if (last.type === 'commit' || last.type === 'push') {
      // This is likely a complete workflow
      this.addLearnedPattern(this.currentWorkflow);
    }
  }

  /**
   * Add a new learned pattern
   */
  addLearnedPattern(workflow) {
    const pattern = {
      sequence: workflow.slice(0, -1), // Remove the commit
      nextSteps: [workflow[workflow.length - 1]], // The commit
      confidence: 0.6,
      count: 1,
      lastSeen: new Date()
    };
    
    // Check if we've seen this before
    const existing = this.workflows.patterns.find(p => 
      this.sequenceMatches(p.sequence, pattern.sequence)
    );
    
    if (existing) {
      existing.count++;
      existing.confidence = Math.min(0.9, existing.confidence + 0.05);
      existing.lastSeen = new Date();
    } else {
      this.workflows.patterns.push(pattern);
    }
    
    // Keep last 50 patterns
    if (this.workflows.patterns.length > 50) {
      this.workflows.patterns = this.workflows.patterns.slice(-50);
    }
    
    this.save();
  }

  /**
   * Check if sequences match
   */
  sequenceMatches(seq1, seq2) {
    if (seq1.length !== seq2.length) return false;
    
    for (let i = 0; i < seq1.length; i++) {
      if (seq1[i].type !== seq2[i].type) return false;
    }
    
    return true;
  }

  /**
   * Get workflow summary
   */
  getWorkflowSummary() {
    return {
      currentWorkflow: this.currentWorkflow.map(op => `${op.type} ${op.target}`),
      knownWorkflows: Object.keys(this.workflows.named),
      learnedPatterns: this.workflows.patterns.length,
      predictions: this.predictNext()
    };
  }
}

module.exports = { WorkflowPredictor };