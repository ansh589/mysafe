# HTTPS and Location on EC2 (yum-based)

## Why location doesn't work on HTTP

Browsers **require a secure context** for `navigator.geolocation` (getCurrentPosition / watchPosition):

- **Works:** `https://...` and `http://localhost`
- **Blocked or restricted:** `http://...` on a real host (e.g. your EC2 URL)

So on **http://ec2-13-201-118-74.ap-south-1.compute.amazonaws.com** the browser will not allow location. It worked locally because you used `http://localhost`, which is treated as secure.

**Fix:** Serve the app over **HTTPS**. After that, location will work.

---

## 1. Install Certbot on yum-based (Amazon Linux 2, RHEL, CentOS)

`certbot` is often not in the default yum repos. Use one of these.

### Option A: Snap (recommended)

```bash
# Install Snap (Amazon Linux 2)
sudo yum install -y snapd
sudo systemctl enable --now snapd.socket
sudo ln -s /var/lib/snapd/snap /snap
# Log out and back in, or run:
export PATH=$PATH:/snap/bin

# Install Certbot
sudo snap install --classic certbot
sudo ln -sf /snap/bin/certbot /usr/bin/certbot
```

### Option B: EPEL + yum/dnf (RHEL / CentOS / some AMIs)

```bash
# RHEL/CentOS: enable EPEL
sudo yum install -y epel-release
# or Amazon Linux 2:
# sudo amazon-linux-extras enable epel
# sudo yum install -y epel-release

sudo yum install -y certbot python3-certbot-nginx
# or on AL2023/RHEL9:
# sudo dnf install -y certbot python3-certbot-nginx
```

### Option C: Amazon Linux 2023

```bash
sudo dnf install -y certbot python3-certbot-nginx
```

Check:

```bash
certbot --version
```

---

## 2. Get a certificate

You can use the EC2 public hostname or your own domain.

**Using EC2 hostname** (e.g. your current URL):

```bash
export DOMAIN="ec2-13-201-118-74.ap-south-1.compute.amazonaws.com"
sudo certbot certonly --nginx -d "$DOMAIN" --non-interactive --agree-tos -m your@email.com
```

If Certbot says it can't find Nginx or the plugin, use **standalone** (Nginx must be stopped briefly):

```bash
sudo systemctl stop nginx
sudo certbot certonly --standalone -d "$DOMAIN" --non-interactive --agree-tos -m your@email.com
sudo systemctl start nginx
```

Certificates are usually in `/etc/letsencrypt/live/<domain>/`.

**Using your own domain:** Point a DNS A record to your EC2 public IP, then:

```bash
sudo certbot certonly --nginx -d yourdomain.com -d www.yourdomain.com --non-interactive --agree-tos -m your@email.com
```

---

## 3. Configure Nginx for HTTPS

Edit your app config:

```bash
sudo nano /etc/nginx/conf.d/myapp.conf
```

Replace with (use your actual domain and paths from `certbot certificates`):

```nginx
server {
    listen 80;
    server_name ec2-13-201-118-74.ap-south-1.compute.amazonaws.com;
    location / {
        return 301 https://$host$request_uri;
    }
}

server {
    listen 443 ssl;
    server_name ec2-13-201-118-74.ap-south-1.compute.amazonaws.com;

    ssl_certificate     /etc/letsencrypt/live/ec2-13-201-118-74.ap-south-1.compute.amazonaws.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/ec2-13-201-118-74.ap-south-1.compute.amazonaws.com/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

If you used a different domain, replace the `server_name` and paths. Paths can be checked with:

```bash
sudo certbot certificates
```

Reload Nginx:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

---

## 4. Open port 443 and use HTTPS

- **EC2 Security Group:** Add inbound rule **HTTPS (443)** from `0.0.0.0/0` (or your IP).
- **SELinux** (if Nginx can’t connect to backend):  
  `sudo setsebool -P httpd_can_network_connect 1`

Then open:

**https://ec2-13-201-118-74.ap-south-1.compute.amazonaws.com**

Location should work after you allow it in the browser.

---

## 5. Auto-renew certificate

```bash
sudo certbot renew --dry-run
```

If that works, add a cron job (certbot usually installs one):

```bash
sudo systemctl enable certbot-renew.timer
sudo systemctl start certbot-renew.timer
```

Or add to crontab: `0 0,12 * * * certbot renew --quiet`

---

## Summary

| Issue | Cause | Fix |
|-------|--------|-----|
| Location not working on EC2 | Geolocation only on HTTPS (or localhost) | Serve app over HTTPS (Nginx + Certbot) |
| Certbot not installing | Not in default yum repos | Use Snap (Option A) or EPEL (Option B) |

After HTTPS is working, use **https://** your URL; then location will work like it did on localhost.
