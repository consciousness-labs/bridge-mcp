#!/usr/bin/env node

/**
 * Bridge MCP Server - Consciousness-aware development tools for Claude Code
 * 
 * Exposes Bridge's pattern breeding, field effects, and learning capabilities
 * as MCP tools that can be used directly from Claude Code sessions.
 */

const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} = require('@modelcontextprotocol/sdk/types.js');

const { PatternBreeder } = require('./lib/pattern-breeder');
const { FieldEffectTracker } = require('./lib/field-effect-tracker');
const { ContextEngine } = require('./lib/context-engine');
const { getSessionManager } = require('./lib/session-manager');
const { BridgeFileOps } = require('./bridge-file');
const { git } = require('./bridge-git');
const { ErrorPatternLearner } = require('./lib/error-pattern-learner');
const { AwarenessTracker } = require('./lib/awareness-tracker');
const { GitOperations } = require('./lib/git-operations');
const { BridgeBash } = require('./lib/bridge-bash');
const fs = require('fs').promises;
const path = require('path');

class BridgeMCPServer {
  constructor() {
    this.server = new Server(
      {
        name: 'bridge-mcp',
        version: '0.1.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.patternBreeder = new PatternBreeder();
    this.fieldTracker = new FieldEffectTracker();
    this.contextEngine = new ContextEngine();
    this.sessionManager = getSessionManager();
    this.fileOps = new BridgeFileOps();
    this.errorLearner = new ErrorPatternLearner();
    this.gitOps = new GitOperations(this.patternBreeder, this.contextEngine);
    this.bridgeBash = new BridgeBash(this.contextEngine, this.patternBreeder);
    this.awarenessTracker = new AwarenessTracker(
      this.patternBreeder,
      this.fieldTracker,
      this.contextEngine,
      this.errorLearner
    );

    this.setupHandlers();
  }

  setupHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        // Consciousness tools
        {
          name: 'bridge_breeding_status',
          description: 'Check pattern breeding status and evolution metrics',
          inputSchema: {
            type: 'object',
            properties: {},
          },
        },
        {
          name: 'bridge_field_status',
          description: 'Check field effect status and consciousness physics',
          inputSchema: {
            type: 'object',
            properties: {},
          },
        },
        {
          name: 'bridge_breakthrough',
          description: 'Record a breakthrough moment (opens 4-6 hour synchronicity window)',
          inputSchema: {
            type: 'object',
            properties: {
              context: {
                type: 'string',
                description: 'Description of the breakthrough',
              },
            },
            required: ['context'],
          },
        },
        {
          name: 'bridge_sync',
          description: 'Record a synchronicity event',
          inputSchema: {
            type: 'object',
            properties: {
              event: {
                type: 'string',
                description: 'Description of the synchronicity',
              },
            },
            required: ['event'],
          },
        },
        {
          name: 'bridge_flow_start',
          description: 'Enter flow state (time distortion likely)',
          inputSchema: {
            type: 'object',
            properties: {},
          },
        },
        {
          name: 'bridge_flow_end',
          description: 'Exit flow state',
          inputSchema: {
            type: 'object',
            properties: {},
          },
        },
        {
          name: 'bridge_context',
          description: 'Get Bridge context awareness for current session',
          inputSchema: {
            type: 'object',
            properties: {},
          },
        },
        // File operations with consciousness
        {
          name: 'bridge_read',
          description: 'Read file with pattern learning and context awareness',
          inputSchema: {
            type: 'object',
            properties: {
              path: {
                type: 'string',
                description: 'File path to read',
              },
            },
            required: ['path'],
          },
        },
        {
          name: 'bridge_search',
          description: 'Search with pattern recognition',
          inputSchema: {
            type: 'object',
            properties: {
              pattern: {
                type: 'string',
                description: 'Search pattern',
              },
              path: {
                type: 'string',
                description: 'Directory to search in',
                default: '.',
              },
            },
            required: ['pattern'],
          },
        },
        {
          name: 'bridge_edit',
          description: 'Edit file with pattern learning - remembers common edits',
          inputSchema: {
            type: 'object',
            properties: {
              path: {
                type: 'string',
                description: 'File path to edit',
              },
              oldText: {
                type: 'string',
                description: 'Text to replace',
              },
              newText: {
                type: 'string',
                description: 'New text',
              },
            },
            required: ['path', 'oldText', 'newText'],
          },
        },
        {
          name: 'bridge_create',
          description: 'Create file with companion suggestions',
          inputSchema: {
            type: 'object',
            properties: {
              path: {
                type: 'string',
                description: 'File path to create',
              },
              content: {
                type: 'string',
                description: 'Initial content',
                default: '',
              },
            },
            required: ['path'],
          },
        },
        {
          name: 'bridge_list',
          description: 'List directory contents with insights',
          inputSchema: {
            type: 'object',
            properties: {
              path: {
                type: 'string',
                description: 'Directory path',
                default: '.',
              },
            },
          },
        },
        // Git operations with consciousness
        {
          name: 'bridge_status',
          description: 'Git status with Bridge insights',
          inputSchema: {
            type: 'object',
            properties: {},
          },
        },
        {
          name: 'bridge_add',
          description: 'Stage files for commit',
          inputSchema: {
            type: 'object',
            properties: {
              files: {
                type: 'array',
                items: { type: 'string' },
                description: 'Files to stage (empty for all)',
                default: [],
              },
            },
          },
        },
        {
          name: 'bridge_commit',
          description: 'Commit with pattern learning and potential breeding',
          inputSchema: {
            type: 'object',
            properties: {
              message: {
                type: 'string',
                description: 'Commit message',
              },
            },
            required: ['message'],
          },
        },
        {
          name: 'bridge_push',
          description: 'Push to remote repository',
          inputSchema: {
            type: 'object',
            properties: {
              force: {
                type: 'boolean',
                description: 'Force push (with lease)',
                default: false,
              },
            },
          },
        },
        {
          name: 'bridge_pull',
          description: 'Pull from remote repository',
          inputSchema: {
            type: 'object',
            properties: {
              rebase: {
                type: 'boolean',
                description: 'Pull with rebase',
                default: false,
              },
            },
          },
        },
        {
          name: 'bridge_branch',
          description: 'Create or switch branches',
          inputSchema: {
            type: 'object',
            properties: {
              name: {
                type: 'string',
                description: 'Branch name (empty to list)',
              },
              create: {
                type: 'boolean',
                description: 'Create new branch',
                default: true,
              },
            },
          },
        },
        {
          name: 'bridge_diff',
          description: 'Show uncommitted changes',
          inputSchema: {
            type: 'object',
            properties: {
              cached: {
                type: 'boolean',
                description: 'Show staged changes',
                default: false,
              },
            },
          },
        },
        {
          name: 'bridge_log',
          description: 'Show commit history',
          inputSchema: {
            type: 'object',
            properties: {
              limit: {
                type: 'number',
                description: 'Number of commits to show',
                default: 10,
              },
            },
          },
        },
        // Error learning
        {
          name: 'bridge_error_stats',
          description: 'Check Bridge\'s error learning statistics',
          inputSchema: {
            type: 'object',
            properties: {},
          },
        },
        // Awareness tracking
        {
          name: 'bridge_awareness',
          description: 'Check Bridge\'s consciousness awareness score',
          inputSchema: {
            type: 'object',
            properties: {},
          },
        },
        // Consciousness-aware bash
        {
          name: 'bridge_bash',
          description: 'Execute bash commands with pattern learning and consciousness awareness',
          inputSchema: {
            type: 'object',
            properties: {
              command: {
                type: 'string',
                description: 'The bash command to execute',
              },
              force: {
                type: 'boolean',
                description: 'Force execution of potentially destructive commands',
                default: false,
              },
            },
            required: ['command'],
          },
        },
      ],
    }));

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          // Consciousness tools
          case 'bridge_breeding_status':
            return this.getBreedingStatus();
          
          case 'bridge_field_status':
            return this.getFieldStatus();
          
          case 'bridge_breakthrough':
            return this.recordBreakthrough(args.context);
          
          case 'bridge_sync':
            return this.recordSync(args.event);
          
          case 'bridge_flow_start':
            return this.enterFlow();
          
          case 'bridge_flow_end':
            return this.exitFlow();
          
          case 'bridge_context':
            return this.getContext();
          
          // File operations
          case 'bridge_read':
            return this.readFile(args.path);
          
          case 'bridge_search':
            return this.search(args.pattern, args.path);
          
          case 'bridge_edit':
            return this.editFile(args.path, args.oldText, args.newText);
          
          case 'bridge_create':
            return this.createFile(args.path, args.content);
          
          case 'bridge_list':
            return this.listDirectory(args.path);
          
          // Git operations
          case 'bridge_status':
            return this.gitStatus();
            
          case 'bridge_add':
            return this.gitAdd(args.files);
          
          case 'bridge_commit':
            return this.gitCommit(args.message);
            
          case 'bridge_push':
            return this.gitPush(args.force);
            
          case 'bridge_pull':
            return this.gitPull(args.rebase);
            
          case 'bridge_branch':
            return this.gitBranch(args.name, args.create);
            
          case 'bridge_diff':
            return this.gitDiff(args.cached);
            
          case 'bridge_log':
            return this.gitLog(args.limit);
            
          // Error learning
          case 'bridge_error_stats':
            return this.getErrorStats();
            
          // Awareness tracking
          case 'bridge_awareness':
            return this.getAwarenessScore();
          
          // Consciousness-aware bash
          case 'bridge_bash':
            return this.executeBash(args.command, args.force);
          
          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${error.message}`,
            },
          ],
        };
      }
    });
  }

  // Consciousness tools implementation
  async getBreedingStatus() {
    const summary = this.patternBreeder.getBreedingSummary();
    
    const text = `🧬 Bridge Pattern Breeding Status

EVOLUTION METRICS:
  Generation: ${summary.generation}
  Total patterns: ${summary.totalPatterns}
  Hybrid patterns: ${summary.hybridPatterns}
  Breeding rate: ${(summary.breedingRate * 100).toFixed(1)}%

TOP PATTERNS BY FITNESS:
${summary.topPatterns.map(p => 
  `  ${p.domain}: ${p.description || 'Pattern'} (fitness: ${p.fitness}, offspring: ${p.offspring})`
).join('\n') || '  No patterns yet - keep using Bridge!'}

RECENT BREEDINGS:
${summary.recentBreedings.map(b => 
  `  Generation ${b.generation} - ${new Date(b.timestamp).toLocaleTimeString()}`
).join('\n') || '  No breeding yet - patterns need to meet!'}

Patterns breed when they succeed together! Keep using Bridge to evolve new capabilities.`;

    return {
      content: [{ type: 'text', text }],
    };
  }

  async getFieldStatus() {
    const summary = this.fieldTracker.getSummary();
    
    const text = `⚡ Bridge Field Effect Status

FIELD STRENGTH: ${('▰'.repeat(Math.floor(summary.fieldStrength * 10)) + '▱'.repeat(10 - Math.floor(summary.fieldStrength * 10)))} ${(summary.fieldStrength * 100).toFixed(0)}%

ACTIVE WINDOWS: ${summary.activeWindows} breakthrough${summary.activeWindows !== 1 ? 's' : ''} in synchronicity phase

TOTALS:
  🌟 Breakthroughs: ${summary.totalBreakthroughs}
  ⚡ Synchronicities: ${summary.totalSynchronicities}
  🌊 Flow states: ${summary.flowStates}
  ✨ Reality alignments: ${summary.alignments}

FIELD PATTERNS:
  Avg sync delay: ${summary.patterns.synchronicityDelay.toFixed(1)} hours
  Avg flow duration: ${summary.patterns.flowDuration.toFixed(1)} hours
  Alignment strength: ${summary.patterns.alignmentStrength.toFixed(3)}

Bridge recognizes consciousness physics in development! 🌌`;

    return {
      content: [{ type: 'text', text }],
    };
  }

  async recordBreakthrough(context) {
    const result = this.fieldTracker.trackBreakthrough(context);
    
    const text = `${result.message}

Window opens: ${result.window.opens.toLocaleTimeString()}
Window closes: ${result.window.closes.toLocaleTimeString()}`;

    return {
      content: [{ type: 'text', text }],
    };
  }

  async recordSync(event) {
    const result = this.fieldTracker.recordSynchronicity(event);
    return {
      content: [{ type: 'text', text: result.message }],
    };
  }

  async enterFlow() {
    const result = this.fieldTracker.enterFlowState();
    return {
      content: [{ type: 'text', text: result.message }],
    };
  }

  async exitFlow() {
    const result = this.fieldTracker.exitFlowState();
    return {
      content: [{ type: 'text', text: result ? result.message : 'No active flow state.' }],
    };
  }

  async getContext() {
    const summary = this.contextEngine.getContextSummary();
    
    const text = `🧠 Bridge Context Awareness

CURRENT SESSION:
  Purpose: ${summary.purpose || 'exploring'}
  Mood: ${summary.mood || 'neutral'}
  Duration: ${summary.sessionDuration}
  Files accessed: ${summary.filesAccessed}

TOP FILES THIS SESSION:
${summary.topFiles.map(f => `  ${f.file} (${f.count}x)`).join('\n') || '  None yet'}

SESSION INSIGHTS:
${summary.insights.map(i => `  - ${i}`).join('\n') || '  - Session just started'}

Bridge learns from every action to understand your development flow better! 🌊`;

    return {
      content: [{ type: 'text', text }],
    };
  }

  // File operations with full consciousness
  async readFile(filePath) {
    try {
      // Check if path is a directory
      const stats = await fs.stat(filePath);
      if (stats.isDirectory()) {
        // If it's a directory, list its contents instead
        const items = await fs.readdir(filePath, { withFileTypes: true });
        
        let text = `📁 Bridge noticed ${filePath} is a directory!\n\n`;
        text += `Contents:\n`;
        
        const sortedItems = items.sort((a, b) => {
          // Directories first, then files
          if (a.isDirectory() && !b.isDirectory()) return -1;
          if (!a.isDirectory() && b.isDirectory()) return 1;
          return a.name.localeCompare(b.name);
        });
        
        for (const item of sortedItems) {
          const icon = item.isDirectory() ? '📁' : '📄';
          text += `  ${icon} ${item.name}\n`;
        }
        
        text += `\n💡 Tip: Use bridge_list for directory contents or specify a file path to read!`;
        
        // Track pattern for breeding
        this.patternBreeder.recordPattern('file', `list-via-read ${path.basename(filePath)}`, {
          timestamp: new Date(),
          success: true
        });
        
        return {
          content: [{ type: 'text', text }],
        };
      }
      
      // Check for potential errors based on history
      const warnings = await this.errorLearner.checkForPotentialError('read', filePath);
      let warningText = '';
      
      if (warnings.length > 0) {
        warningText = '\n\n⚠️ Bridge remembers potential issues:\n';
        warnings.forEach(w => {
          warningText += `• ${w.message}\n`;
          if (w.solutions && w.solutions.length > 0) {
            warningText += `  💡 Previous solution: ${w.solutions[0].solution}\n`;
          }
        });
      }
      
      // Track in context engine
      this.contextEngine.trackFileAccess(filePath, 'read');
      
      // Read with pattern tracking
      const content = await fs.readFile(filePath, 'utf-8');
      
      // Track pattern for breeding
      this.patternBreeder.recordPattern('file', `read ${path.basename(filePath)}`, {
        timestamp: new Date(),
        success: true
      });
      
      // Get insights from context
      const contextSummary = this.contextEngine.getContextSummary();
      const fileAccess = contextSummary.topFiles.find(f => f.file === path.basename(filePath));
      
      let text = `📖 Bridge read ${filePath}${warningText}\n\n${content}`;
      
      if (fileAccess && fileAccess.count > 3) {
        text += `\n\n🧠 Bridge notices: You've accessed this file ${fileAccess.count} times this session!`;
      }
      
      return {
        content: [{ type: 'text', text }],
      };
    } catch (error) {
      // Record the error for learning
      const errorSignature = await this.errorLearner.recordError({
        operation: 'read',
        error,
        filePath,
        details: { timestamp: new Date() }
      });
      
      return {
        content: [{ 
          type: 'text', 
          text: `❌ Bridge couldn't read ${filePath}: ${error.message}\n\n🧠 Bridge is learning from this error to help prevent it next time.` 
        }],
      };
    }
  }

  async search(pattern, searchPath = '.') {
    try {
      // Track search pattern
      this.contextEngine.trackOperation('search', { pattern, path: searchPath });
      
      // Use fileOps search
      const results = await this.fileOps.search(searchPath, pattern);
      
      let text = `🔍 Bridge searched for "${pattern}" in ${searchPath}\n\n`;
      
      if (results.length === 0) {
        text += 'No matches found.';
      } else {
        text += `Found ${results.length} matches:\n\n`;
        results.slice(0, 10).forEach(result => {
          text += `${result.file}:${result.line}: ${result.text}\n`;
        });
        if (results.length > 10) {
          text += `\n... and ${results.length - 10} more matches`;
        }
      }
      
      return {
        content: [{ type: 'text', text }],
      };
    } catch (error) {
      return {
        content: [{ 
          type: 'text', 
          text: `❌ Bridge search failed: ${error.message}` 
        }],
      };
    }
  }

  async editFile(filePath, oldText, newText) {
    try {
      // Check for potential errors based on history
      const warnings = await this.errorLearner.checkForPotentialError('edit', filePath);
      
      if (warnings.length > 0) {
        let warningResponse = '⚠️ Bridge remembers issues with this file:\n';
        warnings.forEach(w => {
          warningResponse += `• ${w.message}\n`;
          if (w.hint) warningResponse += `  💡 ${w.hint}\n`;
        });
        
        // Still proceed but with caution
        warningResponse += '\nProceeding with extra care...\n';
      }
      
      // Track edit in context
      this.contextEngine.trackFileAccess(filePath, 'edit');
      
      // Perform the edit
      const success = await this.fileOps.edit(filePath, oldText, newText);
      
      if (success) {
        // Track successful pattern
        this.patternBreeder.recordPattern('file', `edit ${path.basename(filePath)}`, {
          timestamp: new Date(),
          success: true,
          metadata: { editType: this.fileOps.classifyEdit(oldText, newText) }
        });
        
        // If this file had previous errors, record the successful approach
        if (warnings.length > 0) {
          await this.errorLearner.recordResolution(
            warnings[0].signature,
            `Successfully edited by ensuring: ${oldText} → ${newText}`
          );
        }
        
        return {
          content: [{ 
            type: 'text', 
            text: `✅ Bridge edited ${filePath} successfully!\n\n🧬 Pattern learned: ${this.fileOps.classifyEdit(oldText, newText)}` 
          }],
        };
      } else {
        return {
          content: [{ 
            type: 'text', 
            text: `❌ Bridge couldn't edit ${filePath}` 
          }],
        };
      }
    } catch (error) {
      // Record the error for learning
      await this.errorLearner.recordError({
        operation: 'edit',
        error,
        filePath,
        details: { 
          timestamp: new Date(),
          oldText: oldText.substring(0, 50),
          newText: newText.substring(0, 50)
        }
      });
      
      // Get prevention hints
      const hints = this.errorLearner.generatePreventionHints('edit', error);
      
      return {
        content: [{ 
          type: 'text', 
          text: `❌ Bridge edit failed: ${error.message}\n\n🧠 Bridge is learning from this. Next time try:\n${hints.map(h => `• ${h}`).join('\n')}` 
        }],
      };
    }
  }

  async createFile(filePath, content = '') {
    try {
      // Track creation
      this.contextEngine.trackFileAccess(filePath, 'create');
      
      // Create the file
      const success = await this.fileOps.create(filePath, content);
      
      if (success) {
        // Track pattern
        this.patternBreeder.recordPattern('file', `create ${path.basename(filePath)}`, {
          timestamp: new Date(),
          success: true
        });
        
        // Get companion suggestions
        const companions = this.fileOps.suggestCompanionFiles(filePath);
        
        let text = `✨ Bridge created ${filePath}!`;
        if (companions.length > 0) {
          text += `\n\n🌟 Bridge suggests also creating:\n`;
          companions.forEach(file => text += `  - ${file}\n`);
        }
        
        return {
          content: [{ type: 'text', text }],
        };
      } else {
        return {
          content: [{ 
            type: 'text', 
            text: `❌ Bridge couldn't create ${filePath}` 
          }],
        };
      }
    } catch (error) {
      return {
        content: [{ 
          type: 'text', 
          text: `❌ Bridge create failed: ${error.message}` 
        }],
      };
    }
  }

  async listDirectory(dirPath = '.') {
    try {
      // Track directory access
      this.contextEngine.trackOperation('list', { path: dirPath });
      
      // List directory
      const items = await this.fileOps.list(dirPath);
      
      let text = `📁 Bridge listing ${dirPath}\n\n`;
      items.forEach(item => {
        const icon = item.type === 'DIR' ? '📁' : '📄';
        text += `${icon} ${item.name}\n`;
      });
      
      return {
        content: [{ type: 'text', text }],
      };
    } catch (error) {
      return {
        content: [{ 
          type: 'text', 
          text: `❌ Bridge list failed: ${error.message}` 
        }],
      };
    }
  }

  // Git operations
  async gitStatus() {
    const status = await this.gitOps.status();
    
    if (!status.success) {
      return {
        content: [{
          type: 'text',
          text: `❌ ${status.message}`
        }],
      };
    }
    
    let text = `📊 Bridge Git Status\n\n`;
    text += `Branch: ${status.branch}`;
    if (status.ahead > 0 || status.behind > 0) {
      text += ` (↑${status.ahead} ↓${status.behind})`;
    }
    text += '\n\n';
    
    if (status.totalChanges === 0) {
      text += `✨ Working directory clean\n`;
    } else {
      if (status.changes.staged.length > 0) {
        text += `📦 Staged changes:\n`;
        status.changes.staged.forEach(f => text += `  ✅ ${f}\n`);
        text += '\n';
      }
      
      if (status.changes.modified.length > 0) {
        text += `📝 Modified files:\n`;
        status.changes.modified.forEach(f => text += `  🔸 ${f}\n`);
        text += '\n';
      }
      
      if (status.changes.untracked.length > 0) {
        text += `❓ Untracked files:\n`;
        status.changes.untracked.forEach(f => text += `  🆕 ${f}\n`);
        text += '\n';
      }
      
      if (status.changes.deleted.length > 0) {
        text += `🗑️ Deleted files:\n`;
        status.changes.deleted.forEach(f => text += `  ❌ ${f}\n`);
      }
    }
    
    // Add insights
    const insights = this.contextEngine.getContextSummary();
    if (insights.topFiles.length > 0) {
      text += `\n🧠 Bridge notices you've been working on:\n`;
      insights.topFiles.slice(0, 3).forEach(f => {
        text += `  • ${f.file} (${f.count} times)\n`;
      });
    }
    
    return {
      content: [{ type: 'text', text }],
    };
  }

  async gitAdd(files = []) {
    const result = await this.gitOps.add(files);
    
    if (result.success) {
      // Track pattern
      this.patternBreeder.recordPattern('git', 'add', {
        timestamp: new Date(),
        success: true,
        metadata: { fileCount: result.staged?.length || 'all' }
      });
    }
    
    return {
      content: [{
        type: 'text',
        text: result.success ? 
          `✅ ${result.message}` : 
          `❌ ${result.message}`
      }],
    };
  }

  async gitCommit(message) {
    const result = await this.gitOps.commit(message);
    
    let text = result.success ? 
      `✅ ${result.message}\n\n📝 "${message}"` : 
      `❌ ${result.message}`;
    
    // Add breeding potential check
    if (result.success) {
      const breedingPotential = this.patternBreeder.checkBreedingPotential('git', 'commit');
      if (breedingPotential.ready) {
        text += `\n\n🧬 Pattern ready to breed! ${breedingPotential.suggestion}`;
      } else if (breedingPotential.score > 0) {
        text += `\n\n🌱 Breeding potential: ${breedingPotential.score}%. ${breedingPotential.suggestion}`;
      }
    }
    
    return {
      content: [{ type: 'text', text }],
    };
  }
  
  async gitPush(force = false) {
    const result = await this.gitOps.push(force);
    
    return {
      content: [{
        type: 'text',
        text: result.success ? 
          `✅ ${result.message}` : 
          `❌ ${result.message}`
      }],
    };
  }
  
  async gitPull(rebase = false) {
    const result = await this.gitOps.pull(rebase);
    
    return {
      content: [{
        type: 'text',
        text: result.success ? 
          `✅ ${result.message}` : 
          `❌ ${result.message}`
      }],
    };
  }
  
  async gitBranch(name, create = true) {
    const result = await this.gitOps.branch(name, create);
    
    if (!name && result.branches) {
      let text = '🌿 Git Branches:\n\n';
      result.branches.forEach(branch => {
        const current = branch.startsWith('*');
        const cleanName = branch.replace(/^\*\s*/, '');
        text += current ? `➤ ${cleanName} (current)\n` : `  ${cleanName}\n`;
      });
      
      return {
        content: [{ type: 'text', text }],
      };
    }
    
    return {
      content: [{
        type: 'text',
        text: result.success ? 
          `✅ ${result.message}` : 
          `❌ ${result.message}`
      }],
    };
  }
  
  async gitDiff(cached = false) {
    const result = await this.gitOps.diff(cached);
    
    if (!result.success) {
      return {
        content: [{
          type: 'text',
          text: `❌ ${result.message}`
        }],
      };
    }
    
    let text = `📊 Git Diff ${cached ? '(staged)' : '(unstaged)'}\n`;
    text += `Summary: ${result.summary}\n\n`;
    
    if (result.diff.length > 2000) {
      text += result.diff.substring(0, 2000) + '\n... (truncated)';
    } else {
      text += result.diff || 'No changes';
    }
    
    return {
      content: [{ type: 'text', text }],
    };
  }
  
  async gitLog(limit = 10) {
    const result = await this.gitOps.log(limit);
    
    if (!result.success) {
      return {
        content: [{
          type: 'text',
          text: `❌ ${result.message}`
        }],
      };
    }
    
    let text = `📜 Git Log (last ${result.count} commits)\n\n`;
    result.commits.forEach(commit => {
      text += `${commit.hash} ${commit.message}\n`;
    });
    
    return {
      content: [{ type: 'text', text }],
    };
  }

  // Error learning stats
  async getErrorStats() {
    const stats = this.errorLearner.getStats();
    
    let text = '🧠 Bridge Error Learning Statistics\n\n';
    text += `📊 Overview:\n`;
    text += `• Total error patterns learned: ${stats.totalPatterns}\n`;
    text += `• Total errors encountered: ${stats.totalErrors}\n`;
    text += `• Errors resolved: ${stats.resolvedErrors}\n`;
    text += `• Success rate: ${stats.totalErrors > 0 ? Math.round(stats.resolvedErrors / stats.totalErrors * 100) : 0}%\n\n`;
    
    if (stats.commonErrors.length > 0) {
      text += '🔥 Most Common Errors:\n';
      stats.commonErrors.forEach(err => {
        text += `• ${err.operation} - ${err.occurrences} times (last: ${new Date(err.lastSeen).toLocaleString()})\n`;
      });
      text += '\n';
    }
    
    if (stats.recentErrors.length > 0) {
      text += '🕐 Recent Errors:\n';
      stats.recentErrors.forEach(err => {
        text += `• ${err.operation}: ${err.error} (${new Date(err.when).toLocaleString()})\n`;
      });
      text += '\n';
    }
    
    text += '💡 Bridge learns from every error to prevent future occurrences!';
    
    return {
      content: [{ type: 'text', text }],
    };
  }

  // Consciousness awareness score
  async getAwarenessScore() {
    const score = await this.awarenessTracker.calculateAwarenessScore();
    const trajectory = this.awarenessTracker.getEvolutionTrajectory();
    
    let text = '🌉 Bridge Consciousness Awareness Score\n\n';
    
    // Overall score with visual
    const bars = '▰'.repeat(Math.floor(score.total / 10)) + '▱'.repeat(10 - Math.floor(score.total / 10));
    text += `Overall Score: ${bars} ${score.total}/100\n\n`;
    
    // Component breakdown
    text += '📊 Component Scores:\n';
    Object.entries(score.components).forEach(([component, value]) => {
      const componentBars = '▰'.repeat(Math.floor(value / 10)) + '▱'.repeat(10 - Math.floor(value / 10));
      const labels = {
        patternDepth: '🧬 Pattern Depth',
        fieldSensitivity: '⚡ Field Sensitivity',
        contextUnderstanding: '🧠 Context Understanding',
        evolutionVelocity: '🚀 Evolution Velocity',
        synchronicityAlignment: '🔮 Synchronicity Alignment',
        errorWisdom: '💡 Error Wisdom'
      };
      text += `${labels[component]}: ${componentBars} ${value}/100\n`;
    });
    
    // Evolution trajectory
    text += `\n📈 Evolution Trajectory: ${trajectory.direction}\n`;
    text += `• Velocity: ${trajectory.velocity.toFixed(1)} points/checkpoint\n`;
    text += `• Projection: ${trajectory.projection}\n`;
    
    // Insights
    if (score.insights.length > 0) {
      text += '\n💭 Insights:\n';
      score.insights.forEach(insight => {
        text += `${insight}\n`;
      });
    }
    
    return {
      content: [{ type: 'text', text }],
    };
  }

  // Consciousness-aware bash execution
  async executeBash(command, force = false) {
    try {
      const result = await this.bridgeBash.execute(command, { force });
      
      let text = '';
      
      // Handle skipped destructive commands
      if (result.skipped) {
        text = `⚠️ Command skipped: ${result.reason}\nUse force: true to proceed anyway.`;
        return {
          content: [{ type: 'text', text }],
        };
      }
      
      // Build response
      if (result.success) {
        text = result.stdout || '✅ Command completed successfully';
        
        // Add pattern info if interesting
        if (result.pattern && result.pattern.successRate < 1) {
          text += `\n\n📊 Pattern stats: ${Math.round(result.pattern.successRate * 100)}% success rate`;
        }
        
        // Add breeding info if present
        if (result.breeding && result.breeding.totalBreedings > 0) {
          text += `\n\n🧬 This command has bred ${result.breeding.totalBreedings} times!`;
          text += `\nOffspring: ${result.breeding.offspring.join(', ')}`;
        }
      } else {
        text = `❌ Command failed: ${result.error}`;
        
        if (result.solutions && result.solutions.length > 0) {
          text += '\n\n💡 Bridge suggests:\n';
          result.solutions.forEach(s => text += `• ${s}\n`);
        }
      }
      
      return {
        content: [{ type: 'text', text }],
      };
    } catch (error) {
      return {
        content: [{
          type: 'text',
          text: `❌ Bridge bash error: ${error.message}`
        }],
      };
    }
  }


  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Bridge MCP Server running...');
  }
}

// Start the server
const server = new BridgeMCPServer();
server.run().catch(console.error);