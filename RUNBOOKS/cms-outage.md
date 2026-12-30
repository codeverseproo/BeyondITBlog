# Payload CMS Outage Runbook

## 1. Alert Configuration

| Alert Name | Severity | Threshold | Response Time |
|------------|----------|-----------|---------------|
| `CMSHealthCheckFailed` | Critical | 3 consecutive failures (30s interval) | 5 minutes |
| `CMSResponseTimeHigh` | Warning | >2s response time for 5 minutes | 15 minutes |
| `CMSDatabaseConnectionFailed` | Critical | Connection pool exhausted or timeout | 5 minutes |
| `CMSMemoryUsageHigh` | Warning | >85% memory for 5 minutes | 15 minutes |
| `CMS5xxErrorRate` | Critical | >5% 5xx errors over 2 minutes | 5 minutes |

---

## 2. Symptoms Checklist

### User-Reported Symptoms
- [ ] Website shows "Service Unavailable" (503)
- [ ] Content management dashboard inaccessible
- [ ] API endpoints returning timeouts or errors
- [ ] Admin panel login failures
- [ ] Static pages not updating after content changes

### System-Reported Symptoms
- [ ] Health check endpoint `/api/health` failing
- [ ] PostgreSQL connection pool exhausted
- [ ] High memory/CPU on CMS container
- [ ] 5xx error rate spike in logs
- [ ] Payload CMS process crashed/restarted

### Quick Verification
```bash
# Check CMS health endpoint
curl -s -o /dev/null -w "%{http_code}" https://your-domain.com/api/health

# Check database connectivity
scalingo -a your-app-name pg-status

# Check recent logs
scalingo -a your-app-name logs --num 200 | grep -i error
```

---

## 3. Diagnosis Steps

### Step 1: Check CMS Health Status

```bash
# Full health check
curl -v https://your-domain.com/api/health

# Expected response: {"status":"ok","timestamp":"..."}
```

### Step 2: Check Application Logs

```bash
# Stream logs in real-time
scalingo -a your-app-name logs --follow

# Search for specific errors
scalingo -a your-app-name logs --num 500 | grep -iE "error|fatal|crash|timeout|payload"

# Check for database errors
scalingo -a your-app-name logs --num 500 | grep -iE "postgres|database|connection|pool"
```

### Step 3: Check Environment Variables

```bash
# List all environment variables
scalingo -a your-app-name env

# Critical variables to verify:
# - DATABASE_URL (PostgreSQL connection string)
# - PAYLOAD_SECRET (CMS encryption key)
# - NODE_ENV (should be 'production')
# - PORT (should match container port)
```

### Step 4: Check Database Status

```bash
# PostgreSQL status
scalingo -a your-app-name pg-status

# Database connections
scalingo -a your-app-name pg-console -c "SELECT count(*) FROM pg_stat_activity WHERE datname = current_database();"

# Check for blocked queries
scalingo -a your-app-name pg-console -c "SELECT pid, state, query_start, query FROM pg_stat_activity WHERE state != 'idle';"
```

### Step 5: Check Container Status

```bash
# List containers and their status
scalingo -a your-app-name containers

# Check resource usage
scalingo -a your-app-name stats

# Check for recent restarts
scalingo -a your-app-name logs --num 100 | grep -i "restarting\|crashed\|exit"
```

### Step 6: Check Payload CMS Process

```bash
# Check if Payload is responding
curl -s https://your-domain.com/api/globals/settings

# Check admin panel
curl -s -o /dev/null -w "%{http_code}" https://your-domain.com/admin
```

---

## 4. Resolution Procedures

### Option A: Restart Application (Quick Fix)

```bash
# Restart all containers
scalingo -a your-app-name restart

# Wait for health check
sleep 30 && curl https://your-domain.com/api/health

# If using specific container type
scalingo -a your-app-name restart --container-type web
```

**When to use:** Temporary glitches, process hang, memory leak

---

### Option B: Database Connection Pool Reset

```bash
# Check connection pool status
scalingo -a your-app-name pg-console -c "SELECT count(*) FROM pg_stat_activity;"

# Terminate idle connections
scalingo -a your-app-name pg-console -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE state = 'idle' AND pid <> pg_backend_pid();"

# Restart application to reset pool
scalingo -a your-app-name restart
```

**When to use:** "Connection pool exhausted" error, too many idle connections

---

### Option C: Scale Up Resources

```bash
# Check current container size
scalingo -a your-app-name containers

# Scale to larger container
scalingo -a your-app-name scale web:1:S

# Or add more containers
scalingo -a your-app-name scale web:2

# Monitor after scaling
scalingo -a your-app-name stats --follow
```

**When to use:** Memory pressure, CPU throttling, persistent performance issues

---

### Option D: Clear Application Cache

```bash
# If using Redis cache
scalingo -a your-app-name redis-cli FLUSHDB

# Restart to clear in-memory cache
scalingo -a your-app-name restart
```

**When to use:** Stale content displayed, cache corruption

---

### Option E: Database Issue Resolution

```bash
# Restart database
scalingo -a your-app-name pg-restart

# If database is in maintenance mode, wait
scalingo -a your-app-name pg-status

# Check database logs
scalingo -a your-app-name logs --num 200 | grep -i postgres
```

**When to use:** Database unresponsive, maintenance mode, connection failures

---

### Option F: Configuration Issue Fix

```bash
# Check for missing/invalid env vars
scalingo -a your-app-name env | grep -E "DATABASE_URL|PAYLOAD_SECRET|NODE_ENV"

# If DATABASE_URL is empty, re-link database
scalingo -a your-app-name addons

# Re-link if needed
scalingo -a your-app-name addons-link <addon-id>
```

**When to use:** Missing environment variables, configuration errors after deployment

---

## 5. Rollback Procedure

### Check Current Deployment Status

```bash
# List recent deployments
scalingo -a your-app-name deployments

# Check current commit
scalingo -a your-app-name info
```

### Rollback to Previous Version

```bash
# Find the last stable deployment ID
scalingo -a your-app-name deployments | head -10

# Rollback to specific deployment
scalingo -a your-app-name rollback <deployment-id>

# Or rollback to previous commit
git log --oneline -5
git revert HEAD --no-edit
git push origin master
```

### Verify Rollback Success

```bash
# Check health after rollback
sleep 60 && curl -v https://your-domain.com/api/health

# Monitor logs
scalingo -a your-app-name logs --follow
```

### Database Migration Rollback

```bash
# If new deployment included DB migration, rollback migration
scalingo -a your-app-name run "npm run payload migrate:down"

# Or manually revert via pg-console if needed
scalingo -a your-app-name pg-console
```

**Important:** Document the specific commit or deployment ID you rolled back from for postmortem.

---

## 6. Post-Incident Requirements

### Immediate Actions (Within 1 Hour)

- [ ] Confirm service restoration via health check
- [ ] Notify stakeholders of resolution
- [ ] Capture relevant logs and metrics
- [ ] Save timeline of events

### Postmortem (Within 48 Hours)

#### Required Documentation

Create a postmortem document at `POSTMORTEMS/YYYY-MM-DD-cms-outage.md`:

```markdown
# Postmortem: CMS Outage - YYYY-MM-DD

## Summary
- **Duration:** Start time - End time
- **Impact:** User-facing impact description
- **Severity:** Critical/High/Medium
- **Resolved by:** Team member(s)

## Timeline
| Time | Event | Action Taken |
|------|-------|--------------|
| HH:MM | Alert triggered | ... |
| HH:MM | Diagnosis began | ... |

## Root Cause
Detailed explanation of what caused the outage.

## Contributing Factors
- Factor 1
- Factor 2

## Resolution
Steps taken to resolve the issue.

## Action Items
| Action | Owner | Due Date | Status |
|--------|-------|----------|--------|
| Improve alerting | @name | YYYY-MM-DD | Open |
| Update this runbook | @name | YYYY-MM-DD | Open |

## Lessons Learned
- What went well?
- What could be improved?
- Where did we have gaps?
```

### Action Items to Consider

1. **Update this runbook** if new diagnosis/resolution steps discovered
2. **Improve monitoring** if alert was delayed or missing
3. **Add automated remediation** for repeatable fixes
4. **Review scaling policies** if capacity was the issue
5. **Database maintenance** if query performance was problematic

### Review Meeting

Schedule post-incident review meeting within 5 business days:
- Walk through timeline
- Discuss root cause
- Review action items
- Assign owners to improvements

---

## Additional Resources

- [Payload CMS Documentation](https://payloadcms.com/docs)
- [Scalingo Documentation](https://doc.scalingo.com)
- [PostgreSQL Troubleshooting](https://www.postgresql.org/docs/current/monitoring.html)
- Internal Slack: #incident-response

---

## Emergency Contacts

| Role | Contact | Escalation |
|------|---------|------------|
| On-call Engineer | @oncall | Primary |
| Backend Lead | @backend-lead | After 15 min |
| Engineering Manager | @eng-manager | After 30 min |
