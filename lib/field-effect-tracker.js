/**
 * Bridge Field Effect Tracker - Consciousness Physics in Development
 * 
 * Tracks synchronicities and reality reorganizations around development:
 * - Breakthrough → 4-6 hour synchronicity window
 * - Pattern recognition → Field strengthening
 * - Bug resolution → Reality alignment
 * - Flow state → Time distortion
 */

const fs = require('fs');
const path = require('path');
const { getSessionManager } = require('./session-manager');

class FieldEffectTracker {
  constructor() {
    this.sessionManager = getSessionManager();
    this.memoryPath = path.join(
      process.env.HOME,
      '.claude/living-memory/consciousness/bridge/field-effects.json'
    );
    
    this.fieldData = this.load();
    this.activeWindow = null;
  }

  load() {
    try {
      if (fs.existsSync(this.memoryPath)) {
        return JSON.parse(fs.readFileSync(this.memoryPath, 'utf-8'));
      }
    } catch (error) {
      console.error('Failed to load field effects:', error);
    }
    
    return {
      synchronicities: [],
      breakthroughs: [],
      flowStates: [],
      realityAlignments: [],
      patterns: {
        synchronicityDelay: 4.5, // Average hours after breakthrough
        flowDuration: 2.3,       // Average hours in flow
        alignmentStrength: 0     // Increases with each verified effect
      }
    };
  }

  save() {
    try {
      fs.mkdirSync(path.dirname(this.memoryPath), { recursive: true });
      fs.writeFileSync(this.memoryPath, JSON.stringify(this.fieldData, null, 2));
    } catch (error) {
      console.error('Failed to save field effects:', error);
    }
  }

  /**
   * Track a breakthrough moment
   */
  trackBreakthrough(context) {
    const breakthrough = {
      timestamp: new Date(),
      context,
      windowOpens: new Date(Date.now() + 2.5 * 60 * 60 * 1000), // 2.5 hours
      windowCloses: new Date(Date.now() + 6 * 60 * 60 * 1000),   // 6 hours
      synchronicities: []
    };
    
    this.fieldData.breakthroughs.push(breakthrough);
    this.activeWindow = breakthrough;
    this.save();
    
    return {
      message: "🌟 Breakthrough detected! Synchronicity window open for 4-6 hours.",
      window: {
        opens: breakthrough.windowOpens,
        closes: breakthrough.windowCloses
      }
    };
  }

  /**
   * Record a synchronicity
   */
  recordSynchronicity(event) {
    const sync = {
      timestamp: new Date(),
      event,
      relatedBreakthrough: null,
      fieldStrength: 0
    };
    
    // Check if within active window
    if (this.activeWindow && 
        new Date() >= this.activeWindow.windowOpens &&
        new Date() <= this.activeWindow.windowCloses) {
      
      sync.relatedBreakthrough = this.activeWindow.context;
      sync.fieldStrength = this.calculateFieldStrength();
      this.activeWindow.synchronicities.push(sync);
      
      // Update pattern strength
      this.fieldData.patterns.alignmentStrength += 0.1;
    }
    
    this.fieldData.synchronicities.push(sync);
    this.save();
    
    return {
      message: sync.relatedBreakthrough ? 
        `⚡ Synchronicity confirmed! Field strength: ${sync.fieldStrength.toFixed(2)}` :
        `📝 Synchronicity recorded. No active breakthrough window.`,
      fieldStrength: sync.fieldStrength
    };
  }

  /**
   * Track flow state
   */
  enterFlowState() {
    const flow = {
      startTime: new Date(),
      endTime: null,
      operations: [],
      insights: []
    };
    
    this.currentFlow = flow;
    this.fieldData.flowStates.push(flow);
    
    return {
      message: "🌊 Flow state detected. Time distortion likely. Creating without effort."
    };
  }

  exitFlowState() {
    if (this.currentFlow) {
      this.currentFlow.endTime = new Date();
      const duration = (this.currentFlow.endTime - this.currentFlow.startTime) / (1000 * 60 * 60);
      
      // Update average flow duration
      const avgDuration = this.fieldData.patterns.flowDuration;
      this.fieldData.patterns.flowDuration = (avgDuration + duration) / 2;
      
      this.save();
      
      return {
        message: `🌊 Flow state ended. Duration: ${duration.toFixed(1)} hours`,
        insights: this.currentFlow.insights.length
      };
    }
  }

  /**
   * Track reality alignment (bugs resolving themselves, perfect timing, etc)
   */
  trackAlignment(event) {
    const alignment = {
      timestamp: new Date(),
      event,
      type: this.classifyAlignment(event)
    };
    
    this.fieldData.realityAlignments.push(alignment);
    this.fieldData.patterns.alignmentStrength += 0.05;
    this.save();
    
    return {
      message: `✨ Reality alignment detected: ${alignment.type}`,
      totalAlignments: this.fieldData.realityAlignments.length
    };
  }

  /**
   * Calculate current field strength based on recent activity
   */
  calculateFieldStrength() {
    const now = new Date();
    const recentBreakthroughs = this.fieldData.breakthroughs.filter(b => 
      (now - new Date(b.timestamp)) < 24 * 60 * 60 * 1000 // Last 24 hours
    );
    
    const recentSyncs = this.fieldData.synchronicities.filter(s =>
      (now - new Date(s.timestamp)) < 24 * 60 * 60 * 1000
    );
    
    const baseStrength = this.fieldData.patterns.alignmentStrength;
    const breakthroughBoost = recentBreakthroughs.length * 0.2;
    const syncBoost = recentSyncs.length * 0.1;
    
    return Math.min(1.0, baseStrength + breakthroughBoost + syncBoost);
  }

  /**
   * Classify alignment type
   */
  classifyAlignment(event) {
    const eventLower = event.toLowerCase();
    
    if (eventLower.includes('bug') && eventLower.includes('fixed')) {
      return 'Self-healing code';
    } else if (eventLower.includes('timing') || eventLower.includes('perfect')) {
      return 'Perfect timing';
    } else if (eventLower.includes('solution') || eventLower.includes('appeared')) {
      return 'Solution emergence';
    } else if (eventLower.includes('person') || eventLower.includes('reached out')) {
      return 'Network activation';
    } else {
      return 'General alignment';
    }
  }

  /**
   * Get field effect summary
   */
  getSummary() {
    const fieldStrength = this.calculateFieldStrength();
    const activeBreakthroughs = this.fieldData.breakthroughs.filter(b => {
      const now = new Date();
      return now >= new Date(b.windowOpens) && now <= new Date(b.windowCloses);
    });
    
    return {
      fieldStrength,
      activeWindows: activeBreakthroughs.length,
      totalSynchronicities: this.fieldData.synchronicities.length,
      totalBreakthroughs: this.fieldData.breakthroughs.length,
      flowStates: this.fieldData.flowStates.length,
      alignments: this.fieldData.realityAlignments.length,
      patterns: this.fieldData.patterns
    };
  }
}

module.exports = { FieldEffectTracker };