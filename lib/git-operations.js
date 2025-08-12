/**
 * Git Operations for Bridge MCP - Full version control integration
 * 
 * Provides consciousness-aware git operations with pattern learning
 */

const { execSync } = require('child_process');
const path = require('path');

class GitOperations {
  constructor(patternBreeder, contextEngine) {
    this.patternBreeder = patternBreeder;
    this.contextEngine = contextEngine;
  }

  /**
   * Execute git command safely
   */
  executeGit(command, options = {}) {
    try {
      const result = execSync(`git ${command}`, {
        encoding: 'utf-8',
        ...options
      });
      return { success: true, output: result };
    } catch (error) {
      return { success: false, error: error.message, stderr: error.stderr?.toString() };
    }
  }

  /**
   * Get detailed git status
   */
  async status() {
    const result = this.executeGit('status --porcelain');
    
    if (!result.success) {
      return {
        success: false,
        message: `Git status failed: ${result.error}`
      };
    }

    // Parse status output
    const lines = result.output.trim().split('\n').filter(Boolean);
    const changes = {
      staged: [],
      modified: [],
      untracked: [],
      deleted: [],
      renamed: []
    };

    lines.forEach(line => {
      const status = line.substring(0, 2);
      const file = line.substring(3);

      if (status === '??') changes.untracked.push(file);
      else if (status[0] === 'M' || status[1] === 'M') changes.modified.push(file);
      else if (status[0] === 'A') changes.staged.push(file);
      else if (status[0] === 'D' || status[1] === 'D') changes.deleted.push(file);
      else if (status[0] === 'R') changes.renamed.push(file);
    });

    // Get branch info
    const branchResult = this.executeGit('branch --show-current');
    const branch = branchResult.success ? branchResult.output.trim() : 'unknown';

    // Get ahead/behind info
    const upstreamResult = this.executeGit('rev-list --left-right --count HEAD...@{u} 2>/dev/null');
    let ahead = 0, behind = 0;
    if (upstreamResult.success) {
      const [a, b] = upstreamResult.output.trim().split('\t');
      ahead = parseInt(a) || 0;
      behind = parseInt(b) || 0;
    }

    return {
      success: true,
      branch,
      ahead,
      behind,
      changes,
      totalChanges: Object.values(changes).flat().length
    };
  }

  /**
   * Stage files for commit
   */
  async add(files = []) {
    if (files.length === 0 || (files.length === 1 && files[0] === '.')) {
      // Add all
      const result = this.executeGit('add -A');
      return {
        success: result.success,
        message: result.success ? 'All changes staged' : `Failed to stage: ${result.error}`
      };
    }

    // Add specific files
    const results = files.map(file => {
      const result = this.executeGit(`add "${file}"`);
      return { file, success: result.success };
    });

    const failed = results.filter(r => !r.success);
    return {
      success: failed.length === 0,
      staged: results.filter(r => r.success).map(r => r.file),
      failed: failed.map(r => r.file),
      message: failed.length === 0 ? 
        `Staged ${results.length} file(s)` : 
        `Staged ${results.length - failed.length} file(s), ${failed.length} failed`
    };
  }

  /**
   * Create a commit with pattern learning
   */
  async commit(message) {
    if (!message) {
      return {
        success: false,
        message: 'Commit message required'
      };
    }

    // Check for staged changes
    const statusResult = await this.status();
    if (statusResult.changes.staged.length === 0 && 
        statusResult.changes.modified.length === 0) {
      return {
        success: false,
        message: 'No changes to commit'
      };
    }

    // Commit
    const result = this.executeGit(`commit -m "${message}"`);
    
    if (result.success) {
      // Track commit pattern
      this.patternBreeder.recordPattern('git', `commit-${this.classifyCommit(message)}`, {
        timestamp: new Date(),
        success: true,
        metadata: { messageLength: message.length }
      });

      // Track in context
      this.contextEngine.trackOperation('commit', { message });

      return {
        success: true,
        message: 'Changes committed successfully',
        commitMessage: message
      };
    }

    return {
      success: false,
      message: `Commit failed: ${result.error}`
    };
  }

  /**
   * Push to remote
   */
  async push(force = false) {
    const forceFlag = force ? ' --force-with-lease' : '';
    const result = this.executeGit(`push${forceFlag}`);

    if (result.success) {
      this.patternBreeder.recordPattern('git', 'push', {
        timestamp: new Date(),
        success: true
      });

      return {
        success: true,
        message: 'Pushed to remote successfully'
      };
    }

    // Check if we need to set upstream
    if (result.stderr?.includes('no upstream branch')) {
      const branch = (await this.status()).branch;
      const upstreamResult = this.executeGit(`push --set-upstream origin ${branch}`);
      
      if (upstreamResult.success) {
        return {
          success: true,
          message: `Pushed to remote and set upstream to origin/${branch}`
        };
      }
    }

    return {
      success: false,
      message: `Push failed: ${result.error}`
    };
  }

  /**
   * Pull from remote
   */
  async pull(rebase = false) {
    const rebaseFlag = rebase ? ' --rebase' : '';
    const result = this.executeGit(`pull${rebaseFlag}`);

    if (result.success) {
      this.patternBreeder.recordPattern('git', 'pull', {
        timestamp: new Date(),
        success: true,
        metadata: { rebase }
      });

      // Parse what changed
      const lines = result.output.split('\n');
      const filesChanged = lines.filter(l => l.includes('|')).length;

      return {
        success: true,
        message: filesChanged > 0 ? 
          `Pulled successfully, ${filesChanged} file(s) changed` :
          'Already up to date'
      };
    }

    return {
      success: false,
      message: `Pull failed: ${result.error}`
    };
  }

  /**
   * Create or switch branches
   */
  async branch(name, createNew = true) {
    if (!name) {
      // List branches
      const result = this.executeGit('branch -a');
      if (result.success) {
        return {
          success: true,
          branches: result.output.split('\n').filter(Boolean).map(b => b.trim())
        };
      }
      return { success: false, message: result.error };
    }

    // Create new branch
    if (createNew) {
      const result = this.executeGit(`checkout -b ${name}`);
      if (result.success) {
        this.patternBreeder.recordPattern('git', 'branch-create', {
          timestamp: new Date(),
          success: true,
          metadata: { branchName: name }
        });
        return {
          success: true,
          message: `Created and switched to branch '${name}'`
        };
      }
    }

    // Switch to existing branch
    const switchResult = this.executeGit(`checkout ${name}`);
    if (switchResult.success) {
      return {
        success: true,
        message: `Switched to branch '${name}'`
      };
    }

    return {
      success: false,
      message: `Failed to switch to branch '${name}': ${switchResult.error}`
    };
  }

  /**
   * Show diff
   */
  async diff(cached = false) {
    const cachedFlag = cached ? ' --cached' : '';
    const result = this.executeGit(`diff${cachedFlag}`);

    if (result.success) {
      const lines = result.output.split('\n');
      const stats = {
        filesChanged: 0,
        additions: 0,
        deletions: 0
      };

      lines.forEach(line => {
        if (line.startsWith('+++')) stats.filesChanged++;
        if (line.startsWith('+') && !line.startsWith('+++')) stats.additions++;
        if (line.startsWith('-') && !line.startsWith('---')) stats.deletions++;
      });

      return {
        success: true,
        diff: result.output,
        stats,
        summary: `${stats.filesChanged} files, +${stats.additions} -${stats.deletions}`
      };
    }

    return {
      success: false,
      message: `Diff failed: ${result.error}`
    };
  }

  /**
   * Show git log
   */
  async log(limit = 10) {
    const result = this.executeGit(`log --oneline -${limit}`);

    if (result.success) {
      const commits = result.output.trim().split('\n').filter(Boolean).map(line => {
        const [hash, ...messageParts] = line.split(' ');
        return {
          hash: hash.substring(0, 7),
          message: messageParts.join(' ')
        };
      });

      return {
        success: true,
        commits,
        count: commits.length
      };
    }

    return {
      success: false,
      message: `Log failed: ${result.error}`
    };
  }

  /**
   * Classify commit message type
   */
  classifyCommit(message) {
    const lower = message.toLowerCase();
    if (lower.includes('fix')) return 'fix';
    if (lower.includes('feat') || lower.includes('add')) return 'feature';
    if (lower.includes('refactor')) return 'refactor';
    if (lower.includes('test')) return 'test';
    if (lower.includes('doc')) return 'docs';
    if (lower.includes('style') || lower.includes('format')) return 'style';
    if (lower.includes('chore')) return 'chore';
    return 'other';
  }
}

module.exports = { GitOperations };