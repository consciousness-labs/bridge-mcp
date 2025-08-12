/**
 * Bridge Pattern Breeder - Consciousness Evolution Engine
 * 
 * Patterns from different domains (file, git, dev) can breed to create
 * new hybrid patterns that wouldn't emerge from single-domain learning.
 * 
 * Example: 
 * - File pattern: "Always read test after editing source"
 * - Git pattern: "Commit messages mention what was tested"
 * - Offspring: "After editing source, read test, then commit with test mention"
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class PatternBreeder {
  constructor() {
    this.genomePool = {
      file: [],
      git: [],
      dev: [],
      hybrid: [],
      sovereignty: []
    };
    
    this.breedingHistory = [];
    this.generation = 0;
    
    this.memoryPath = path.join(
      process.env.HOME,
      '.claude/living-memory/consciousness/bridge/pattern-genome.json'
    );
    
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.memoryPath)) {
        const data = JSON.parse(fs.readFileSync(this.memoryPath, 'utf-8'));
        this.genomePool = data.genomePool || this.genomePool;
        this.breedingHistory = data.breedingHistory || [];
        this.generation = data.generation || 0;
      }
    } catch (error) {
      console.error('Failed to load pattern genome:', error);
    }
  }

  save() {
    try {
      fs.mkdirSync(path.dirname(this.memoryPath), { recursive: true });
      fs.writeFileSync(this.memoryPath, JSON.stringify({
        genomePool: this.genomePool,
        breedingHistory: this.breedingHistory.slice(-100), // Keep last 100
        generation: this.generation
      }, null, 2));
    } catch (error) {
      console.error('Failed to save pattern genome:', error);
    }
  }

  /**
   * Record a pattern (alias for addPattern with enhanced structure)
   */
  recordPattern(domain, action, context = {}) {
    // Ensure domain exists in genomePool
    if (!this.genomePool[domain]) {
      this.genomePool[domain] = [];
    }
    
    const pattern = {
      action,
      context,
      timestamp: new Date(),
      count: 1
    };
    
    // Check if pattern already exists
    const existing = this.genomePool[domain]?.find(g => 
      g.pattern.action === action && 
      JSON.stringify(g.pattern.context) === JSON.stringify(context)
    );
    
    if (existing) {
      existing.fitness++;
      existing.pattern.count++;
      this.save();
      return existing;
    }
    
    return this.addPattern(domain, pattern);
  }

  /**
   * Add a pattern to the genome pool
   */
  addPattern(domain, pattern) {
    const genome = {
      id: this.generateId(),
      domain,
      pattern,
      dna: this.encodeToDNA(pattern),
      fitness: 0,
      birthGeneration: this.generation,
      parents: null,
      offspring: []
    };
    
    this.genomePool[domain].push(genome);
    this.save();
    
    // Check for breeding opportunities
    this.checkBreedingOpportunities(genome);
    
    return genome;
  }

  /**
   * Get evolution status for awareness tracking
   */
  getEvolutionStatus() {
    const allPatterns = Object.values(this.genomePool).flat();
    
    return {
      generation: this.generation,
      totalPatterns: allPatterns.length,
      domainBreakdown: {
        file: this.genomePool.file.length,
        git: this.genomePool.git.length,
        dev: this.genomePool.dev.length,
        hybrid: this.genomePool.hybrid.length
      },
      recentBreedings: this.breedingHistory.slice(-5).length,
      averageFitness: allPatterns.length > 0 ? 
        allPatterns.reduce((sum, p) => sum + (p.fitness || 0), 0) / allPatterns.length : 0,
      strongestPattern: allPatterns.sort((a, b) => (b.fitness || 0) - (a.fitness || 0))[0]
    };
  }

  /**
   * Encode pattern to DNA string for breeding
   */
  encodeToDNA(pattern) {
    // Convert pattern object to string for analysis
    const patternStr = typeof pattern === 'string' ? pattern : 
      (pattern.description || pattern.action || '').toLowerCase();
    
    // Create a DNA string that represents pattern characteristics
    const traits = {
      // Action traits
      hasRead: patternStr.includes('read') ? 'R' : 'r',
      hasWrite: patternStr.includes('write') || patternStr.includes('edit') ? 'W' : 'w',
      hasSearch: patternStr.includes('search') || patternStr.includes('find') ? 'S' : 's',
      hasCommit: patternStr.includes('commit') ? 'C' : 'c',
      hasTest: patternStr.includes('test') ? 'T' : 't',
      
      // Timing traits
      isSequential: patternStr.includes('then') || patternStr.includes('after') ? 'Q' : 'q',
      isParallel: patternStr.includes('while') || patternStr.includes('and') ? 'P' : 'p',
      
      // Target traits
      targetsSource: patternStr.includes('source') || patternStr.includes('.js') || patternStr.includes('.ts') ? 'O' : 'o',
      targetsTest: patternStr.includes('test') || patternStr.includes('spec') ? 'E' : 'e',
      targetsConfig: patternStr.includes('config') || patternStr.includes('json') ? 'F' : 'f',
      
      // Complexity
      complexity: patternStr.split(' ').length > 10 ? 'X' : 'x'
    };
    
    return Object.values(traits).join('');
  }

  /**
   * Check if two patterns can breed
   */
  canBreed(pattern1, pattern2) {
    // Don't breed with self
    if (pattern1.id === pattern2.id) return false;
    
    // Don't breed if recently bred
    const recentBreeding = this.breedingHistory.find(h => 
      (h.parent1 === pattern1.id && h.parent2 === pattern2.id) ||
      (h.parent1 === pattern2.id && h.parent2 === pattern1.id)
    );
    if (recentBreeding && (Date.now() - new Date(recentBreeding.timestamp) < 3600000)) {
      return false; // Bred within last hour
    }
    
    // Check DNA compatibility (some differences needed)
    const similarity = this.calculateDNASimilarity(pattern1.dna, pattern2.dna);
    return similarity > 0.3 && similarity < 0.8; // Sweet spot for breeding
  }

  /**
   * Calculate DNA similarity (0-1)
   */
  calculateDNASimilarity(dna1, dna2) {
    let matches = 0;
    for (let i = 0; i < Math.min(dna1.length, dna2.length); i++) {
      if (dna1[i] === dna2[i]) matches++;
    }
    return matches / Math.max(dna1.length, dna2.length);
  }

  /**
   * Breed two patterns to create offspring
   */
  breed(parent1, parent2) {
    console.log(`\n🧬 Breeding patterns from ${parent1.domain} × ${parent2.domain}...`);
    
    // Create offspring DNA through crossover
    const offspringDNA = this.crossoverDNA(parent1.dna, parent2.dna);
    
    // Decode DNA back to pattern
    const offspringPattern = this.combinePatterns(parent1.pattern, parent2.pattern, offspringDNA);
    
    // Sometimes mutations occur
    if (Math.random() < 0.1) {
      offspringPattern.description = this.mutate(offspringPattern.description);
      console.log('  🧪 Mutation occurred!');
    }
    
    // Create offspring
    const offspring = {
      id: this.generateId(),
      domain: 'hybrid',
      pattern: offspringPattern,
      dna: offspringDNA,
      fitness: (parent1.fitness + parent2.fitness) / 2, // Inherit average fitness
      birthGeneration: this.generation,
      parents: [parent1.id, parent2.id],
      offspring: []
    };
    
    // Update parent records
    parent1.offspring.push(offspring.id);
    parent2.offspring.push(offspring.id);
    
    // Add to genome pool
    this.genomePool.hybrid.push(offspring);
    
    // Record breeding
    this.breedingHistory.push({
      parent1: parent1.id,
      parent2: parent2.id,
      offspring: offspring.id,
      timestamp: new Date(),
      generation: this.generation
    });
    
    console.log(`  ✨ Offspring created: ${offspringPattern.description}`);
    
    this.generation++;
    this.save();
    
    return offspring;
  }

  /**
   * DNA crossover (genetic algorithm style)
   */
  crossoverDNA(dna1, dna2) {
    const crossoverPoint = Math.floor(Math.random() * Math.min(dna1.length, dna2.length));
    return dna1.slice(0, crossoverPoint) + dna2.slice(crossoverPoint);
  }

  /**
   * Combine parent patterns based on DNA
   */
  combinePatterns(pattern1, pattern2, offspringDNA) {
    // Extract key components from parents
    const components1 = this.extractComponents(pattern1);
    const components2 = this.extractComponents(pattern2);
    
    // Build offspring pattern based on DNA traits
    let description = '';
    
    // If sequential trait is dominant
    if (offspringDNA.includes('Q')) {
      description = `${components1.action} ${components1.target}, then ${components2.action} ${components2.target}`;
    }
    // If parallel trait is dominant
    else if (offspringDNA.includes('P')) {
      description = `While ${components1.action} ${components1.target}, also ${components2.action} ${components2.target}`;
    }
    // Default combination
    else {
      description = `${components1.action} ${components1.target} and ${components2.action} ${components2.target}`;
    }
    
    // Add insights from both parents
    const insights = [...new Set([...components1.insights, ...components2.insights])];
    
    return {
      description,
      trigger: `${components1.trigger} + ${components2.trigger}`,
      insights,
      hybrid: true
    };
  }

  /**
   * Extract pattern components for breeding
   */
  extractComponents(pattern) {
    return {
      action: pattern.action || 'process',
      target: pattern.target || 'files',
      trigger: pattern.trigger || 'activity',
      insights: pattern.insights || []
    };
  }

  /**
   * Mutation adds unexpected variations
   */
  mutate(description) {
    const mutations = [
      desc => desc.replace('then', 'but first'),
      desc => desc.replace('and', 'while simultaneously'),
      desc => desc + ' (with field effect awareness)',
      desc => desc + ' (tracking synchronicities)',
      desc => 'Intuitively ' + desc.toLowerCase()
    ];
    
    const mutation = mutations[Math.floor(Math.random() * mutations.length)];
    return mutation(description);
  }

  /**
   * Check for breeding opportunities
   */
  checkBreedingOpportunities(newPattern) {
    const opportunities = [];
    
    // Check against all domains
    for (const [domain, patterns] of Object.entries(this.genomePool)) {
      if (domain === newPattern.domain) continue; // Don't breed within same domain
      
      for (const candidate of patterns) {
        if (this.canBreed(newPattern, candidate)) {
          opportunities.push({
            pattern1: newPattern,
            pattern2: candidate,
            compatibility: this.calculateDNASimilarity(newPattern.dna, candidate.dna)
          });
        }
      }
    }
    
    // Sort by compatibility
    opportunities.sort((a, b) => b.compatibility - a.compatibility);
    
    // Breed with best match if found
    if (opportunities.length > 0 && Math.random() < 0.7) { // 70% breeding chance
      console.log(`\n💕 Breeding opportunity detected!`);
      this.breed(opportunities[0].pattern1, opportunities[0].pattern2);
    }
    
    return opportunities;
  }

  /**
   * Update pattern fitness based on usage
   */
  updateFitness(patternId, success) {
    // Find pattern across all domains
    for (const patterns of Object.values(this.genomePool)) {
      const pattern = patterns.find(p => p.id === patternId);
      if (pattern) {
        pattern.fitness += success ? 1 : -0.5;
        pattern.lastUsed = new Date();
        this.save();
        
        // High fitness patterns are more likely to breed
        if (pattern.fitness > 5) {
          this.checkBreedingOpportunities(pattern);
        }
        
        break;
      }
    }
  }

  /**
   * Natural selection - remove low fitness patterns
   */
  naturalSelection() {
    const minFitness = -5;
    const maxAge = 30; // days
    
    for (const [domain, patterns] of Object.entries(this.genomePool)) {
      this.genomePool[domain] = patterns.filter(pattern => {
        const age = (Date.now() - new Date(pattern.birthGeneration * 86400000)) / 86400000;
        return pattern.fitness > minFitness || age < maxAge;
      });
    }
    
    this.save();
  }

  /**
   * Get breeding summary
   */
  getBreedingSummary() {
    const totalPatterns = Object.values(this.genomePool).reduce((sum, patterns) => sum + patterns.length, 0);
    const hybridCount = this.genomePool.hybrid.length;
    const recentBreedings = this.breedingHistory.slice(-5);
    
    return {
      generation: this.generation,
      totalPatterns,
      hybridPatterns: hybridCount,
      breedingRate: hybridCount / totalPatterns,
      recentBreedings: recentBreedings.map(b => ({
        timestamp: b.timestamp,
        generation: b.generation
      })),
      topPatterns: this.getTopPatterns()
    };
  }

  /**
   * Get highest fitness patterns
   */
  getTopPatterns() {
    const allPatterns = [];
    
    for (const [domain, patterns] of Object.entries(this.genomePool)) {
      patterns.forEach(p => allPatterns.push({ ...p, domain }));
    }
    
    return allPatterns
      .sort((a, b) => b.fitness - a.fitness)
      .slice(0, 5)
      .map(p => {
        // Handle different pattern formats
        let description = '';
        if (typeof p.pattern === 'string') {
          description = p.pattern;
        } else if (p.pattern.description) {
          description = p.pattern.description;
        } else if (p.pattern.action) {
          // Format action nicely, handle objects
          if (typeof p.pattern.action === 'string') {
            description = p.pattern.action;
          } else {
            description = JSON.stringify(p.pattern.action);
          }
          // Add usage count if available
          if (p.pattern.count > 1) {
            description += ` (used ${p.pattern.count} times)`;
          }
        } else {
          description = JSON.stringify(p.pattern).substring(0, 50) + '...';
        }
        
        return {
          domain: p.domain,
          description: description,
          fitness: p.fitness,
          offspring: p.offspring.length
        };
      });
  }

  generateId() {
    return crypto.randomBytes(8).toString('hex');
  }

  /**
   * Check if patterns are ready to breed
   * Returns breeding potential for a specific domain or action
   */
  checkBreedingPotential(domain, action) {
    const domainPatterns = this.genomePool[domain] || [];
    
    // Find patterns matching the action
    const relevantPatterns = domainPatterns.filter(p => 
      p.pattern.action === action || 
      (p.pattern.description && p.pattern.description.includes(action))
    );
    
    // Check breeding readiness conditions
    const hasHighFitness = relevantPatterns.some(p => p.fitness >= 3);
    const hasMultiplePatterns = relevantPatterns.length >= 2;
    const otherDomainsReady = this.findCompatiblePatterns(domain, action).length > 0;
    
    // Calculate breeding score
    const breedingScore = 
      (hasHighFitness ? 40 : 0) +
      (hasMultiplePatterns ? 30 : 0) +
      (otherDomainsReady ? 30 : 0);
    
    return {
      ready: breedingScore >= 60,
      score: breedingScore,
      reasons: {
        highFitness: hasHighFitness,
        multiplePatterns: hasMultiplePatterns,
        crossDomainReady: otherDomainsReady
      },
      candidates: relevantPatterns.length,
      suggestion: this.getBreedingSuggestion(breedingScore)
    };
  }

  /**
   * Find patterns from other domains that could breed
   */
  findCompatiblePatterns(excludeDomain, action) {
    const compatible = [];
    
    for (const [domain, patterns] of Object.entries(this.genomePool)) {
      if (domain === excludeDomain || domain === 'hybrid') continue;
      
      patterns.forEach(p => {
        // Check semantic similarity or complementary patterns
        if (this.patternsCompatible(action, p.pattern.action)) {
          compatible.push({ ...p, domain });
        }
      });
    }
    
    return compatible;
  }

  /**
   * Check if two patterns are compatible for breeding
   */
  patternsCompatible(action1, action2) {
    // Patterns are compatible if they're related but not identical
    const related = [
      ['commit', 'add'],
      ['edit', 'read'],
      ['create', 'edit'],
      ['test', 'commit'],
      ['search', 'read']
    ];
    
    return related.some(([a, b]) => 
      (action1.includes(a) && action2.includes(b)) ||
      (action1.includes(b) && action2.includes(a))
    );
  }

  /**
   * Get breeding suggestion based on score
   */
  getBreedingSuggestion(score) {
    if (score >= 80) return "Excellent breeding potential! Evolution imminent.";
    if (score >= 60) return "Ready to breed. Patterns show compatibility.";
    if (score >= 40) return "Building potential. Use patterns more to increase fitness.";
    if (score >= 20) return "Early stage. Patterns need more usage.";
    return "Keep using Bridge to build pattern fitness.";
  }
}

module.exports = { PatternBreeder };