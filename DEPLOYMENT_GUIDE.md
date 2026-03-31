# Deployment Guide - Habit Tracker PWA

Complete guide for deploying the Habit Tracker to production.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Pre-Deployment Checklist](#pre-deployment-checklist)
3. [Manual Deployment](#manual-deployment)
4. [Docker Deployment](#docker-deployment)
5. [CDN Setup](#cdn-setup)
6. [SSL/TLS Certificates](#ssltls-certificates)
7. [Performance Optimization](#performance-optimization)
8. [Monitoring & Logging](#monitoring--logging)
9. [Rollback Procedures](#rollback-procedures)
10. [Post-Deployment Tests](#post-deployment-tests)

## Prerequisites

### System Requirements

- Server with 512MB RAM minimum
- 100MB disk space
- Linux/Unix OS (Ubuntu 18.04+ recommended)
- Internet connection with 5+ Mbps

### Required Software

- Nginx or Apache web server
- SSL/TLS certificate (Let's Encrypt recommended)
- SSH access to server
- Git (optional, for version control)
- Docker (optional, for containerized deployment)

### Domain Setup

1. Register domain name
2. Point DNS to server IP:
   ```
   A record: yourdomain.com → server_ip
   A record: www.yourdomain.com → server_ip
   ```
3. Verify DNS propagation: `nslookup yourdomain.com`

## Pre-Deployment Checklist

### Code Review
- [ ] All code committed and tested
- [ ] No debug console.logs remaining
- [ ] No sensitive data exposed
- [ ] All dependencies up to date
- [ ] Code follows security best practices

### Testing
- [ ] Run all unit tests: `npm test`
- [ ] Test in Chrome/Firefox/Safari
- [ ] Test on iOS Safari
- [ ] Test on Android Chrome
- [ ] Test offline mode
- [ ] Test installation flow
- [ ] Lighthouse score > 90

### Configuration
- [ ] Update domain name in manifest.json
- [ ] Update API endpoints
- [ ] Configure analytics (if applicable)
- [ ] Set up error tracking
- [ ] Configure email notifications

### Security
- [ ] Update security headers
- [ ] Configure CORS properly
- [ ] Enable HTTPS only
- [ ] Set up firewall rules
- [ ] Configure DDoS protection

## Manual Deployment

### 1. Set Up Server

```bash
# Connect to server
ssh user@yourdomain.com

# Create app directory
sudo mkdir -p /var/www/habit-tracker
sudo chown $USER:$USER /var/www/habit-tracker

# Update system
sudo apt-get update
sudo apt-get upgrade -y

# Install Nginx
sudo apt-get install nginx -y

# Install Certbot for SSL
sudo apt-get install certbot python3-certbot-nginx -y
```

### 2. Upload Files

```bash
# Option 1: Using SCP
scp -r ./* user@yourdomain.com:/var/www/habit-tracker/

# Option 2: Using Git
cd /var/www/habit-tracker
git clone https://github.com/yourusername/habit-tracker.git .
```

### 3. Configure Nginx

```bash
# Copy Nginx configuration
sudo cp nginx.conf /etc/nginx/sites-available/habit-tracker

# Enable site
sudo ln -s /etc/nginx/sites-available/habit-tracker \
           /etc/nginx/sites-enabled/habit-tracker

# Remove default site
sudo rm /etc/nginx/sites-enabled/default

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

### 4. Setup SSL Certificate

```bash
# Using Let's Encrypt
sudo certbot certonly --webroot-path=/var/www/habit-tracker \
                      -d yourdomain.com \
                      -d www.yourdomain.com

# Auto-renew setup
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer

# Test renewal
sudo certbot renew --dry-run
```

### 5. Set File Permissions

```bash
# Set proper permissions
sudo chown -R www-data:www-data /var/www/habit-tracker
sudo chmod -R 755 /var/www/habit-tracker
sudo chmod 644 /var/www/habit-tracker/*.{html,css,js,json}
```

### 6. Enable HTTPS in Nginx

Update `/etc/nginx/sites-available/habit-tracker`:

```nginx
# Update SSL paths
ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.key;
```

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## Docker Deployment

### 1. Build Docker Image

```bash
docker build -t habit-tracker:latest .
```

### 2. Run Container

```bash
docker run -d \
  --name habit-tracker \
  -p 80:80 \
  -p 443:443 \
  -v /etc/letsencrypt:/etc/letsencrypt:ro \
  --restart always \
  habit-tracker:latest
```

### 3. Using Docker Compose

```bash
# Copy and edit docker-compose.yml
cp docker-compose.yml /var/www/

# Start services
cd /var/www
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### 4. Health Checks

```bash
# Check container status
docker ps | grep habit-tracker

# View logs
docker logs habit-tracker

# Test health
curl http://localhost/index.html
```

## CDN Setup

### Cloudflare Setup

1. Add domain to Cloudflare
2. Update nameservers from registrar
3. Configure cache settings:
   - Cache level: Aggressive
   - Browser cache TTL: 1 month
   - Enable minification
4. Enable HTTP/2
5. Set security level: Medium
6. Enable WAF rules

### CloudFront (AWS)

```bash
# Create distribution
aws cloudfront create-distribution \
  --origin-domain-name yourdomain.com \
  --default-cache-behavior file://cache-behavior.json

# Invalidate cache after deployment
aws cloudfront create-invalidation \
  --distribution-id DISTRIBUTION_ID \
  --paths "/*"
```

## SSL/TLS Certificates

### Let's Encrypt

```bash
# Install
sudo apt-get install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot certonly --nginx \
  -d yourdomain.com \
  -d www.yourdomain.com

# Configure auto-renewal
sudo systemctl enable certbot.timer
```

### Manual Certificate

```bash
# If using commercial certificate:
# 1. Place certificate files in /etc/letsencrypt/live/yourdomain.com/
# 2. Update paths in Nginx config:
#    ssl_certificate /path/to/certificate.crt;
#    ssl_certificate_key /path/to/private.key;
```

## Performance Optimization

### Enable Compression

```bash
# Add to nginx.conf
gzip on;
gzip_types text/plain text/css application/json 
           application/javascript text/xml application/xml;
gzip_level 6;
gzip_vary on;
```

### Set Cache Headers

```bash
# Different cache times for different file types
location ~* \.(js|css)$ {
    expires 30d;
    add_header Cache-Control "public, immutable";
}

location = /sw.js {
    add_header Cache-Control "max-age=0, no-cache, no-store";
}
```

### Minify Assets

```bash
# Optional: Minify HTML, CSS, JS
npm install -g terser clean-css-cli

terser script.js -o script.min.js
cleancss style.css -o style.min.css
```

### Database Optimization

No database needed! LocalStorage only:
- No database queries
- No backend overhead
- No latency
- Automatic scaling

## Monitoring & Logging

### Server Monitoring

```bash
# Install monitoring tools
sudo apt-get install htop iotop nethogs

# Monitor in real-time
htop

# Check disk usage
df -h

# Check memory usage
free -h
```

### Log Rotation

Create `/etc/logrotate.d/habit-tracker`:

```
/var/log/nginx/habit-tracker-*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data adm
    sharedscripts
    postrotate
        systemctl reload nginx
    endscript
}
```

### Uptime Monitoring

```bash
# Using Uptime Kuma (recommended)
docker run -d --name uptime-kuma \
  -p 3001:3001 \
  --restart always \
  louislam/uptime-kuma:latest

# Access at http://server-ip:3001
```

### Analytics Setup

Add to index.html:

```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

## Rollback Procedures

### Quick Rollback

```bash
# Keep backup of previous version
cp -r /var/www/habit-tracker /var/www/habit-tracker.backup

# If deployment fails, restore backup
rm -rf /var/www/habit-tracker
cp -r /var/www/habit-tracker.backup /var/www/habit-tracker

# Clear Service Worker cache
curl -X POST http://localhost/cache-clear.js

# Reload server
sudo systemctl reload nginx
```

### Git-Based Rollback

```bash
# Revert to previous commit
git revert HEAD
git push origin main

# Redeploy
./deploy.sh
```

## Post-Deployment Tests

### Accessibility Test

```bash
# Install Axe CLI
npm install -g @axe-core/cli

# Run test
axe https://yourdomain.com
```

### Security Test

```bash
# SSL Test
curl -I https://yourdomain.com

# Security headers check
curl -I https://yourdomain.com | grep -i security

# HTTPS enforcement
curl -L http://yourdomain.com
```

### Performance Test

```bash
# Using curl
curl -w "Time: %{time_total}s\n" https://yourdomain.com

# Using Apache Bench
ab -n 1000 -c 10 https://yourdomain.com/
```

### PWA Test

1. Open DevTools → Application
2. Check Service Worker registered
3. Check manifest.json valid
4. Test offline mode
5. Test installation
6. Run Lighthouse audit

### Functional Test

- [ ] Load homepage
- [ ] Add new habit
- [ ] Add popular habit
- [ ] Mark todo as completed
- [ ] Test all buttons
- [ ] Check responsive design
- [ ] Test on mobile device
- [ ] Test offline functionality

## Troubleshooting

### High CPU/Memory Usage

```bash
# Check running processes
ps aux | sort -k 3 -r | head

# Kill problematic process
kill -9 PID

# Restart service
sudo systemctl restart nginx
```

### SSL Certificate Issues

```bash
# Check certificate expiry
openssl x509 -in /etc/letsencrypt/live/yourdomain.com/fullchain.pem -noout -dates

# Manually renew
sudo certbot renew --force-renewal
```

### Service Worker Not Registering

```bash
# Check Service Worker file exists
ls -la /var/www/habit-tracker/sw.js

# Check permissions
sudo chmod 644 /var/www/habit-tracker/sw.js

# Clear browser cache and reload
```

## Maintenance Schedule

### Daily
- Monitor error logs
- Check uptime status
- Verify backups

### Weekly
- Review performance metrics
- Check for security updates
- Update dependencies

### Monthly
- Full security audit
- Performance review
- User feedback analysis

### Quarterly
- SSL certificate renewal reminder
- Database optimization (N/A for this app)
- Code review and testing

## Contact & Support

For deployment issues:
1. Check logs: `/var/log/nginx/habit-tracker-error.log`
2. Review server resources
3. Test with Lighthouse
4. Check MDN Web Docs for PWA issues
