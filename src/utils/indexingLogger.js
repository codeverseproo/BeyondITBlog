import fs from 'fs/promises';
import path from 'path';

class IndexingLogger {
  constructor() {
    this.logFile = path.join(process.cwd(), 'logs', 'indexing.log');
    this.ensureLogDirectory();
  }

  async ensureLogDirectory() {
    try {
      await fs.mkdir(path.dirname(this.logFile), { recursive: true });
    } catch (error) {
      console.error('Failed to create log directory:', error);
    }
  }

  async log(level, message, data = null) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      data
    };

    const logLine = JSON.stringify(logEntry) + '\n';

    try {
      await fs.appendFile(this.logFile, logLine);
      // Structured logging - console.log removed for production
      // console.log(`[${timestamp}] ${level.toUpperCase()}: ${message}`);
    } catch (error) {
      // Error logging to stderr is acceptable
      console.error('Failed to write to log file:', error);
    }
  }

  async info(message, data = null) {
    await this.log('info', message, data);
  }

  async error(message, data = null) {
    await this.log('error', message, data);
  }

  async success(message, data = null) {
    await this.log('success', message, data);
  }

  async getRecentLogs(lines = 100) {
    try {
      const logContent = await fs.readFile(this.logFile, 'utf-8');
      const logLines = logContent.trim().split('\n');
      const recentLines = logLines.slice(-lines);
      
      return recentLines.map(line => {
        try {
          return JSON.parse(line);
        } catch {
          return { timestamp: null, level: 'unknown', message: line, data: null };
        }
      });
    } catch (error) {
      console.error('Failed to read log file:', error);
      return [];
    }
  }
}

const indexingLogger = new IndexingLogger();
export default indexingLogger;
