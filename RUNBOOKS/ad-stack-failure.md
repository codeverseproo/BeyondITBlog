# Ad Stack / GPT Integration Failure Runbook

## 1. Alert Configuration

| Alert Name | Severity | Threshold | Response Time |
|------------|----------|-----------|---------------|
| `AdAPIHealthCheckFailed` | Critical | 3 consecutive failures (30s interval) | 5 minutes |
| `GPTAPIRateLimitHit` | Warning | Rate limit response received | 10 minutes |
| `GPTAPICredentialsInvalid` | Critical | 401/403 from OpenAI API | 5 minutes |
| `AdRecommendationLatencyHigh` | Warning | >3s response time for 5 minutes | 15 minutes |
| `GPTTokenUsageHigh` | Warning | >80% of daily token limit | 30 minutes |
| `AdAPI5xxErrorRate` | Critical | >5% 5xx errors over 2 minutes | 5 minutes |
| `GPTQuotaExceeded` | Critical | Token quota exhausted | Immediate |

---

## 2. Symptoms Checklist

### User-Reported Symptoms
- [ ] Ad recommendations not appearing
- [ ] "Failed to load recommendations" error message
- [ ] Slow page load when ads/predictions should display
- [ ] Generic fallback content instead of personalized content
- [ ] Admin dashboard shows GPT integration errors

### System-Reported Symptoms
- [ ] `/api/ad-recommendations` returning errors
- [ ] OpenAI API timeout or 429 rate limit
- [ ] Invalid API key error from GPT
- [ ] Token usage alerts triggered
- [ ] High latency on recommendation requests

### Quick Verification
```bash
# Check ad recommendation endpoint
curl -s -o /dev/null -w "%{http_code}" https://your-domain.com/api/ad-recommendations

# Test GPT integration directly
curl -s https://your-domain.com/api/ad-recommendations/health

# Check recent errors
scalingo -a your-app-name logs --num 200 | grep -iE "gpt|openai|ad-|recommendation"
```

---

## 3. Diagnosis Steps

### Step 1: Check Ad API Health

```bash
# Full health check
curl -v https://your-domain.com/api/ad-recommendations/health

# Expected response: {"status":"ok","gpt":"connected"}
```

### Step 2: Test GPT Integration

```bash
# Direct GPT API test
curl -s -X POST https://your-domain.com/api/ad-recommendations/test \
  -H "Content-Type: application/json" \
  -d '{"query": "test recommendation"}'

# Check for GPT-specific errors
scalingo -a your-app-name logs --num 500 | grep -iE "openai|gpt-|chatgpt"
```

### Step 3: Check API Credentials

```bash
# Verify GPT API key is set
scalingo -a your-app-name env | grep -iE "OPENAI_API_KEY|GPT_API_KEY"

# Check if key is valid (look for auth errors)
scalingo -a your-app-name logs --num 500 | grep -iE "401|403|unauthorized|invalid.*key"
```

### Step 4: Check Rate Limits and Quotas

```bash
# Search for rate limit errors
scalingo -a your-app-name logs --num 500 | grep -iE "429|rate limit|quota|too many"

# Check token usage if you have a monitoring endpoint
curl -s https://your-domain.com/api/gpt/usage

# Check OpenAI API status at https://status.openai.com
curl -s https://status.openai.com/api/v2/status.json | jq '.status'
```

### Step 5: Check Application Logs for GPT Errors

```bash
# Stream logs in real-time
scalingo -a your-app-name logs --follow | grep -iE "gpt|openai|ad"

# Search for specific error patterns
scalingo -a your-app-name logs --num 500 | grep -iE "error|timeout|failed|exception" | grep -iE "gpt|openai|recommendation"

# Check for retry attempts
scalingo -a your-app-name logs --num 500 | grep -iE "retry|attempt"
```

### Step 6: Check Network Connectivity to OpenAI

```bash
# From application container, test OpenAI connectivity
scalingo -a your-app-name run "curl -s https://api.openai.com/v1/models -H 'Authorization: Bearer $OPENAI_API_KEY' | jq '.data | length'"

# Check for DNS issues
scalingo -a your-app-name run "nslookup api.openai.com"
```

### Step 7: Check Fallback Mechanisms

```bash
# Verify fallback is working
scalingo -a your-app-name logs --num 200 | grep -iE "fallback|default.*recommendation"

# Check if fallback content is being served
curl -s https://your-domain.com/api/ad-recommendations?fallback=true
```

---

## 4. Resolution Procedures

### Option A: Refresh API Credentials

```bash
# Generate new API key from OpenAI dashboard
# https://platform.openai.com/api-keys

# Update environment variable
scalingo -a your-app-name env-set OPENAI_API_KEY="sk-..."

# Restart application to pick up new env
scalingo -a your-app-name restart

# Verify new key works
sleep 30 && curl -s https://your-domain.com/api/ad-recommendations/health
```

**When to use:** Invalid credentials, 401/403 errors, key rotation

---

### Option B: Handle Rate Limits

```bash
# Check current rate limit status
curl -s https://your-domain.com/api/gpt/rate-limit-status

# Implement exponential backoff (code change required)
# If immediate fix needed, reduce concurrent requests

# Temporary: Disable non-essential GPT features
scalingo -a your-app-name env-set GPT_FEATURES_ENABLED="essential_only"
scalingo -a your-app-name restart

# Monitor until rate limit window resets
scalingo -a your-app-name logs --follow | grep -iE "429|rate limit"
```

**When to use:** Rate limiting (429), "Too Many Requests" errors

---

### Option C: Switch to Fallback Mode

```bash
# Enable fallback mode (serve cached/default recommendations)
scalingo -a your-app-name env-set AD_FALLBACK_MODE="true"
scalingo -a your-app-name restart

# Monitor fallback serving
scalingo -a your-app-name logs --follow | grep -iE "fallback|default"

# When ready to re-enable GPT
scalingo -a your-app-name env-unset AD_FALLBACK_MODE
scalingo -a your-app-name restart
```

**When to use:** Extended GPT outage, quota exhausted, persistent API issues

---

### Option D: Reduce Token Usage

```bash
# Check current token usage
curl -s https://your-domain.com/api/gpt/usage

# Enable token conservation mode
scalingo -a your-app-name env-set GPT_TOKEN_SAVING_MODE="true"
scalingo -a your-app-name restart

# This typically:
# - Uses cheaper/faster models for non-critical requests
# - Implements more aggressive caching
# - Reduces prompt length
```

**When to use:** Approaching token limit, cost concerns, quota management

---

### Option E: Clear Recommendation Cache

```bash
# If stale recommendations due to cache issue
scalingo -a your-app-name run "npm run cache:clear:recommendations"

# Or via Redis if using
scalingo -a your-app-name redis-cli KEYS "ad-recommendation:*" | xargs redis-cli DEL
```

**When to use:** Stale recommendations, cache corruption, testing new prompts

---

### Option F: Switch GPT Model

```bash
# Switch to backup model if primary is having issues
scalingo -a your-app-name env-set GPT_MODEL="gpt-3.5-turbo"
scalingo -a your-app-name restart

# Or use Azure OpenAI backup if available
scalingo -a your-app-name env-set OPENAI_PROVIDER="azure"
scalingo -a your-app-name restart

# Verify model switch
curl -s https://your-domain.com/api/ad-recommendations/health | jq '.model'
```

**When to use:** Specific model issues, regional outages, cost management

---

### Option G: Handle OpenAI Service Outage

```bash
# Check OpenAI status
curl -s https://status.openai.com/api/v2/status.json

# If outage confirmed, enable degraded mode
scalingo -a your-app-name env-set GPT_SERVICE_MODE="degraded"
scalingo -a your-app-name restart

# Notify stakeholders of degraded experience
# Use fallback recommendations only
```

**When to use:** OpenAI platform outage (check status.openai.com)

---

## 5. Rollback Procedure

### Check Current Configuration

```bash
# Check current GPT configuration
scalingo -a your-app-name env | grep -iE "GPT_|OPENAI_|AD_"

# Check current deployment
scalingo -a your-app-name info
```

### Revert Environment Variable Changes

```bash
# Revert to previous model
scalingo -a your-app-name env-set GPT_MODEL="gpt-4"

# Disable fallback mode
scalingo -a your-app-name env-unset AD_FALLBACK_MODE

# Restore original provider
scalingo -a your-app-name env-set OPENAI_PROVIDER="openai"

# Restart to apply
scalingo -a your-app-name restart
```

### Code Rollback if Needed

```bash
# Find last stable deployment
scalingo -a your-app-name deployments | head -10

# Rollback to previous deployment
scalingo -a your-app-name rollback <deployment-id>

# Or revert specific commit
git log --oneline -10 --all -- src/lib/gpt/
git revert <commit-hash> --no-edit
git push origin master
```

### Verify Rollback

```bash
# Test ad recommendations after rollback
sleep 60 && curl -s https://your-domain.com/api/ad-recommendations/health

# Run integration tests
scalingo -a your-app-name run "npm run test:gpt-integration"

# Monitor for errors
scalingo -a your-app-name logs --follow | grep -iE "error|failed|gpt"
```

---

## 6. Post-Incident Requirements

### Immediate Actions (Within 1 Hour)

- [ ] Confirm ad recommendations are working
- [ ] Verify GPT API connectivity restored
- [ ] Check token usage didn't spike abnormally
- [ ] Notify stakeholders of resolution
- [ ] Capture logs, errors, and metrics
- [ ] Document timeline of events

### Postmortem (Within 48 Hours)

#### Required Documentation

Create a postmortem document at `POSTMORTEMS/YYYY-MM-DD-ad-stack-failure.md`:

```markdown
# Postmortem: Ad Stack / GPT Failure - YYYY-MM-DD

## Summary
- **Duration:** Start time - End time
- **Impact:** User-facing impact (e.g., "20% of users saw fallback recommendations")
- **Severity:** Critical/High/Medium
- **Resolved by:** Team member(s)

## Timeline
| Time | Event | Action Taken |
|------|-------|--------------|
| HH:MM | Alert triggered | ... |
| HH:MM | Diagnosis began | ... |
| HH:MM | Fallback enabled | ... |

## Root Cause
Detailed explanation of what caused the failure.

Examples:
- OpenAI API rate limit due to unexpected traffic spike
- Invalid API key after key rotation
- Timeout due to network latency to OpenAI
- Model-specific issue with GPT-4

## Contributing Factors
- Insufficient rate limit handling
- Missing alerting on token usage
- Lack of circuit breaker pattern
- Third-party dependency (OpenAI)

## Resolution
Steps taken to resolve the issue.

## Action Items
| Action | Owner | Due Date | Status |
|--------|-------|----------|--------|
| Implement circuit breaker | @name | YYYY-MM-DD | Open |
| Add token usage alerting | @name | YYYY-MM-DD | Open |
| Update retry logic | @name | YYYY-MM-DD | Open |

## Lessons Learned
- What went well? (e.g., "Fallback mechanism worked as expected")
- What could be improved? (e.g., "Earlier alerting on rate limits")
- Where did we have gaps? (e.g., "No automated failover to backup model")
```

### Action Items to Consider

1. **Update this runbook** with any new diagnosis/resolution steps
2. **Implement circuit breaker** pattern for GPT calls
3. **Add proactive token usage monitoring** with alerts at 50%, 75%, 90%
4. **Review caching strategy** to reduce GPT dependency
5. **Add backup OpenAI provider** or alternative model configuration
6. **Improve error handling** with specific error codes
7. **Add request retry with jitter** to handle transient failures

### Cost Impact Review

After quota-related incidents:

```bash
# Analyze token usage during incident
curl -s https://your-domain.com/api/gpt/usage?date=YYYY-MM-DD

# Review any cost spikes
# Check OpenAI dashboard: https://platform.openai.com/usage
```

### Review Meeting

Schedule post-incident review meeting within 5 business days:
- Walk through timeline
- Discuss root cause and third-party dependency
- Review action items
- Assign owners to improvements
- Discuss cost implications if applicable

---

## Monitoring & Prevention

### Proactive Checks

```bash
# Monitor token usage daily
scalingo -a your-app-name run "npm run gpt:usage-report"

# Check rate limit health
curl -s https://your-domain.com/api/gpt/rate-limit-status | jq '.'

# Test recommendation endpoint
curl -s https://your-domain.com/api/ad-recommendations/health
```

### Recommended Alerts (Add if missing)

```yaml
# Alert configuration template
- name: GPTTokenUsageWarning
  condition: daily_token_usage > 80% of limit
  severity: warning

- name: GPTTokenUsageCritical
  condition: daily_token_usage > 95% of limit
  severity: critical

- name: AdAPIErrorRate
  condition: error_rate > 1% over 5 minutes
  severity: warning

- name: GPTResponseLatency
  condition: p95_latency > 5s for 10 minutes
  severity: warning
```

---

## Additional Resources

- [OpenAI API Documentation](https://platform.openai.com/docs/api-reference)
- [OpenAI Status Page](https://status.openai.com)
- [OpenAI Rate Limits](https://platform.openai.com/docs/guides/rate-limits)
- [OpenAI Best Practices](https://platform.openai.com/docs/guides/production-best-practices)
- Internal Slack: #incident-response, #ad-tech

---

## Emergency Contacts

| Role | Contact | Escalation |
|------|---------|------------|
| On-call Engineer | @oncall | Primary |
| Backend Lead | @backend-lead | After 15 min |
| Engineering Manager | @eng-manager | After 30 min |
| Finance (token costs) | @finance | Quota issues |
