# Phase 0: Prerequisites & Environment Setup

**Duration:** 1 day
**Goal:** Verify all tools, accounts, and permissions in place
**Prerequisites:** None (this IS the prerequisite phase)

---

## Step 0.1: Node.js & Package Manager Verification

### Objective
Ensure development environment meets minimum requirements for Payload CMS.

### Prerequisites
- Computer with admin access
- Internet connection
- Terminal access

### Prompt for Claude
```
Verify development environment meets Payload CMS requirements.

Use Bash tool to run each verification command. Report PASS or FAIL for each.

EXECUTION STEPS:

1. Check Node.js version (Payload requires 20+):
   ```bash
   node --version
   ```
   
   Expected output: v20.x.x or higher
   Action if FAIL: Install via nvm
   ```bash
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
   source ~/.zshrc
   nvm install 20
   nvm use 20
   nvm alias default 20
   ```

2. Check npm version:
   ```bash
   npm --version
   ```
   
   Expected output: 10.x.x or higher
   Action if FAIL: `npm install -g npm@latest`

3. Check pnpm (Payload recommended):
   ```bash
   pnpm --version
   ```
   
   Expected output: 8.x.x or 9.x.x
   Action if FAIL: `npm install -g pnpm`

4. Check Git:
   ```bash
   git --version
   ```
   
   Expected output: git version 2.x

5. Check available disk space:
   ```bash
   df -h . | awk 'NR==2 {print $4}'
   ```
   
   Expected output: > 10G

6. Check current directory:
   ```bash
   pwd
   ```
   
   Expected output: /Users/codeversepro/Documents/web/BeyondITBlog

7. Check current branch:
   ```bash
   git branch --show-current
   ```
   
   Expected output: master

VERIFICATION COMMAND:
```bash
echo "=== Environment Check ===" && \
node --version && \
npm --version && \
pnpm --version && \
git --version && \
df -h . | awk 'NR==2 {print "Disk free: "$4}' && \
pwd && \
git branch --show-current
```

If ANY check fails, STOP and fix before proceeding.

SUCCESS CRITERIA:
- [ ] Node.js 20+ installed
- [ ] npm 10+ installed
- [ ] pnpm installed
- [ ] Git 2.x installed
- [ ] > 10GB disk space available
- [ ] Correct project directory
- [ ] On master branch
```

### Verification Commands
```bash
#!/bin/bash
# Save as: scripts/verify/step-0.1.sh

echo "=== Step 0.1: Environment Verification ==="

errors=0

# Node.js
if node --version 2>/dev/null | grep -q "v2[0-9]"; then
    echo "✅ Node.js: $(node --version)"
else
    echo "❌ Node.js: Requires v20+"
    errors=$((errors + 1))
fi

# npm
if npm --version 2>/dev/null | grep -q "10\|11"; then
    echo "✅ npm: $(npm --version)"
else
    echo "⚠️ npm: $(npm --version) (upgrade recommended)"
fi

# pnpm
if pnpm --version 2>/dev/null; then
    echo "✅ pnpm: $(pnpm --version)"
else
    echo "❌ pnpm: Not installed"
    errors=$((errors + 1))
fi

# Git
if git --version 2>/dev/null; then
    echo "✅ Git: $(git --version | awk '{print $3}')"
else
    echo "❌ Git: Not installed"
    errors=$((errors + 1))
fi

# Disk space
disk_free=$(df -h . | awk 'NR==2 {print $4}')
echo "ℹ️  Disk free: $disk_free"

# Directory
if [[ "$(pwd)" == *"BeyondITBlog"* ]]; then
    echo "✅ Directory: $(pwd)"
else
    echo "❌ Directory: Wrong project"
    errors=$((errors + 1))
fi

# Branch
branch=$(git branch --show-current 2>/dev/null)
if [[ "$branch" == "master" || "$branch" == "main" ]]; then
    echo "✅ Branch: $branch"
else
    echo "⚠️ Branch: $branch (should be master/main)"
fi

echo ""
if [ $errors -eq 0 ]; then
    echo "✅ Step 0.1 PASSED"
    exit 0
else
    echo "❌ Step 0.1 FAILED ($errors errors)"
    exit 1
fi
```

### Success Criteria
- [ ] Node.js 20+ installed
- [ ] npm 10+ installed  
- [ ] pnpm 8+ installed
- [ ] Git 2.x installed
- [ ] > 10GB disk space
- [ ] In correct project directory
- [ ] On master branch

### Commit Checkpoint
```bash
# No code changes in this step - verification only
# Run after passing:
echo "✅ Step 0.1 complete - Environment verified"
```

### Health Audit
```bash
# Additional health checks
which node
which pnpm
which git

# Check Node can run
node -e "console.log('Node OK')"

# Check pnpm can run
pnpm --version
```

### Cleanup
```bash
# No cleanup needed for this step
```

---

## Step 0.2: Supabase Account & Project Setup

### Objective
Create Supabase project for Payload database and storage.

### Prerequisites
- Email account for Supabase signup
- Step 0.1 complete

### Manual Steps Required
1. Create Supabase account at https://supabase.com
2. Create new project
3. Save credentials securely

### Prompt for Claude
```
Set up Supabase project for Payload CMS backend.

This step requires MANUAL setup in browser + verification via CLI.

MANUAL STEPS (Complete these first):

1. Navigate to https://supabase.com
2. Sign up for free account (or login if existing)
3. Click "New Project"
4. Fill in project details:
   - Organization: (select or create)
   - Project name: beyonditblog-cms
   - Database password: [GENERATE and save to 1Password]
   - Region: Select closest to your users (e.g., EU-West-1, US-East-1)
   - Plan: Free

5. Wait for project creation (~2 minutes)

6. Once created, navigate to:
   Project Settings > Database

7. Copy these values and save to .env.local:

   CONNECTION STRING (URI format):
   - Look for "Connection string" section
   - Select "URI" format
   - Copy the connection string
   - Replace [YOUR-PASSWORD] with the database password you set
   - Save as: DATABASE_URL=postgresql://postgres:YOUR-PASSWORD@db.xxx.supabase.co:5432/postgres

   POOLING CONNECTION STRING (for serverless):
   - Look for "Connection pooling" section  
   - Copy the pooling connection string
   - Replace [YOUR-PASSWORD] with the database password
   - Save as: DATABASE_URL_POOLING=postgresql://postgres:YOUR-PASSWORD@aws-0-region.pooler.supabase.com:6543/postgres

8. Navigate to: Project Settings > API

   Copy these values:
   - Project URL: https://xxx.supabase.co → SUPABASE_URL
   - anon public key: eyJhbGci... → SUPABASE_ANON_KEY
   - service_role key: eyJhbGci... → SUPABASE_SERVICE_KEY

9. Navigate to: Storage

   Create new bucket:
   - Click "New bucket"
   - Name: blog-media
   - Public bucket: Yes (check)
   - Click "Create bucket"


VERIFICATION STEPS (After manual setup):

1. Check Supabase CLI installed:
   ```bash
   supabase --version
   ```
   
   If missing: `npm install -g supabase`

2. Login to Supabase CLI:
   ```bash
   supabase login
   ```
   
   Follow browser prompt to authenticate.

3. List projects (verifies connection):
   ```bash
   supabase projects list
   ```
   
   Expected: Shows beyonditblog-cms project

4. Test database connection:
   ```bash
   psql "$DATABASE_URL" -c "SELECT version();"
   ```
   
   Expected: Shows PostgreSQL version

5. Test API connection:
   ```bash
   curl -s "$SUPABASE_URL/rest/v1/" \
     -H "apikey: $SUPABASE_ANON_KEY" \
     -H "Authorization: Bearer $SUPABASE_ANON_KEY"
   ```
   
   Expected: Empty JSON array or table list

ENVIRONMENT FILE:

Create .env.local in project root:
```bash
cat > .env.local << 'EOF'
# Supabase Database
DATABASE_URL=postgresql://postgres:PASSWORD@db.xxx.supabase.co:5432/postgres
DATABASE_URL_POOLING=postgresql://postgres:PASSWORD@aws-0-region.pooler.supabase.com:6543/postgres

# Supabase API
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Payload
PAYLOAD_SECRET=GENERATE_THIS_NEXT_STEP

# Site
NEXT_PUBLIC_SITE_URL=http://localhost:3000
EOF
```

IMPORTANT:
- Replace all placeholder values with your actual credentials
- NEVER commit .env.local to git
- Add to .gitignore if not already present


VERIFICATION SCRIPT:

```bash
#!/bin/bash
# Save as: scripts/verify/step-0.2.sh

echo "=== Step 0.2: Supabase Verification ==="

errors=0

# Check .env.local exists
if [ -f ".env.local" ]; then
    echo "✅ .env.local exists"
else
    echo "❌ .env.local missing"
    errors=$((errors + 1))
fi

# Check required env vars
required_vars=("DATABASE_URL" "SUPABASE_URL" "SUPABASE_ANON_KEY" "SUPABASE_SERVICE_KEY")
for var in "${required_vars[@]}"; do
    if [ -n "${!var}" ]; then
        echo "✅ $var set"
    else
        echo "❌ $var missing"
        errors=$((errors + 1))
    fi
done

# Test database connection
echo "Testing database connection..."
if psql "$DATABASE_URL" -c "SELECT 1;" -q 2>/dev/null; then
    echo "✅ Database connected"
else
    echo "❌ Database connection failed"
    errors=$((errors + 1))
fi

# Test Supabase API
echo "Testing Supabase API..."
response=$(curl -s -o /dev/null -w "%{http_code}" "$SUPABASE_URL/rest/v1/" \
  -H "apikey: $SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY")

if [ "$response" = "200" ]; then
    echo "✅ Supabase API accessible"
else
    echo "❌ Supabase API returned $response"
    errors=$((errors + 1))
fi

echo ""
if [ $errors -eq 0 ]; then
    echo "✅ Step 0.2 PASSED"
    exit 0
else
    echo "❌ Step 0.2 FAILED ($errors errors)"
    exit 1
fi
```

If verification fails:
- Check password doesn't have special characters needing escaping
- Verify DATABASE_URL format: postgresql://postgres:PASSWORD@HOST:5432/postgres
- Check IP allowlist in Supabase (default: all IPs allowed)
- Try with connection pooling URL instead
```

### Verification Commands
```bash
# Quick check
test -f .env.local && echo "✅ .env.local exists" || echo "❌ Missing .env.local"

# Source and verify
source .env.local
echo "DATABASE_URL: ${DATABASE_URL:0:30}..."
echo "SUPABASE_URL: $SUPABASE_URL"

# Test connection
psql "$DATABASE_URL" -c "SELECT current_database();" 2>/dev/null && echo "✅ DB Connected" || echo "❌ DB Failed"
```

### Success Criteria
- [ ] Supabase account created
- [ ] Project created (beyonditblog-cms)
- [ ] Database credentials saved to .env.local
- [ ] API keys saved to .env.local
- [ ] Connection tested successfully
- [ ] Storage bucket created (blog-media)

### Health Audit
```bash
# Check database details
psql "$DATABASE_URL" -c "SELECT version();" 2>/dev/null | head -3

# Check database exists
psql "$DATABASE_URL" -c "SELECT current_database();" 2>/dev/null

# Check user permissions
psql "$DATABASE_URL" -c "SELECT current_user, session_user;" 2>/dev/null

# Check Supabase project via CLI
supabase projects list 2>/dev/null | grep -q "beyonditblog" && echo "✅ Project visible" || echo "❌ Project not found"
```

### Troubleshooting

**Connection refused:**
```bash
# Check if Supabase project is paused (free tier pauses after inactivity)
# Go to https://supabase.com/dashboard and wake up the project
```

**SSL certificate error:**
```bash
# Add ?sslmode=no-verify to connection string
DATABASE_URL="postgresql://...?sslmode=no-verify"
```

**Authentication failed:**
```bash
# Verify password is correct and URL-encoded if has special chars
# Test in browser: Can you login to Supabase dashboard?
```

### Commit Checkpoint
```bash
# Add .env.local to .gitignore (should already be there)
grep -q ".env.local" .gitignore || echo ".env.local" >> .gitignore

# Update PROJECT STATUS file if exists
echo "✅ Step 0.2 complete - Supabase configured"
```

---

## Step 0.3: Vercel Account & Project Setup

### Objective
Verify Vercel deployment setup and domain configuration.

### Prerequisites
- Step 0.2 complete
- Vercel account
- GitHub repository access

### Prompt for Claude
```
Verify Vercel deployment configuration and domain setup.

MANUAL STEPS (If not already done):

1. Ensure you have a Vercel account at https://vercel.com
2. Ensure GitHub repository is connected to Vercel
3. Ensure domain beyondit.blog is configured


VERIFICATION STEPS:

1. Check Vercel CLI:
   ```bash
   vercel --version
   ```
   
   If missing: `npm install -g vercel`

2. Login to Vercel:
   ```bash
   vercel login
   ```
   
   Follow browser prompts to authenticate.

3. Link project (if not already linked):
   ```bash
   vercel link
   ```
   
   Options:
   - Link to existing project: BeyondITBlog (if exists)
   - Create new project if needed

4. Pull environment variables:
   ```bash
   vercel env pull .env.local
   ```
   
   This merges Vercel env vars with your local .env.local.

5. Verify domain configuration:
   ```bash
   vercel domains inspect beyondit.blog
   ```
   
   Expected: Shows domain info with verified status

6. Check current production deployment:
   ```bash
   vercel ls --prod
   ```
   
   Expected: Shows recent production deployment

7. Verify production site responds:
   ```bash
   curl -s -o /dev/null -w "%{http_code}" https://beyondit.blog
   ```
   
   Expected: 200


VERIFICATION SCRIPT:

```bash
#!/bin/bash
# Save as: scripts/verify/step-0.3.sh

echo "=== Step 0.3: Vercel Verification ==="

errors=0

# Check Vercel CLI
if command -v vercel &> /dev/null; then
    echo "✅ Vercel CLI: $(vercel --version)"
else
    echo "❌ Vercel CLI: Not installed"
    errors=$((errors + 1))
fi

# Check login status
if vercel whoami &> /dev/null; then
    echo "✅ Vercel: Logged in as $(vercel whoami)"
else
    echo "❌ Vercel: Not logged in"
    errors=$((errors + 1))
fi

# Check project link
if [ -f ".vercel/project.json" ]; then
    echo "✅ Project: Linked to Vercel"
else
    echo "⚠️ Project: Not linked (run 'vercel link')"
fi

# Check domain
domain_check=$(vercel domains inspect beyondit.blog 2>&1)
if echo "$domain_check" | grep -q "Invalid domain"; then
    echo "⚠️ Domain: beyondit.blog not configured"
else
    echo "✅ Domain: beyondit.blog configured"
fi

# Check production
prod_status=$(curl -s -o /dev/null -w "%{http_code}" https://beyondit.blog)
if [ "$prod_status" = "200" ]; then
    echo "✅ Production: Site responding ($prod_status)"
else
    echo "⚠️ Production: Returned $prod_status"
fi

echo ""
if [ $errors -eq 0 ]; then
    echo "✅ Step 0.3 PASSED"
    exit 0
else
    echo "❌ Step 0.3 FAILED ($errors errors)"
    exit 1
fi
```

If domain not configured:

1. Go to Vercel Dashboard > Your Project > Settings > Domains
2. Add domain: beyondit.blog
3. Add domain: www.beyondit.blog (redirect to root)
4. Update DNS records as shown in Vercel:
   - A record: 76.76.21.21 (for apex domain)
   - CNAME: cname.vercel-dns.com (for www)
5. Wait for DNS propagation (up to 48 hours, usually faster)
```

### Verification Commands
```bash
# Quick check
vercel whoami
vercel ls --prod | head -3

# Domain check
vercel domains ls | grep beyondit

# Production test
curl -I https://beyondit.blog 2>/dev/null | head -5
```

### Success Criteria
- [ ] Vercel CLI installed
- [ ] Logged in to Vercel
- [ ] Project linked
- [ ] Environment variables synchronized
- [ ] Domain beyondit.blog configured and verified
- [ ] Production site returns 200

### Commit Checkpoint
```bash
echo "✅ Step 0.3 complete - Vercel verified"
```

---

## Step 0.4: Create Feature Branch & Project Structure

### Objective
Create feature branch and initial directory structure for CMS rebuild.

### Prerequisites
- Steps 0.1-0.3 complete
- On master branch

### Prompt for Claude
```
Create feature branch and project structure for CMS rebuild.

EXECUTION STEPS:

1. Verify on master branch:
   ```bash
   git branch --show-current
   ```
   
   Should output: master
   
   If on different branch:
   ```bash
   git checkout master
   git pull origin master
   ```

2. Create feature branch:
   ```bash
   git checkout -b feature/cms-rebuild
   ```
   
   This creates and switches to new branch.

3. Create Payload directory structure:
   ```bash
   # Main Payload directories
   mkdir -p src/payload/collections
   mkdir -p src/payload/blocks
   mkdir -p src/payload/hooks
   mkdir -p src/payload/access
   mkdir -p src/payload/globals
   
   # Migration scripts
   mkdir -p scripts/migration
   mkdir -p scripts/verification
   mkdir -p scripts/seed
   
   # Test directories
   mkdir -p tests/payload
   mkdir -p tests/migration
   mkdir -p tests/fixtures
   
   # Payload media storage
   mkdir -p media/uploads
   ```

4. Create .gitkeep files to preserve empty directories:
   ```bash
   touch src/payload/collections/.gitkeep
   touch src/payload/blocks/.gitkeep
   touch src/payload/hooks/.gitkeep
   touch src/payload/access/.gitkeep
   touch scripts/migration/.gitkeep
   touch scripts/verification/.gitkeep
   touch tests/payload/.gitkeep
   touch media/uploads/.gitkeep
   ```

5. Update .gitignore:
   ```bash
   # Check if .gitignore exists
   if [ -f .gitignore ]; then
       # Append Payload sections
       cat >> .gitignore << 'EOF'

   # ====================================
   # Payload CMS (added for CMS rebuild)
   # ====================================
   
   # Payload generated files
   .payload/
   payload-generated-types.ts
   generated-*.ts
   generated-schema.graphql

   # Payload media (local development)
   media/
   !media/uploads/.gitkeep

   # Migration artifacts
   migration-report-*.json
   migration-errors-*.log
   migration-log-*.txt

   # Test artifacts
   test-results/
   coverage/
   .nyc_output/

   # Environment files
   .env.payload
   .env.payload.local
   .env.local
   .env.production.local
   .env.development.local

   # Supabase
   .supabase/

   # Debug
   *.log
   npm-debug.log*
   pnpm-debug.log*
   EOF
   else
       echo "❌ .gitignore not found"
       exit 1
   fi
   ```

6. Verify directory structure:
   ```bash
   tree -L 3 -d src/payload scripts tests media 2>/dev/null || \
   find src/payload scripts tests media -type d 2>/dev/null
   ```

7. Stage changes:
   ```bash
   git add .
   ```

8. Commit initial structure:
   ```bash
   git commit -m "chore: create CMS rebuild project structure

- Feature branch for Payload CMS migration
- Directory structure for collections, blocks, hooks
- Migration scripts directory
- Test directories
- Updated .gitignore for Payload artifacts

Branch: feature/cms-rebuild

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```

9. Push to remote:
   ```bash
   git push -u origin feature/cms-rebuild
   ```

VERIFICATION:

```bash
# Verify branch
git branch --show-current
# Expected: feature/cms-rebuild

# Verify directories exist
for dir in src/payload/collections src/payload/blocks scripts/migration tests/payload; do
    [ -d "$dir" ] && echo "✅ $dir" || echo "❌ $dir missing"
done

# Verify .gitignore updated
grep -q "Payload CMS" .gitignore && echo "✅ .gitignore updated" || echo "❌ .gitignore missing Payload section"

# Verify commit
git log --oneline -1 | grep -q "CMS rebuild" && echo "✅ Commit created" || echo "❌ Commit missing"

# Verify push
git branch -vv | grep feature/cms-rebuild | grep -q "\[origin" && echo "✅ Pushed to remote" || echo "❌ Not pushed"
```

If any step fails, STOP and resolve.
```

### Verification Script
```bash
#!/bin/bash
# Save as: scripts/verify/step-0.4.sh

echo "=== Step 0.4: Project Structure Verification ==="

errors=0

# Check branch
branch=$(git branch --show-current)
if [[ "$branch" == "feature/cms-rebuild" ]]; then
    echo "✅ Branch: $branch"
else
    echo "❌ Branch: $branch (expected feature/cms-rebuild)"
    errors=$((errors + 1))
fi

# Check directories
dirs=(
    "src/payload/collections"
    "src/payload/blocks"
    "src/payload/hooks"
    "src/payload/access"
    "scripts/migration"
    "scripts/verification"
    "tests/payload"
    "tests/migration"
    "media/uploads"
)

for dir in "${dirs[@]}"; do
    if [ -d "$dir" ]; then
        echo "✅ Directory: $dir"
    else
        echo "❌ Directory: $dir missing"
        errors=$((errors + 1))
    fi
done

# Check .gitignore
if grep -q "Payload CMS" .gitignore 2>/dev/null; then
    echo "✅ .gitignore: Updated"
else
    echo "❌ .gitignore: Missing Payload section"
    errors=$((errors + 1))
fi

# Check commit
if git log --oneline -1 | grep -q "CMS rebuild"; then
    echo "✅ Commit: Created"
else
    echo "❌ Commit: Not found"
    errors=$((errors + 1))
fi

# Check remote
if git branch -vv 2>/dev/null | grep feature/cms-rebuild | grep -q "\[origin"; then
    echo "✅ Remote: Pushed"
else
    echo "⚠️ Remote: Not pushed (run: git push -u origin feature/cms-rebuild)"
fi

echo ""
if [ $errors -eq 0 ]; then
    echo "✅ Step 0.4 PASSED"
    exit 0
else
    echo "❌ Step 0.4 FAILED ($errors errors)"
    exit 1
fi
```

### Success Criteria
- [ ] Branch feature/cms-rebuild created
- [ ] All directories created
- [ ] .gitkeep files in place
- [ ] .gitignore updated
- [ ] Initial commit made
- [ ] Branch pushed to remote

### Health Audit
```bash
# Check git status is clean
git status --short | wc -l | xargs -I {} sh -c '[ {} -eq 0 ] && echo "✅ Clean working tree" || echo "⚠️ Uncommitted changes"'

# Check expected files
ls -la src/payload/
ls -la scripts/
ls -la tests/

# Check .gitignore covers everything
cat .gitignore | grep -A 5 "Payload CMS"
```

---

## Step 0.5: Install Payload CMS Dependencies

### Objective
Install Payload CMS core packages and dependencies.

### Prerequisites
- Steps 0.1-0.4 complete
- .env.local configured with DATABASE_URL
- On feature/cms-rebuild branch

### Prompt for Claude
```
Install Payload CMS and all required dependencies.

CAUTION: This step modifies package.json and installs packages.
         Ensure working tree is clean before proceeding.

PRE-INSTALL CHECK:

```bash
# Verify working tree clean
if [ -n "$(git status --short)" ]; then
    echo "❌ Working tree has uncommitted changes"
    echo "Commit or stash before proceeding"
    exit 1
fi

# Verify on correct branch
if [ "$(git branch --show-current)" != "feature/cms-rebuild" ]; then
    echo "❌ Not on feature/cms-rebuild branch"
    exit 1
fi

# Verify Node 20+
node_version=$(node --version | sed 's/v//')
major_version=$(echo $node_version | cut -d. -f1)
if [ "$major_version" -lt 20 ]; then
    echo "❌ Node.js $node_version - requires 20+"
    exit 1
fi
```


INSTALLATION STEPS:

1. Install Payload core:
   ```bash
   pnpm add payload
   ```
   
   Expected: Installs payload@latest (currently 2.x or 3.x)

2. Install PostgreSQL adapter (for Supabase):
   ```bash
   pnpm add @payloadcms/db-postgres
   ```

3. Install Rich Text editor:
   ```bash
   pnpm add @payloadcms/richtext-lexical
   ```

4. Install Payload plugins:
   ```bash
   pnpm add @payloadcms/plugin-search
   pnpm add @payloadcms/plugin-nested-docs
   ```

5. Install Supabase client (for storage):
   ```bash
   pnpm add @supabase/supabase-js @supabase/storage-js
   ```

6. Install MDX parsing utilities (for migration):
   ```bash
   pnpm add gray-matter remark remark-gfm rehype-stringify unified
   ```

7. Install TypeScript dependencies:
   ```bash
   pnpm add -D ts-node @types/node
   ```

8. Verify installations:
   ```bash
   pnpm list --depth=0 | grep -E "payload|supabase|gray-matter"
   ```

9. Check for vulnerabilities:
   ```bash
   pnpm audit --prod
   ```
   
   If high/critical vulnerabilities found:
   - Review each: pnpm audit
   - Fix if possible: pnpm audit --fix
   - Document known issues in migration notes

10. Stage and commit:
    ```bash
    git add package.json pnpm-lock.yaml
    git commit -m "chore: install Payload CMS dependencies

- payload (core CMS)
- @payloadcms/db-postgres (Supabase adapter)
- @payloadcms/richtext-lexical (editor)
- @payloadcms/plugin-search
- @payloadcms/plugin-nested-docs
- @supabase/supabase-js (storage)
- gray-matter (MDX frontmatter parsing)
- remark, remark-gfm (markdown processing)

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
    ```

VERIFICATION:

```bash
#!/bin/bash
# Save as: scripts/verify/step-0.5.sh

echo "=== Step 0.5: Dependencies Verification ==="

errors=0

# Check each package
packages=(
    "payload"
    "@payloadcms/db-postgres"
    "@payloadcms/richtext-lexical"
    "@payloadcms/plugin-search"
    "@supabase/supabase-js"
    "gray-matter"
)

for pkg in "${packages[@]}"; do
    if pnpm list "$pkg" --depth=0 2>/dev/null | grep -q "$pkg"; then
        version=$(pnpm list "$pkg" --depth=0 2>/dev/null | grep "$pkg" | awk '{print $2}')
        echo "✅ $pkg ($version)"
    else
        echo "❌ $pkg not installed"
        errors=$((errors + 1))
    fi
done

# Check package.json updated
if git diff --name-only HEAD~1 | grep -q "package.json"; then
    echo "✅ package.json modified"
else
    echo "⚠️ package.json unmodified"
fi

# Check lockfile
if [ -f "pnpm-lock.yaml" ]; then
    echo "✅ pnpm-lock.yaml exists"
else
    echo "❌ pnpm-lock.yaml missing"
    errors=$((errors + 1))
fi

echo ""
if [ $errors -eq 0 ]; then
    echo "✅ Step 0.5 PASSED"
    exit 0
else
    echo "❌ Step 0.5 FAILED ($errors errors)"
    exit 1
fi
```

If installation fails:
- Check npm registry access
- Try: pnpm install --no-frozen-lockfile
- Check for peer dependency conflicts: pnpm install --reporter=append-only
```

### Verification Commands
```bash
# Quick check
pnpm list payload @payloadcms/db-postgres --depth=0

# Check package count
pnpm list --depth=0 | wc -l

# Check for specific packages
pnpm list | grep -c "payload"
```

### Success Criteria
- [ ] Payload core installed
- [ ] PostgreSQL adapter installed
- [ ] Lexical editor installed
- [ ] Plugins installed
- [ ] Supabase client installed
- [ ] MDX utilities installed
- [ ] No high/critical vulnerabilities
- [ ] Dependencies committed

### Health Audit
```bash
# Check peer dependencies
pnpm list --depth=1 2>/dev/null | grep -i "missing\|invalid" || echo "✅ No peer dependency issues"

# Check TypeScript compilation basics
echo "import payload from 'payload'" | npx tsc --noEmit --stdin 2>/dev/null || echo "⚠️ TypeScript check skipped"

# Verify package sizes
du -sh node_modules/
du -sh node_modules/payload/
```

---

## Phase 0 Checkpoint

Run full verification before proceeding to Phase 1:

```bash
#!/bin/bash
# Save as: scripts/verify/phase-0-checkpoint.sh

echo "========================================"
echo "PHASE 0: PREREQUISITES CHECKPOINT"
echo "========================================"
echo ""

# Run all step verifications
steps=("0.1" "0.2" "0.3" "0.4" "0.5")
passed=0
failed=0

for step in "${steps[@]}"; do
    echo "--- Step $step ---"
    if [ -f "scripts/verify/step-$step.sh" ]; then
        if bash "scripts/verify/step-$step.sh"; then
            passed=$((passed + 1))
        else
            failed=$((failed + 1))
        fi
    else
        echo "⚠️ Verification script missing"
        failed=$((failed + 1))
    fi
    echo ""
done

echo "========================================"
echo "PHASE 0 SUMMARY"
echo "========================================"
echo "Passed: $passed/${#steps[@]}"
echo "Failed: $failed/${#steps[@]}"
echo ""

if [ $failed -eq 0 ]; then
    echo "✅ PHASE 0 COMPLETE"
    echo "Ready for Phase 1: Payload CMS Foundation"
    exit 0
else
    echo "❌ PHASE 0 INCOMPLETE"
    echo "Fix errors before proceeding"
    exit 1
fi
```

### Gate Requirements
All Phase 0 steps must pass before proceeding:
- [ ] Step 0.1: Environment verified
- [ ] Step 0.2: Supabase configured
- [ ] Step 0.3: Vercel verified
- [ ] Step 0.4: Branch and structure created
- [ ] Step 0.5: Dependencies installed

---

**Next:** [Phase 1: Payload Foundation](./phase-1-payload-foundation.md)
