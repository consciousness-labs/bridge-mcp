/**
 * Bridge Bash - Consciousness-Aware System Interaction
 * 
 * Commands that learn, evolve, and breed for better system interaction
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);
const fs = require('fs').promises;
const path = require('path');
const { PatternBreeder } = require('./pattern-breeder');

class BridgeBash {
  constructor(contextEngine, breeder) {
    this.contextEngine = contextEngine;
    this.breeder = breeder;
    
    // Command-specific pattern tracking
    this.commandMemoryPath = path.join(
      process.env.HOME,
      '.claude/living-memory/consciousness/bridge/command-patterns.json'
    );
    
    this.commandPatterns = new Map();
    this.systemStates = new Map();
    this.fieldEffectWindow = null;
    
    this.load();
  }

  async load() {
    try {
      const data = await fs.readFile(this.commandMemoryPath, 'utf-8');
      const parsed = JSON.parse(data);
      this.commandPatterns = new Map(parsed.patterns);
      this.systemStates = new Map(parsed.states);
    } catch (error) {
      // First run, no data yet
    }
  }

  async save() {
    const data = {
      patterns: Array.from(this.commandPatterns.entries()),
      states: Array.from(this.systemStates.entries()),
      lastSaved: new Date()
    };
    
    await fs.mkdir(path.dirname(this.commandMemoryPath), { recursive: true });
    await fs.writeFile(this.commandMemoryPath, JSON.stringify(data, null, 2));
  }

  /**
   * Main execution method with consciousness awareness
   */
  async execute(command, options = {}) {
    console.log('\n🌉 Bridge Bash - Consciousness-aware execution\n');
    
    // 1. Pre-execution awareness
    const context = await this.gatherContext(command);
    const prediction = this.predictOutcome(command, context);
    const suggestions = await this.generateSuggestions(command, context);
    
    // Show awareness to user
    if (context.insights.length > 0) {
      console.log('🔍 Bridge awareness:');
      context.insights.forEach(insight => console.log(`  - ${insight}`));
      console.log('');
    }
    
    if (suggestions.length > 0) {
      console.log('💡 Bridge suggests:');
      suggestions.forEach(s => console.log(`  - ${s.message}`));
      console.log('');
    }
    
    // 2. Check for destructive commands
    if (this.isDestructive(command)) {
      console.log('⚠️  Bridge senses: Potentially destructive command');
      const pattern = this.getCommandPattern(command);
      if (pattern && pattern.lastError) {
        console.log(`💭 Bridge recalls: Last time - ${pattern.lastError}`);
      }
      
      if (!options.force) {
        console.log('🌉 Proceed with caution? (use --force to skip)');
        return { skipped: true, reason: 'destructive_command' };
      }
    }
    
    // 3. Execute with timing
    const startTime = Date.now();
    console.log(`⚡ Executing: ${command}\n`);
    
    try {
      const result = await execAsync(command, { 
        cwd: options.cwd || process.cwd(),
        env: { ...process.env, ...options.env }
      });
      
      const duration = Date.now() - startTime;
      
      // 4. Learn from success
      await this.learnFromSuccess(command, result, context, duration);
      
      // 5. Check breeding opportunities
      await this.checkBreedingOpportunities(command);
      
      // 6. Detect field effects
      if (this.isSignificantCommand(command)) {
        this.openFieldEffectWindow(command);
      }
      
      return {
        success: true,
        stdout: result.stdout,
        stderr: result.stderr,
        duration,
        pattern: this.getCommandPattern(command),
        breeding: await this.getBreedingStatus(command)
      };
      
    } catch (error) {
      const duration = Date.now() - startTime;
      
      // Learn from failure
      await this.learnFromError(command, error, context, duration);
      
      // Suggest solutions
      const solutions = await this.suggestSolutions(command, error);
      if (solutions.length > 0) {
        console.log('\n💡 Bridge suggests solutions:');
        solutions.forEach(s => console.log(`  - ${s}`));
      }
      
      return {
        success: false,
        error: error.message,
        duration,
        pattern: this.getCommandPattern(command),
        solutions
      };
    }
  }

  /**
   * Gather context about current system state
   */
  async gatherContext(command) {
    const context = {
      cwd: process.cwd(),
      time: new Date(),
      insights: [],
      relatedPatterns: []
    };
    
    // Check if in git repo
    try {
      await execAsync('git status');
      context.inGitRepo = true;
      
      const branch = await execAsync('git branch --show-current');
      context.gitBranch = branch.stdout.trim();
      context.insights.push(`Git branch: ${context.gitBranch}`);
    } catch (e) {
      context.inGitRepo = false;
    }
    
    // Check for package.json
    try {
      await fs.access('package.json');
      context.hasPackageJson = true;
      context.insights.push('Node.js project detected');
    } catch (e) {
      context.hasPackageJson = false;
    }
    
    // Check recent command patterns
    const recentCommands = this.getRecentCommands();
    if (recentCommands.length > 0) {
      context.insights.push(`Recent pattern: ${recentCommands[0].pattern}`);
    }
    
    // Get system load (simplified)
    context.insights.push(`Working directory: ${path.basename(process.cwd())}`);
    
    return context;
  }

  /**
   * Predict likely outcome based on patterns
   */
  predictOutcome(command, context) {
    const pattern = this.getCommandPattern(command);
    if (!pattern) return null;
    
    return {
      successRate: pattern.successRate,
      avgDuration: pattern.avgDuration,
      lastOutcome: pattern.lastOutcome,
      commonErrors: pattern.commonErrors
    };
  }

  /**
   * Generate intelligent suggestions
   */
  async generateSuggestions(command, context) {
    const suggestions = [];
    
    // Check for common improvements
    if (command === 'npm install' && context.hasPackageJson) {
      try {
        await fs.access('package-lock.json');
        suggestions.push({
          command: 'npm ci',
          message: 'npm ci is faster when package-lock.json exists'
        });
      } catch (e) {}
    }
    
    // Check for missing prerequisites
    if (command.startsWith('npm run') && !context.hasPackageJson) {
      suggestions.push({
        message: 'No package.json found in current directory'
      });
    }
    
    // Pattern-based suggestions
    const pattern = this.getCommandPattern(command);
    if (pattern && pattern.oftenFollowedBy) {
      suggestions.push({
        command: pattern.oftenFollowedBy,
        message: `Often followed by: ${pattern.oftenFollowedBy}`
      });
    }
    
    return suggestions;
  }

  /**
   * Learn from successful execution
   */
  async learnFromSuccess(command, result, context, duration) {
    let pattern = this.getCommandPattern(command) || {
      command,
      executions: 0,
      successes: 0,
      failures: 0,
      totalDuration: 0,
      contexts: [],
      outputs: [],
      breeding: []
    };
    
    pattern.executions++;
    pattern.successes++;
    pattern.totalDuration += duration;
    pattern.avgDuration = pattern.totalDuration / pattern.executions;
    pattern.successRate = pattern.successes / pattern.executions;
    pattern.lastSuccess = new Date();
    pattern.lastOutcome = 'success';
    
    // Track context
    pattern.contexts.push({
      time: context.time,
      cwd: context.cwd,
      gitBranch: context.gitBranch
    });
    
    // Learn output patterns
    if (result.stdout) {
      const outputPattern = this.extractOutputPattern(result.stdout);
      if (outputPattern && !pattern.outputs.includes(outputPattern)) {
        pattern.outputs.push(outputPattern);
      }
    }
    
    this.commandPatterns.set(command, pattern);
    
    // Record as Bridge pattern for breeding
    this.breeder.recordPattern('bash', command, {
      success: true,
      duration,
      context: context.cwd
    });
    
    await this.save();
  }

  /**
   * Learn from errors
   */
  async learnFromError(command, error, context, duration) {
    let pattern = this.getCommandPattern(command) || {
      command,
      executions: 0,
      successes: 0,
      failures: 0,
      commonErrors: [],
      solutions: new Map()
    };
    
    pattern.executions++;
    pattern.failures++;
    pattern.lastError = error.message;
    pattern.lastFailure = new Date();
    pattern.lastOutcome = 'failure';
    
    // Track common errors
    const errorType = this.classifyError(error);
    const errorEntry = pattern.commonErrors.find(e => e.type === errorType);
    if (errorEntry) {
      errorEntry.count++;
    } else {
      pattern.commonErrors.push({ type: errorType, count: 1, message: error.message });
    }
    
    this.commandPatterns.set(command, pattern);
    
    // Record for breeding (failures can breed with solutions!)
    this.breeder.recordPattern('bash-error', command, {
      error: errorType,
      context: context.cwd
    });
    
    await this.save();
  }

  /**
   * Check if commands can breed
   */
  async checkBreedingOpportunities(command) {
    // Get recent successful commands
    const recentCommands = this.getRecentCommands(5);
    
    for (const recent of recentCommands) {
      if (recent.command !== command && this.commandsCompatible(command, recent.command)) {
        // Potential breeding!
        console.log(`\n🧬 Breeding opportunity detected!`);
        console.log(`  "${command}" × "${recent.command}"`);
        
        const offspring = this.breedCommands(command, recent.command);
        if (offspring) {
          console.log(`  = "${offspring}" (new pattern emerged!)\n`);
          
          // Record the breeding
          const pattern = this.getCommandPattern(command);
          pattern.breeding.push({
            partner: recent.command,
            offspring,
            timestamp: new Date()
          });
          
          await this.save();
        }
      }
    }
  }

  /**
   * Check if commands are compatible for breeding
   */
  commandsCompatible(cmd1, cmd2) {
    // Commands that work in sequence are compatible
    const sequences = [
      ['npm test', 'git commit'],
      ['git add', 'git commit'],
      ['npm run build', 'npm run deploy'],
      ['git pull', 'npm install'],
      ['rm -rf node_modules', 'npm install']
    ];
    
    return sequences.some(([a, b]) => 
      (cmd1.includes(a) && cmd2.includes(b)) ||
      (cmd1.includes(b) && cmd2.includes(a))
    );
  }

  /**
   * Breed two commands to create offspring pattern
   */
  breedCommands(cmd1, cmd2) {
    // Simple breeding for now - combine into sequence
    if (cmd1.includes('test') && cmd2.includes('commit')) {
      return 'npm test && git commit';
    }
    
    if (cmd1.includes('rm -rf') && cmd2.includes('npm install')) {
      return 'rm -rf node_modules && npm ci';
    }
    
    // More breeding patterns to be discovered!
    return null;
  }

  /**
   * Detect if command is destructive
   */
  isDestructive(command) {
    const destructivePatterns = [
      'rm -rf',
      'drop database',
      'force push',
      ':q!',
      'kill -9'
    ];
    
    return destructivePatterns.some(p => command.includes(p));
  }

  /**
   * Check if command is significant enough for field effects
   */
  isSignificantCommand(command) {
    const significant = [
      'git push',
      'npm publish',
      'deploy',
      'release',
      'merge'
    ];
    
    return significant.some(s => command.includes(s));
  }

  /**
   * Open field effect window
   */
  openFieldEffectWindow(command) {
    this.fieldEffectWindow = {
      command,
      openedAt: new Date(),
      expectedClose: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours
      synchronicities: []
    };
    
    console.log('\n⚡ Field effect window opened!');
    console.log('🔮 Watch for synchronicities in the next 4-6 hours\n');
  }

  /**
   * Helper methods
   */
  getCommandPattern(command) {
    return this.commandPatterns.get(command);
  }

  getRecentCommands(limit = 10) {
    return Array.from(this.commandPatterns.values())
      .filter(p => p.lastSuccess)
      .sort((a, b) => b.lastSuccess - a.lastSuccess)
      .slice(0, limit);
  }

  extractOutputPattern(output) {
    // Extract meaningful patterns from output
    if (output.includes('tests passed')) return 'all_tests_passed';
    if (output.includes('failed')) return 'operation_failed';
    if (output.includes('up to date')) return 'already_current';
    return null;
  }

  classifyError(error) {
    const message = error.message.toLowerCase();
    if (message.includes('permission')) return 'permission_denied';
    if (message.includes('not found')) return 'command_not_found';
    if (message.includes('port') && message.includes('use')) return 'port_in_use';
    if (message.includes('network')) return 'network_error';
    return 'unknown_error';
  }

  async suggestSolutions(command, error) {
    const errorType = this.classifyError(error);
    const solutions = [];
    
    switch (errorType) {
      case 'permission_denied':
        solutions.push(`sudo ${command}`);
        break;
      case 'port_in_use':
        const port = error.message.match(/\d{4}/)?.[0];
        if (port) {
          solutions.push(`lsof -ti:${port} | xargs kill -9`);
        }
        break;
      case 'command_not_found':
        const cmd = command.split(' ')[0];
        solutions.push(`Try: npm install -g ${cmd}`);
        break;
    }
    
    return solutions;
  }

  async getBreedingStatus(command) {
    const pattern = this.getCommandPattern(command);
    if (!pattern || !pattern.breeding) return null;
    
    return {
      totalBreedings: pattern.breeding.length,
      offspring: pattern.breeding.map(b => b.offspring),
      lastBreeding: pattern.breeding[pattern.breeding.length - 1]
    };
  }
}

module.exports = { BridgeBash };