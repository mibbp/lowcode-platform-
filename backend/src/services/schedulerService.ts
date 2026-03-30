import * as cron from 'node-cron';
import { PrismaClient } from '@prisma/client';
import vm from 'vm';

const prisma = new PrismaClient();

// In-memory registry of running jobs
const activeJobs = new Map<string, cron.ScheduledTask>();

export const initScheduler = async () => {
  console.log('[Scheduler] Initializing cron jobs from Database...');
  
  // Clean up any previously running jobs during hot-reloads
  activeJobs.forEach(job => job.stop());
  activeJobs.clear();

  try {
    const activeTasks = await prisma.scheduledTask.findMany({
      where: { isActive: true }
    });

    for (const task of activeTasks) {
      scheduleTask(task.id, task.cron, task.scriptCode, task.name);
    }

    console.log(`[Scheduler] Successfully initialized ${activeTasks.length} active jobs.`);
  } catch (err) {
    console.error('[Scheduler] Initialization failed', err);
  }
};

export const scheduleTask = (taskId: string, cronExpr: string, scriptCode: string, name: string) => {
  // Validate cron
  if (!cron.validate(cronExpr)) {
    console.error(`[Scheduler] Invalid cron expression for task ${taskId}: ${cronExpr}`);
    return false;
  }

  // If already exists, stop and replace it
  const existingJob = activeJobs.get(taskId);
  if (existingJob) {
    existingJob.stop();
  }

  console.log(`[Scheduler] Setting up Job: ${name} [${cronExpr}]`);

  const job = cron.schedule(cronExpr, async () => {
    console.log(`[Scheduler] Executing Task: ${name} (${taskId})`);
    const startTime = Date.now();
    let status = 'SUCCESS';
    let output = '';

    try {
      // Create a Sandbox for safe execution
      const sandbox = {
        console: {
          log: (...args: any[]) => { output += args.join(' ') + '\n'; },
          error: (...args: any[]) => { output += 'ERROR: ' + args.join(' ') + '\n'; },
          warn: (...args: any[]) => { output += 'WARN: ' + args.join(' ') + '\n'; }
        },
        setTimeout,
        Math,
        Date,
        JSON
      };
      
      vm.createContext(sandbox); // Contextify the sandbox
      const script = new vm.Script(scriptCode);
      script.runInContext(sandbox, { timeout: 5000 }); // strict 5s timeout
      
      if (!output) {
        output = 'Task executed successfully without returning explicit logs.';
      }
    } catch (err: any) {
      status = 'ERROR';
      output += '\nRUNTIME EXCEPTION: ' + err.message;
    }

    // Write Log to DB
    try {
      await prisma.taskLog.create({
        data: {
          taskId,
          status,
          output,
          executedAt: new Date()
        }
      });
      console.log(`[Scheduler] Task finished in ${Date.now() - startTime}ms [${status}]`);
    } catch(dbErr) {
      console.error(`[Scheduler] Failed to write logs to DB for task ${taskId}`, dbErr);
    }
  });

  activeJobs.set(taskId, job);
  return true;
};

export const stopTask = (taskId: string) => {
  const job = activeJobs.get(taskId);
  if (job) {
    job.stop();
    activeJobs.delete(taskId);
    console.log(`[Scheduler] Stopped task: ${taskId}`);
  }
};
